import connectDB from '@/lib/db/mongodb';
import Course from '@/lib/models/Course';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

import { createCourseSchema } from '@/lib/utils/validators/common.schema';
import { ValidationError } from '@/lib/utils/api-error';

// GET /api/v1/admin/courses
async function getCourses(_req: AuthenticatedRequest) {
  try {
    await connectDB();
    const courses = await Course.find().sort({ courseId: 1 });
    return successResponse(courses);
  } catch (err) {
    return handleRouteError(err);
  }
}

// POST /api/v1/admin/courses
async function createCourse(req: AuthenticatedRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const parsed = createCourseSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid request body', parsed.error.flatten().fieldErrors);
    }

    const exists = await Course.findOne({ courseId: parsed.data.courseId });
    if (exists) {
      return successResponse({ error: 'Course ID already exists' }, undefined, 400);
    }

    const course = await Course.create(parsed.data);
    return successResponse(course, undefined, 201);
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin', 'teacher', 'student'], getCourses as Parameters<typeof withAuth>[1]);
export const POST = withAuth(['admin'], createCourse as Parameters<typeof withAuth>[1]);
