import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Batch from '@/lib/models/Batch';
import Course from '@/lib/models/Course';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// GET /api/v1/admin/stats
async function getStats(_req: AuthenticatedRequest) {
  try {
    await connectDB();

    const [totalStudents, activeStudents, inactiveStudents, totalTeachers, activeBatches, completedBatches, totalCourses] =
      await Promise.all([
        User.countDocuments({ role: 'student' }), // ALL students (active + inactive)
        User.countDocuments({ role: 'student', isActive: true }),
        User.countDocuments({ role: 'student', isActive: false }),
        User.countDocuments({ role: 'teacher', isActive: true }),
        Batch.countDocuments({ status: 'active' }),
        Batch.countDocuments({ status: 'completed' }),
        Course.countDocuments({ isActive: true }),
      ]);

    return successResponse({
      totalStudents,           // All students (active + inactive)
      activeStudents,          // Only active students
      inactiveStudents,        // Only inactive students
      teachers: totalTeachers,
      totalTeachers,
      activeBatches,
      completedBatches,
      totalBatches: activeBatches + completedBatches,
      courses: totalCourses,
      totalCourses,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin'], getStats as Parameters<typeof withAuth>[1]);