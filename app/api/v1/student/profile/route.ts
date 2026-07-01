import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// GET /api/v1/student/profile
async function getProfile(req: AuthenticatedRequest) {
  try {
    await connectDB();
    const studentId = req.user.userId;

    const student = await User.findById(studentId)
      .select('-password')
      .populate('enrolledCourses.courseId', 'courseId name duration')
      .populate('enrolledCourses.batchId', 'batchName status whatsappGroupLink');

    if (!student) throw new NotFoundError('Student');

    // Return the most recent enrollment as primary
    const primaryEnrollment = student.enrolledCourses?.[student.enrolledCourses.length - 1];

    return successResponse({
      id: String(student._id),
      name: student.name,
      email: student.email,
      phone: student.phone,
      isActive: student.isActive,
      mustChangePassword: student.mustChangePassword,
      course: (primaryEnrollment?.courseId as unknown) ?? null,
      batch: (primaryEnrollment?.batchId as unknown) ?? null,
      enrolledDate: primaryEnrollment?.enrolledDate ?? null,
      allEnrollments: student.enrolledCourses,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['student'], getProfile as Parameters<typeof withAuth>[1]);
