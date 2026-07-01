import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Batch from '@/lib/models/Batch';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { createTeacherSchema } from '@/lib/utils/validators/common.schema';
import { handleRouteError, ValidationError, NotFoundError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';
import { generatePassword, hashPassword } from '@/lib/utils/password';
import { sendEmail, teacherWelcomeEmailTemplate } from '@/lib/services/email.service';

// Normalize teacher for frontend
function normalizeTeacher(teacher: any) {
  const batches = (teacher.assignedBatches ?? []).map((b: any) => ({
    _id: String(b._id ?? b),
    name: b.batchName ?? '',
    course: (b.courseId as any)?.courseId ?? '',
  }));
  return {
    _id: String(teacher._id),
    name: teacher.name,
    email: teacher.email,
    phone: teacher.phone,
    isActive: teacher.isActive,
    mustChangePassword: teacher.mustChangePassword,
    batches,
    createdAt: teacher.createdAt,
  };
}

// GET /api/v1/admin/teachers
async function getTeachers(_req: AuthenticatedRequest) {
  try {
    await connectDB();

    const teachers = await User.find({ role: 'teacher' })
      .select('-password')
      .sort({ createdAt: -1 })
      .populate({
        path: 'assignedBatches',
        select: 'batchName status courseId',
        populate: { path: 'courseId', select: 'courseId name' },
      });

    return successResponse(teachers.map((t) => normalizeTeacher(t.toObject())));
  } catch (err) {
    return handleRouteError(err);
  }
}

// POST /api/v1/admin/teachers
async function createTeacher(req: AuthenticatedRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const parsed = createTeacherSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid request body', parsed.error.flatten().fieldErrors);
    }

    const { name, email, phone } = parsed.data;
    
    // Log environment variables
    console.log('=== [DEBUG] Environment Variables ===');
    console.log('GMAIL_USER:', process.env.GMAIL_USER ? `Set (${process.env.GMAIL_USER})` : 'Not Set');
    console.log('GMAIL_APP_PASSWORD:', process.env.GMAIL_APP_PASSWORD ? 'Set' : 'Not Set');
    console.log('PORTAL_URL:', process.env.PORTAL_URL);
    console.log('====================================');
    
    // Check if teacher already exists
    const existingTeacher = await User.findOne({ email, role: 'teacher' });
    if (existingTeacher) {
      throw new ValidationError(`Teacher with email ${email} already exists`);
    }

    const plainPassword = generatePassword();
    console.log(`[Teacher Create] Generated password for ${email}: ${plainPassword}`);

    const teacher = await User.create({
      name,
      email,
      phone,
      password: await hashPassword(plainPassword),
      role: 'teacher',
      mustChangePassword: false,
    });

    const portalUrl = process.env.PORTAL_URL ?? 'http://localhost:3000';
    console.log(`[Teacher Create] Sending welcome email to ${email}`);
    
    // Send welcome email with credentials
    let emailSent = false;
    let emailError = null;
    
    try {
      const emailHtml = teacherWelcomeEmailTemplate({
        name: teacher.name,
        portalUrl,
        email: teacher.email,
        password: plainPassword,
      });
      
      await sendEmail(
        teacher.email,
        'Welcome to Build Beyond Studio — Teacher Account',
        emailHtml
      );
      emailSent = true;
      console.log(`[Teacher Create] ✅ Email sent successfully to ${email}`);
    } catch (error) {
      emailError = error;
      console.error(`[Teacher Create] ❌ Email failed to send to ${email}:`, error);
      // Log the full error details
      if (error instanceof Error) {
        console.error(`[Teacher Create] Error details:`, {
          message: error.message,
          stack: error.stack,
        });
      }
    }

    return successResponse(
      {
        teacher: normalizeTeacher(teacher.toObject()),
        message: `Teacher "${name}" created successfully. ${emailSent ? '✅ Login credentials sent to email.' : '⚠️ Login credentials generated but email failed to send. Please check email configuration.'}`,
        emailSent,
        emailError: emailError ? String(emailError) : null,
      },
      undefined,
      201
    );
  } catch (err) {
    return handleRouteError(err);
  }
}

// DELETE /api/v1/admin/teachers/[id]
async function deleteTeacher(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    // Find the teacher
    const teacher = await User.findOne({ _id: id, role: 'teacher' });
    if (!teacher) {
      throw new NotFoundError('Teacher not found');
    }

    // Option 1: Hard delete (permanently remove from DB)
    await User.deleteOne({ _id: id, role: 'teacher' });
    
    // Option 2: Soft delete (deactivate) - uncomment this if you want soft delete instead
    // await User.findOneAndUpdate(
    //   { _id: id, role: 'teacher' },
    //   { $set: { isActive: false } },
    //   { new: true }
    // );

    // Remove teacher from any assigned batches
    await Batch.updateMany(
      { teacherId: id },
      { $unset: { teacherId: 1 } }
    );

    console.log(`[Teacher Delete] Teacher "${teacher.name}" (${teacher.email}) deleted successfully`);

    return successResponse({
      message: `Teacher "${teacher.name}" deleted successfully`,
      id,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

// GET /api/v1/admin/teachers/[id] - Get single teacher
async function getTeacher(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const teacher = await User.findOne({ _id: id, role: 'teacher' })
      .select('-password')
      .populate({
        path: 'assignedBatches',
        select: 'batchName status courseId',
        populate: { path: 'courseId', select: 'courseId name' },
      });

    if (!teacher) {
      throw new NotFoundError('Teacher not found');
    }

    return successResponse(normalizeTeacher(teacher.toObject()));
  } catch (err) {
    return handleRouteError(err);
  }
}

// PUT /api/v1/admin/teachers/[id] - Update teacher
async function updateTeacher(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    const teacher = await User.findOne({ _id: id, role: 'teacher' });
    if (!teacher) {
      throw new NotFoundError('Teacher not found');
    }

    // Update fields
    if (body.name !== undefined) teacher.name = body.name;
    if (body.email !== undefined) teacher.email = body.email;
    if (body.phone !== undefined) teacher.phone = body.phone;
    if (body.isActive !== undefined) teacher.isActive = body.isActive;

    await teacher.save();

    const updatedTeacher = await User.findOne({ _id: id, role: 'teacher' })
      .select('-password')
      .populate({
        path: 'assignedBatches',
        select: 'batchName status courseId',
        populate: { path: 'courseId', select: 'courseId name' },
      });

    return successResponse(normalizeTeacher(updatedTeacher!.toObject()));
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin'], getTeachers as Parameters<typeof withAuth>[1]);
export const POST = withAuth(['admin'], createTeacher as Parameters<typeof withAuth>[1]);
export const DELETE = withAuth(['admin'], deleteTeacher as Parameters<typeof withAuth>[1]);