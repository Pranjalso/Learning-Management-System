import connectDB from '@/lib/db/mongodb';
import Batch from '@/lib/models/Batch';
import User from '@/lib/models/User';
import BatchProgress from '@/lib/models/BatchProgress';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { updateBatchSchema } from '@/lib/utils/validators/common.schema';
import { handleRouteError, NotFoundError, ValidationError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// GET /api/v1/admin/batches/[id]
async function getBatch(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const batch = await Batch.findById(id)
      .populate('courseId', 'courseId name duration')
      .populate('teacherId', 'name email phone');

    if (!batch) throw new NotFoundError('Batch');

    const students = await User.find({
      role: 'student',
      isActive: true,
      'enrolledCourses.batchId': id,
    }).select('name email phone enrolledCourses');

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

// PUT /api/v1/admin/batches/[id]
async function updateBatch(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const body = await req.json();
    const parsed = updateBatchSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid request body', parsed.error.flatten().fieldErrors);
    }

    const updateData: Record<string, unknown> = {};
    if (parsed.data.teacherId !== undefined) updateData.teacherId = parsed.data.teacherId || null;
    if (parsed.data.status !== undefined) updateData.status = parsed.data.status;

    const batch = await Batch.findByIdAndUpdate(id, { $set: updateData }, { new: true })
      .populate('courseId', 'courseId name')
      .populate('teacherId', 'name email');

    if (!batch) throw new NotFoundError('Batch');

    // If teacher assigned, update teacher's assignedBatches
    if (parsed.data.teacherId) {
      await User.findByIdAndUpdate(parsed.data.teacherId, {
        $addToSet: { assignedBatches: id },
      });
    }

    return successResponse(batch);
  } catch (err) {
    return handleRouteError(err);
  }
}

// DELETE /api/v1/admin/batches/[id]
async function deleteBatch(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const batch = await Batch.findByIdAndDelete(id);
    if (!batch) throw new NotFoundError('Batch');

    if (batch.teacherId) {
      await User.findByIdAndUpdate(batch.teacherId, {
        $pull: { assignedBatches: id },
      });
    }

    await User.updateMany(
      { 'enrolledCourses.batchId': id },
      { $pull: { enrolledCourses: { batchId: id } } }
    );

    return successResponse({ message: 'Batch deleted successfully' });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin'], getBatch as Parameters<typeof withAuth>[1]);
export const PUT = withAuth(['admin'], updateBatch as Parameters<typeof withAuth>[1]);
export const DELETE = withAuth(['admin'], deleteBatch as Parameters<typeof withAuth>[1]);
