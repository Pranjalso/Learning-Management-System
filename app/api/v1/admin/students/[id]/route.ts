import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Course from '@/lib/models/Course';
import Certificate from '@/lib/models/Certificate';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { updateStudentSchema } from '@/lib/utils/validators/student.schema';
import { handleRouteError, ValidationError, NotFoundError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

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
    status: student.isActive ? "active" : "inactive",
    isActive: student.isActive,
    mustChangePassword: student.mustChangePassword,
    course: courseObj?.courseId ?? "",
    courseName: courseObj?.name ?? "",
    batch: batchObj ? { _id: String(batchObj._id), name: batchObj.batchName ?? "" } : null,
    enrolledCourses: student.enrolledCourses ?? [],
    createdAt: student.createdAt,
    updatedAt: student.updatedAt,
  };
}

// GET /api/v1/admin/students/[id]
async function getStudent(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const student = await User.findOne({ _id: id, role: 'student' })
      .select('-password')
      .populate('enrolledCourses.courseId', 'courseId name duration')
      .populate('enrolledCourses.batchId', 'batchName status whatsappGroupLink teacherId');

    if (!student) throw new NotFoundError('Student');

    const certificates = await Certificate.find({ studentId: id })
      .populate('courseId', 'courseId name')
      .sort({ issueDate: -1 });

    return successResponse({ ...student.toObject(), certificates });
  } catch (err) {
    return handleRouteError(err);
  }
}

// PUT /api/v1/admin/students/[id]
async function updateStudent(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    console.log("Update request body:", body);

    // Validate with zod schema
    const parsed = updateStudentSchema.safeParse(body);
    if (!parsed.success) {
      console.log("Validation errors:", parsed.error);
      throw new ValidationError('Invalid request body', parsed.error.flatten().fieldErrors);
    }

    const { name, email, phone, isActive, course } = parsed.data;

    // Find the student
    let student = await User.findOne({ _id: id, role: 'student' });
    if (!student) throw new NotFoundError('Student');

    // Apply basic updates first
    if (name !== undefined) student.name = name;
    if (email !== undefined) student.email = email;
    if (phone !== undefined) student.phone = phone;
    if (isActive !== undefined) student.isActive = isActive;

    // Handle course update if needed
    if (course !== undefined) {
      // Find the course by courseId
      const courseDoc = await Course.findOne({ courseId: course.toUpperCase() });
      if (!courseDoc) {
        throw new NotFoundError(`Course ${course} not found`);
      }

      // If student has enrolled courses, update the first one's courseId
      if (student.enrolledCourses && student.enrolledCourses.length > 0) {
        student.enrolledCourses[0].courseId = courseDoc._id;
        student.markModified('enrolledCourses');
      }
    }

    // Save all changes
    await student.save();

    // Get fully populated updated student
    const updatedStudent = await User.findOne({ _id: id, role: 'student' })
      .select('-password')
      .populate('enrolledCourses.courseId', 'courseId name duration')
      .populate('enrolledCourses.batchId', 'batchName status');

    if (!updatedStudent) throw new NotFoundError('Student');

    return successResponse(normalizeStudent(updatedStudent));
  } catch (err) {
    return handleRouteError(err);
  }
}

// DELETE /api/v1/admin/students/[id]
async function deleteStudent(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const student = await User.findOneAndDelete(
      { _id: id, role: 'student' }
    ).select('-password');

    if (!student) throw new NotFoundError('Student');

    return successResponse({ message: 'Student deleted successfully', id });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin'], getStudent as Parameters<typeof withAuth>[1]);
export const PUT = withAuth(['admin'], updateStudent as Parameters<typeof withAuth>[1]);
export const DELETE = withAuth(['admin'], deleteStudent as Parameters<typeof withAuth>[1]);
