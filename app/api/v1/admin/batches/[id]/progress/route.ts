import connectDB from '@/lib/db/mongodb';
import Batch from '@/lib/models/Batch';
import BatchProgress from '@/lib/models/BatchProgress';
import RoadmapDay from '@/lib/models/RoadmapDay';
import { type ICourse } from '@/lib/models/Course';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';
import mongoose from 'mongoose';

// GET /api/v1/admin/batches/[id]/progress
async function getBatchProgress(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const batch = await Batch.findById(id)
      .populate<{ courseId: ICourse }>('courseId', 'courseId name duration')
      .populate('teacherId', 'name email');

    if (!batch) throw new NotFoundError('Batch');

    const course = batch.courseId as ICourse;
    const totalDays = course?.duration ?? 90;

    // Get all roadmap days for the course
    const roadmapDays = await RoadmapDay.find({ courseId: new mongoose.Types.ObjectId(String(course._id)) }).sort({ dayNumber: 1 });

    // Get all progress entries for this batch
    const progressEntries = await BatchProgress.find({ batchId: id });
    const progressMap = new Map(progressEntries.map((p) => [p.dayNumber, p]));

    const days = Array.from({ length: totalDays }, (_, i) => {
      const dayNum = i + 1;
      const roadmap = roadmapDays.find((r) => r.dayNumber === dayNum);
      const progress = progressMap.get(dayNum);
      return {
        dayNumber: dayNum,
        topicTitle: roadmap?.topicTitle ?? '',
        topicDescription: roadmap?.topicDescription ?? '',
        isCompleted: progress?.isCompleted ?? false,
        markedAt: progress?.markedAt ?? null,
        zoomRecordingLink: progress?.zoomRecordingLink ?? '',
      };
    });

    const completedDays = days.filter((d) => d.isCompleted).length;

    return successResponse({
      batchName: batch.batchName,
      teacher: batch.teacherId,
      course: batch.courseId,
      totalDays,
      completedDays,
      progressPercent: Math.round((completedDays / totalDays) * 100),
      days,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin'], getBatchProgress as Parameters<typeof withAuth>[1]);
