import connectDB from '@/lib/db/mongodb';
import Batch from '@/lib/models/Batch';
import BatchProgress from '@/lib/models/BatchProgress';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// GET /api/v1/teacher/batches
async function getTeacherBatches(req: AuthenticatedRequest) {
  try {
    await connectDB();

    const teacherId = req.user.userId;

    const batches = await Batch.find({ teacherId })
      .sort({ createdAt: -1 })
      .populate('courseId', 'courseId name duration');

    const batchesWithProgress = await Promise.all(
      batches.map(async (batch) => {
        const completedDays = await BatchProgress.countDocuments({
          batchId: batch._id,
          isCompleted: true,
        });
        return {
          ...batch.toObject(),
          completedDays,
          progressPercent: Math.round((completedDays / 90) * 100),
        };
      })
    );

    return successResponse(batchesWithProgress);
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['teacher'], getTeacherBatches as Parameters<typeof withAuth>[1]);
