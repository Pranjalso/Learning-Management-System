import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Batch from '@/lib/models/Batch';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';
import mongoose from 'mongoose';

// POST /api/v1/admin/teachers/[id]/batch/[batchId]  — Assign
async function assignBatch(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string; batchId: string }> }
) {
  try {
    await connectDB();
    const { id: teacherId, batchId } = await params;

    const [teacher, batch] = await Promise.all([
      User.findOne({ _id: teacherId, role: 'teacher' }),
      Batch.findById(batchId),
    ]);

    if (!teacher) throw new NotFoundError('Teacher');
    if (!batch) throw new NotFoundError('Batch');

    // Assign teacher to batch
    await Batch.findByIdAndUpdate(batchId, { $set: { teacherId } });

    // Add batch to teacher's list
    await User.findByIdAndUpdate(teacherId, {
      $addToSet: { assignedBatches: new mongoose.Types.ObjectId(batchId) },
    });

    return successResponse({ message: 'Teacher assigned to batch', teacherId, batchId });
  } catch (err) {
    return handleRouteError(err);
  }
}

// DELETE /api/v1/admin/teachers/[id]/batch/[batchId]  — Unassign
async function unassignBatch(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string; batchId: string }> }
) {
  try {
    await connectDB();
    const { id: teacherId, batchId } = await params;

    await Promise.all([
      Batch.findByIdAndUpdate(batchId, { $set: { teacherId: null } }),
      User.findByIdAndUpdate(teacherId, {
        $pull: { assignedBatches: new mongoose.Types.ObjectId(batchId) },
      }),
    ]);

    return successResponse({ message: 'Teacher unassigned from batch', teacherId, batchId });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const POST = withAuth(['admin'], assignBatch as Parameters<typeof withAuth>[1]);
export const DELETE = withAuth(['admin'], unassignBatch as Parameters<typeof withAuth>[1]);
