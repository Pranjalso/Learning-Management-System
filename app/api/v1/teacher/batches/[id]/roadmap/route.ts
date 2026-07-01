import connectDB from '@/lib/db/mongodb';
import Batch from '@/lib/models/Batch';
import RoadmapDay from '@/lib/models/RoadmapDay';
import BatchProgress from '@/lib/models/BatchProgress';
import { type ICourse } from '@/lib/models/Course';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError, ForbiddenError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';
import mongoose from 'mongoose';

// GET /api/v1/teacher/batches/[id]/roadmap
async function getTeacherRoadmap(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id: batchId } = await params;
    const teacherId = req.user.userId;

    const batch = await Batch.findById(batchId).populate<{ courseId: ICourse }>('courseId', 'courseId name duration');
    if (!batch) throw new NotFoundError('Batch');
    if (String(batch.teacherId) !== teacherId) throw new ForbiddenError('Not your batch');

    const course = batch.courseId as ICourse;

    const [roadmapDays, progressEntries] = await Promise.all([
      RoadmapDay.find({ courseId: new mongoose.Types.ObjectId(String(course._id)) }).sort({ dayNumber: 1 }),
      BatchProgress.find({ batchId }),
    ]);

    const progressMap = new Map(progressEntries.map((p) => [p.dayNumber, p]));

    // Only include days that actually have topics
    const days = roadmapDays.map((roadmap) => {
      const progress = progressMap.get(roadmap.dayNumber);
      return {
        dayNumber: roadmap.dayNumber,
        topicTitle: roadmap.topicTitle,
        topicDescription: roadmap.topicDescription,
        isCompleted: progress?.isCompleted ?? false,
        markedAt: progress?.markedAt ?? null,
        zoomRecordingLink: progress?.zoomRecordingLink ?? '',
      };
    });

    const totalDays = days.length;
    const completedDays = days.filter((d) => d.isCompleted).length;

    return successResponse({
      batchName: batch.batchName,
      course: batch.courseId,
      totalDays,
      completedDays,
      progressPercent: totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0,
      days,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['teacher'], getTeacherRoadmap as Parameters<typeof withAuth>[1]);
