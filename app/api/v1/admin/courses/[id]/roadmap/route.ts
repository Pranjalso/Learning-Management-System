import connectDB from '@/lib/db/mongodb';
import Course from '@/lib/models/Course';
import RoadmapDay from '@/lib/models/RoadmapDay';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { bulkRoadmapSchema } from '@/lib/utils/validators/common.schema';
import { handleRouteError, NotFoundError, ValidationError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';
import mongoose from 'mongoose';

// Helper to check if a string is a valid ObjectId
const isValidObjectId = (id: string) => mongoose.Types.ObjectId.isValid(id);

// GET /api/v1/admin/courses/[id]/roadmap
async function getRoadmap(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    // Build query safely
    const query: any = { $or: [{ courseId: id.toUpperCase() }] };
    if (isValidObjectId(id)) {
      query.$or.push({ _id: id });
    }

    const course = await Course.findOne(query);
    if (!course) throw new NotFoundError('Course');

    const days = await RoadmapDay.find({ courseId: course._id }).sort({ dayNumber: 1 });
    return successResponse(days);
  } catch (err) {
    return handleRouteError(err);
  }
}

// PUT /api/v1/admin/courses/[id]/roadmap  — Bulk upsert
async function bulkUpdateRoadmap(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    // Build query safely
    const query: any = { $or: [{ courseId: id.toUpperCase() }] };
    if (isValidObjectId(id)) {
      query.$or.push({ _id: id });
    }

    const course = await Course.findOne(query);
    if (!course) throw new NotFoundError('Course');

    const body = await req.json();
    const parsed = bulkRoadmapSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid roadmap data', parsed.error.flatten().fieldErrors);
    }

    const ops = parsed.data.days.map((day) => ({
      updateOne: {
        filter: { courseId: course._id, dayNumber: day.dayNumber },
        update: {
          $set: {
            topicTitle: day.topicTitle,
            topicDescription: day.topicDescription ?? '',
          },
        },
        upsert: true,
      },
    }));

    await RoadmapDay.bulkWrite(ops);

    const updatedDays = await RoadmapDay.find({ courseId: course._id }).sort({ dayNumber: 1 });
    return successResponse(updatedDays);
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin', 'teacher', 'student'], getRoadmap as Parameters<typeof withAuth>[1]);
export const PUT = withAuth(['admin'], bulkUpdateRoadmap as Parameters<typeof withAuth>[1]);
