import connectDB from '@/lib/db/mongodb';
import Batch from '@/lib/models/Batch';
import User from '@/lib/models/User';
import BatchProgress from '@/lib/models/BatchProgress';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError, ForbiddenError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// GET /api/v1/teacher/batches/[id]
async function getTeacherBatch(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const teacherId = req.user.userId;

    const batch = await Batch.findById(id).populate('courseId', 'courseId name duration');
    if (!batch) throw new NotFoundError('Batch');
    if (String(batch.teacherId) !== teacherId) throw new ForbiddenError('Not your batch');

    const students = await User.find({
      role: 'student',
      isActive: true,
      'enrolledCourses.batchId': id,
    }).select('name email phone');

    const completedDays = await BatchProgress.countDocuments({
      batchId: id,
      isCompleted: true,
    });

    return successResponse({
      ...batch.toObject(),
      students,
      completedDays,
      progressPercent: Math.round((completedDays / 90) * 100),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['teacher'], getTeacherBatch as Parameters<typeof withAuth>[1]);
