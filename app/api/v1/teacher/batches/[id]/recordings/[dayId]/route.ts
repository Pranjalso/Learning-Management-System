import connectDB from '@/lib/db/mongodb';
import Batch from '@/lib/models/Batch';
import BatchProgress from '@/lib/models/BatchProgress';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError, ForbiddenError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

async function updateRecording(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string; dayId: string }> }
) {
  try {
    await connectDB();
    const { id: batchId, dayId } = await params;
    const teacherId = req.user.userId;
    const dayNumber = parseInt(dayId, 10);
    const body = await req.json();

    const batch = await Batch.findById(batchId);
    if (!batch) throw new NotFoundError('Batch');
    if (String(batch.teacherId) !== teacherId) throw new ForbiddenError('Not your batch');

    let progress = await BatchProgress.findOne({ batchId, dayNumber });
    if (!progress) {
      progress = new BatchProgress({ batchId, dayNumber });
    }
    
    progress.zoomRecordingLink = body.zoomRecordingLink || '';
    await progress.save();

    return successResponse({ message: 'Recording link updated', progress });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const PUT = withAuth(['teacher'], updateRecording as Parameters<typeof withAuth>[1]);
