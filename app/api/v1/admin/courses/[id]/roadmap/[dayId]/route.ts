import connectDB from '@/lib/db/mongodb';
import Course from '@/lib/models/Course';
import RoadmapDay from '@/lib/models/RoadmapDay';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { roadmapDaySchema } from '@/lib/utils/validators/common.schema';
import { handleRouteError, NotFoundError, ValidationError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';
import mongoose from 'mongoose';

// Helper to check if a string is a valid ObjectId
const isValidObjectId = (id: string) => mongoose.Types.ObjectId.isValid(id);

// PUT /api/v1/admin/courses/[courseId]/roadmap/[dayId]
// dayId is the dayNumber (e.g., "1", "45", "90")
async function updateRoadmapDay(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string; dayId: string }> }
) {
  try {
    await connectDB();
    const { id, dayId } = await params;
    const dayNumber = parseInt(dayId, 10);

    if (isNaN(dayNumber) || dayNumber < 1 || dayNumber > 90) {
      throw new ValidationError('dayId must be a number between 1 and 90');
    }

    // Build query safely
    const query: any = { $or: [{ courseId: id.toUpperCase() }] };
    if (isValidObjectId(id)) {
      query.$or.push({ _id: id });
    }

    const course = await Course.findOne(query);
    if (!course) throw new NotFoundError('Course');

    const body = await req.json();
    const parsed = roadmapDaySchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid roadmap day data', parsed.error.flatten().fieldErrors);
    }

    const day = await RoadmapDay.findOneAndUpdate(
      { courseId: course._id, dayNumber },
      {
        $set: {
          topicTitle: parsed.data.topicTitle,
          topicDescription: parsed.data.topicDescription ?? '',
        },
      },
      { new: true, upsert: true }
    );

    return successResponse(day);
  } catch (err) {
    return handleRouteError(err);
  }
}

// DELETE /api/v1/admin/courses/[courseId]/roadmap/[dayId]
async function deleteRoadmapDay(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string; dayId: string }> }
) {
  try {
    await connectDB();
    const { id, dayId } = await params;
    const dayNumber = parseInt(dayId, 10);

    if (isNaN(dayNumber) || dayNumber < 1 || dayNumber > 90) {
      throw new ValidationError('dayId must be a number between 1 and 90');
    }

    // Build query safely
    const query: any = { $or: [{ courseId: id.toUpperCase() }] };
    if (isValidObjectId(id)) {
      query.$or.push({ _id: id });
    }

    const course = await Course.findOne(query);
    if (!course) throw new NotFoundError('Course');

    await RoadmapDay.deleteOne({ courseId: course._id, dayNumber });
    return successResponse({ message: 'Day deleted successfully' });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const PUT = withAuth(['admin'], updateRoadmapDay as Parameters<typeof withAuth>[1]);
export const DELETE = withAuth(['admin'], deleteRoadmapDay as Parameters<typeof withAuth>[1]);