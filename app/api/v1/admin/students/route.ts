import { type NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Batch from '@/lib/models/Batch';
import Course from '@/lib/models/Course';
import Revenue from '@/lib/models/Revenue';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { createStudentSchema } from '@/lib/utils/validators/student.schema';
import { handleRouteError, ValidationError, NotFoundError, ConflictError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';
import { generatePassword, hashPassword } from '@/lib/utils/password';
import { batchNameGenerator } from '@/lib/services/batch.service';
import { sendEmail, welcomeEmailTemplate } from '@/lib/services/email.service';
import mongoose from 'mongoose';

// Normalize a student document to the flat shape the frontend expects
function normalizeStudent(student: any) {
  const enrolled = student.enrolledCourses?.[0];
  const courseObj = enrolled?.courseId as any;
  const batchObj = enrolled?.batchId as any;
  return {
    _id: String(student._id),
    name: student.name,
    email: student.email,
    phone: student.phone,
    status: student.isActive ? 'active' : 'inactive',
    isActive: student.isActive,
    mustChangePassword: student.mustChangePassword,
    // Flat fields the frontend uses
    course: courseObj?.courseId ?? '',
    courseName: courseObj?.name ?? '',
    batch: batchObj ? { _id: String(batchObj._id), name: batchObj.batchName ?? '' } : null,
    enrolledCourses: student.enrolledCourses ?? [],
    createdAt: student.createdAt,
    updatedAt: student.updatedAt,
  };
}

// GET /api/v1/admin/students
async function getStudents(req: AuthenticatedRequest) {
  try {
    await connectDB();

    const { searchParams } = req.nextUrl;
    const search = searchParams.get('search') ?? '';
    const batchId = searchParams.get('batchId');
    const courseId = searchParams.get('courseId');
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.min(100, parseInt(searchParams.get('limit') ?? '50'));

    const filter: Record<string, unknown> = { role: 'student' };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (batchId) {
      filter['enrolledCourses.batchId'] = new mongoose.Types.ObjectId(batchId);
    }

    if (courseId) {
      const course = await Course.findOne({ courseId: courseId.toUpperCase() });
      if (course) {
        filter['enrolledCourses.courseId'] = course._id;
      }
    }

    const total = await User.countDocuments(filter);
    const students = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('enrolledCourses.courseId', 'courseId name')
      .populate('enrolledCourses.batchId', 'batchName status');

    return successResponse(students.map(normalizeStudent), {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

// POST /api/v1/admin/students
async function createStudent(req: AuthenticatedRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const parsed = createStudentSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid request body', parsed.error.flatten().fieldErrors);
    }

    const { name, email, phone, courseId, batchId, feeAmount } = parsed.data;

    // Resolve course
    const course = await Course.findOne({ courseId: courseId.toUpperCase() });
    if (!course) throw new NotFoundError(`Course ${courseId} not found`);

    // Resolve or create batch
    let batch;
    if (batchId) {
      batch = await Batch.findById(batchId);
      if (!batch) throw new NotFoundError('Batch not found');
    } else {
      const newBatchName = await batchNameGenerator();
      batch = await Batch.create({
        batchName: newBatchName,
        courseId: course._id,
        studentCount: 0,
      });
    }

    let student = await User.findOne({ email });
    let isNew = false;
    let plainPassword = '';

    if (student) {
      if (student.role !== 'student') {
        throw new ConflictError(`${email} already exists as a ${student.role}`);
      }
      const alreadyEnrolled = student.enrolledCourses.some(
        (ec) => ec.batchId.toString() === String(batch!._id)
      );
      if (!alreadyEnrolled) {
        student.enrolledCourses.push({
          courseId: course._id as mongoose.Types.ObjectId,
          batchId: batch._id as mongoose.Types.ObjectId,
          enrolledDate: new Date(),
          feePaid: feeAmount ?? 0,
        });
        await student.save();
      }
    } else {
      plainPassword = generatePassword();
      student = await User.create({
        name,
        email,
        phone,
        password: await hashPassword(plainPassword),
        role: 'student',
        // IMPORTANT: Set to false so student doesn't need to change password on first login
        mustChangePassword: false,
        enrolledCourses: [
          {
            courseId: course._id,
            batchId: batch._id,
            enrolledDate: new Date(),
            feePaid: feeAmount ?? 0,
          },
        ],
      });
      isNew = true;
    }

    if (feeAmount && feeAmount > 0) {
      await Revenue.create({
        studentId: student._id,
        courseId: course._id,
        batchId: batch._id,
        amount: feeAmount,
      });
    }

    const count = await User.countDocuments({
      role: 'student',
      'enrolledCourses.batchId': batch._id,
    });
    await Batch.findByIdAndUpdate(batch._id, { studentCount: count });

    if (isNew && plainPassword) {
      const portalUrl = process.env.PORTAL_URL ?? 'https://portal.buildbeyondstudio.com';
      sendEmail(
        student.email,
        'Welcome to Build Beyond Studio!',
        welcomeEmailTemplate({
          name: student.name,
          courseName: course.name,
          courseId: course.courseId,
          batchName: batch.batchName,
          whatsappLink: batch.whatsappGroupLink || undefined,
          portalUrl,
          email: student.email,
          password: plainPassword,
        })
      ).catch((err) => console.error('[Student Create] Email failed:', err));
    }

    return successResponse(
      {
        student: { id: String(student._id), name: student.name, email: student.email },
        batchName: batch.batchName,
        isNew,
        message: isNew
          ? `Student "${name}" created successfully. Login credentials sent to ${email}.`
          : `Student "${name}" enrolled in ${batch.batchName}.`,
      },
      undefined,
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin'], getStudents as Parameters<typeof withAuth>[1]);
export const POST = withAuth(['admin'], createStudent as Parameters<typeof withAuth>[1]);