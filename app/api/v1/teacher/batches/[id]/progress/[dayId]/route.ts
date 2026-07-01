import connectDB from '@/lib/db/mongodb';
import Batch from '@/lib/models/Batch';
import BatchProgress from '@/lib/models/BatchProgress';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError, ForbiddenError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

async function markProgress(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string; dayId: string }> }
) {
  try {
    await connectDB();
    const { id: batchId, dayId } = await params;
    const teacherId = req.user.userId;
    const dayNumber = parseInt(dayId, 10);

    const batch = await Batch.findById(batchId);
    if (!batch) throw new NotFoundError('Batch');
    if (String(batch.teacherId) !== teacherId) throw new ForbiddenError('Not your batch');

    let progress = await BatchProgress.findOne({ batchId, dayNumber });
    if (!progress) {
      progress = new BatchProgress({ batchId, dayNumber });
    }
    
    // Toggle completion
    progress.isCompleted = !progress.isCompleted;
    if (progress.isCompleted) {
      progress.markedAt = new Date();
    } else {
      progress.markedAt = undefined;
    }
    
    await progress.save();

    // Update batch marked days count
    const completedDays = await BatchProgress.countDocuments({ batchId, isCompleted: true });
    batch.daysMarked = completedDays;
    await batch.save();

    return successResponse({ message: 'Progress updated', progress });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const PUT = withAuth(['teacher'], markProgress as Parameters<typeof withAuth>[1]);
