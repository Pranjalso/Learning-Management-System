import connectDB from '@/lib/db/mongodb';
import Course from '@/lib/models/Course';
import RoadmapDay from '@/lib/models/RoadmapDay';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError, ValidationError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';
import { updateCourseSchema } from '@/lib/utils/validators/common.schema';
import mongoose from 'mongoose';

const isValidObjectId = (id: string) => mongoose.Types.ObjectId.isValid(id);

// GET /api/v1/admin/courses/[id]
async function getCourse(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const query: any = { $or: [{ courseId: id.toUpperCase() }] };
    if (isValidObjectId(id)) {
      query.$or.push({ _id: id });
    }

    const course = await Course.findOne(query);
    if (!course) throw new NotFoundError('Course');

    const roadmap = await RoadmapDay.find({ courseId: course._id }).sort({ dayNumber: 1 });

    return successResponse({ ...course.toObject(), roadmap });
  } catch (err) {
    return handleRouteError(err);
  }
}

// PUT /api/v1/admin/courses/[id]
async function updateCourse(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const body = await req.json();
    const parsed = updateCourseSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid request body', parsed.error.flatten().fieldErrors);
    }

    const query: any = { $or: [{ courseId: id.toUpperCase() }] };
    if (isValidObjectId(id)) {
      query.$or.push({ _id: id });
    }

    const course = await Course.findOneAndUpdate(
      query,
      { $set: parsed.data },
      { new: true }
    );
    if (!course) throw new NotFoundError('Course');

    return successResponse(course);
  } catch (err) {
    return handleRouteError(err);
  }
}

// DELETE /api/v1/admin/courses/[id]
async function deleteCourse(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const query: any = { $or: [{ courseId: id.toUpperCase() }] };
    if (isValidObjectId(id)) {
      query.$or.push({ _id: id });
    }

    const course = await Course.findOneAndDelete(query);
    if (!course) throw new NotFoundError('Course');

    await RoadmapDay.deleteMany({ courseId: course._id });

    return successResponse({ message: 'Course deleted successfully' });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin', 'teacher'], getCourse as Parameters<typeof withAuth>[1]);
export const PUT = withAuth(['admin'], updateCourse as Parameters<typeof withAuth>[1]);
export const DELETE = withAuth(['admin'], deleteCourse as Parameters<typeof withAuth>[1]);
