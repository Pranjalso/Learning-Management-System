import connectDB from '@/lib/db/mongodb';
import Batch from '@/lib/models/Batch';
import BatchProgress from '@/lib/models/BatchProgress';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// GET /api/v1/admin/batches/recent
async function getRecentBatches(_req: AuthenticatedRequest) {
  try {
    await connectDB();

    const batches = await Batch.find({ status: 'active' })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('courseId', 'courseId name duration')
      .populate('teacherId', 'name email');

    const normalized = await Promise.all(
      batches.map(async (batch) => {
        const courseObj = batch.courseId as any;
        const teacherObj = batch.teacherId as any;
        const totalDays = courseObj?.duration ?? 90;
        const completedDays = await BatchProgress.countDocuments({
          batchId: batch._id,
          isCompleted: true,
        });
        const progress = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;
        return {
          _id: String(batch._id),
          name: batch.batchName,
          batchName: batch.batchName,
          course: courseObj?.courseId ?? courseObj?.name ?? '',
          courseId: courseObj ?? null,
          teacher: teacherObj ? { name: teacherObj.name, email: teacherObj.email } : null,
          studentCount: batch.studentCount ?? 0,
          status: batch.status,
          progress,
          progressPercent: progress,
          completedDays,
          totalDays,
          createdAt: batch.createdAt,
        };
      })
    );

    return successResponse(normalized);
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin'], getRecentBatches as Parameters<typeof withAuth>[1]);
