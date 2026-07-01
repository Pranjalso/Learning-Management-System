import connectDB from '@/lib/db/mongodb';
import Revenue from '@/lib/models/Revenue';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// GET /api/v1/admin/revenue
async function getRevenue(_req: AuthenticatedRequest) {
  try {
    await connectDB();

    const [totalAgg, byCourse, byBatch] = await Promise.all([
      Revenue.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),

      Revenue.aggregate([
        {
          $group: {
            _id: '$courseId',
            totalRevenue: { $sum: '$amount' },
            studentCount: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: 'courses',
            localField: '_id',
            foreignField: '_id',
            as: 'course',
          },
        },
        { $unwind: '$course' },
        {
          $project: {
            courseId: '$course.courseId',
            courseName: '$course.name',
            totalRevenue: 1,
            studentCount: 1,
          },
        },
        { $sort: { totalRevenue: -1 } },
      ]),

      Revenue.aggregate([
        {
          $group: {
            _id: '$batchId',
            revenue: { $sum: '$amount' },
            studentCount: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: 'batches',
            localField: '_id',
            foreignField: '_id',
            as: 'batch',
          },
        },
        { $unwind: '$batch' },
        {
          $lookup: {
            from: 'courses',
            localField: 'batch.courseId',
            foreignField: '_id',
            as: 'course',
          },
        },
        { $unwind: { path: '$course', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            batchName: '$batch.batchName',
            courseName: '$course.name',
            revenue: 1,
            studentCount: 1,
          },
        },
        { $sort: { revenue: -1 } },
      ]),
    ]);

    return successResponse({
      totalRevenue: totalAgg[0]?.total ?? 0,
      byCourse,
      byBatch,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['admin'], getRevenue as Parameters<typeof withAuth>[1]);
