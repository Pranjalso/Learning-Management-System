import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Batch from '@/lib/models/Batch';
import Course from '@/lib/models/Course';
import BatchProgress from '@/lib/models/BatchProgress';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// Helper: normalize a batch document to the shape the frontend expects
function normalizeBatch(batch: any, progressPercent = 0) {
  const courseObj = batch.courseId as any;
  const teacherObj = batch.teacherId as any;
  return {
    _id: String(batch._id),
    name: batch.batchName,          // frontend uses `name`
    batchName: batch.batchName,
    course: courseObj?.courseId ?? courseObj?.name ?? '',  // frontend uses course string
    courseId: courseObj ?? null,
    teacher: teacherObj ? { name: teacherObj.name, email: teacherObj.email } : null,
    teacherId: batch.teacherId ?? null,
    studentCount: batch.studentCount ?? 0,
    status: batch.status,
    whatsappGroupLink: batch.whatsappGroupLink ?? '',
    completedDate: batch.completedDate ?? null,
    daysMarked: batch.daysMarked ?? 0,
    totalDays: batch.totalDays ?? 90,
    completedDays: batch.completedDays ?? 0,
    progress: progressPercent,      // frontend uses `progress`
    progressPercent,
    createdAt: batch.createdAt,
    updatedAt: batch.updatedAt,
  };
}

// GET /api/v1/admin/batches
async function getBatches(req: AuthenticatedRequest) {
  try {
    await connectDB();

    const { searchParams } = req.nextUrl;
    const status = searchParams.get('status');
    const courseId = searchParams.get('courseId');

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (courseId) filter.courseId = courseId;

    const batches = await Batch.find(filter)
      .sort({ createdAt: -1 })
      .populate('courseId', 'courseId name duration')
      .populate('teacherId', 'name email');

    const batchesNormalized = await Promise.all(
      batches.map(async (batch) => {
        const course = batch.courseId as { duration?: number };
        const totalDays = course?.duration ?? 90;
        const completedDays = await BatchProgress.countDocuments({
          batchId: batch._id,
          isCompleted: true,
        });
        const progressPercent = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;
        const obj = { ...batch.toObject(), totalDays, completedDays };
        return normalizeBatch(obj, progressPercent);
      })
    );

    return successResponse(batchesNormalized);
  } catch (err) {
    return handleRouteError(err);
  }
}

// POST /api/v1/admin/batches  — create a new batch
async function createBatch(req: AuthenticatedRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const { batchName, courseId, whatsappGroupLink } = body;

    if (!batchName || !courseId) {
      return successResponse({ error: 'batchName and courseId are required' }, undefined, 400);
    }

    const course = await Course.findOne({
      $or: [{ courseId: String(courseId).toUpperCase() }, { _id: courseId }],
    });
    if (!course) {
      return successResponse({ error: `Course '${courseId}' not found` }, undefined, 404);
    }

    const batch = await Batch.create({
      batchName,
      courseId: course._id,
      whatsappGroupLink: whatsappGroupLink ?? '',
    });

    const populated = await Batch.findById(batch._id)
      .populate('courseId', 'courseId name duration')
      .populate('teacherId', 'name email');

    return successResponse(normalizeBatch(populated!.toObject(), 0), undefined, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin'], getBatches as Parameters<typeof withAuth>[1]);
export const POST = withAuth(['admin'], createBatch as Parameters<typeof withAuth>[1]);
