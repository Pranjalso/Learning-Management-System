import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Batch from '@/lib/models/Batch';
import RoadmapDay from '@/lib/models/RoadmapDay';
import BatchProgress from '@/lib/models/BatchProgress';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// GET /api/v1/student/roadmap
async function getStudentRoadmap(req: AuthenticatedRequest) {
  try {
    await connectDB();
    const studentId = req.user.userId;

    const student = await User.findById(studentId).select('enrolledCourses');
    if (!student || !student.enrolledCourses?.length) throw new NotFoundError('Enrollment');

    // Use most recent enrollment
    const enrollment = student.enrolledCourses[student.enrolledCourses.length - 1];
    const batchId = enrollment.batchId;
    const courseId = enrollment.courseId;

    const batch = await Batch.findById(batchId).populate('courseId', 'courseId name duration');
    if (!batch) throw new NotFoundError('Batch');

    const [roadmapDays, progressEntries] = await Promise.all([
      RoadmapDay.find({ courseId }).sort({ dayNumber: 1 }),
      BatchProgress.find({ batchId }),
    ]);

    const progressMap = new Map(progressEntries.map((p) => [p.dayNumber, p]));

    // Only include days that have actual topics
    const days = roadmapDays.map((roadmap) => {
      const progress = progressMap.get(roadmap.dayNumber);
      return {
        dayNumber: roadmap.dayNumber,
        topicTitle: roadmap.topicTitle,
        topicDescription: roadmap.topicDescription,
        isCompleted: progress?.isCompleted ?? false,
        markedAt: progress?.markedAt ?? null,
        // Only show Zoom link if day is marked as completed
        zoomRecordingLink: progress?.isCompleted ? (progress?.zoomRecordingLink ?? '') : '',
      };
    });

    const totalDays = days.length;
    const completedDays = days.filter((d) => d.isCompleted).length;

    return successResponse({
      batch: { batchName: batch.batchName, whatsappGroupLink: batch.whatsappGroupLink },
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

export const GET = withAuth(['student'], getStudentRoadmap as Parameters<typeof withAuth>[1]);
