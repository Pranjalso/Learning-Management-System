import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import BatchProgress from '@/lib/models/BatchProgress';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { updateUserSchema } from '@/lib/utils/validators/common.schema';
import { handleRouteError, NotFoundError, ValidationError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';
import mongoose from 'mongoose';

// GET /api/v1/admin/teachers/[id]
async function getTeacher(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const teacher = await User.findOne({ _id: id, role: 'teacher' })
      .select('-password')
      .populate({
        path: 'assignedBatches',
        populate: { path: 'courseId', select: 'courseId name' },
      });

    if (!teacher) throw new NotFoundError('Teacher');

    // Progress per batch
    const batchProgressSummary = await Promise.all(
      (teacher.assignedBatches as unknown[]).map(async (b: unknown) => {
        const batch = b as { _id: mongoose.Types.ObjectId; batchName: string };
        const completed = await BatchProgress.countDocuments({
          batchId: new mongoose.Types.ObjectId(String(batch._id)),
          isCompleted: true,
        });
        return { batchName: batch.batchName, completedDays: completed };
      })
    );

    return successResponse({ ...teacher.toObject(), batchProgressSummary });
  } catch (err) {
    return handleRouteError(err);
  }
}

// PUT /api/v1/admin/teachers/[id]
async function updateTeacher(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const body = await req.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid request body', parsed.error.flatten().fieldErrors);
    }

    const teacher = await User.findOneAndUpdate(
      { _id: id, role: 'teacher' },
      { $set: parsed.data },
      { new: true }
    ).select('-password');

    if (!teacher) throw new NotFoundError('Teacher');

    return successResponse(teacher);
  } catch (err) {
    return handleRouteError(err);
  }
}

// DELETE /api/v1/admin/teachers/[id]
async function deleteTeacher(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const teacher = await User.findOneAndDelete(
      { _id: id, role: 'teacher' }
    ).select('-password');

    if (!teacher) throw new NotFoundError('Teacher');

    return successResponse({ message: 'Teacher deleted successfully', id });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin'], getTeacher as Parameters<typeof withAuth>[1]);
export const PUT = withAuth(['admin'], updateTeacher as Parameters<typeof withAuth>[1]);
export const DELETE = withAuth(['admin'], deleteTeacher as Parameters<typeof withAuth>[1]);
