import connectDB from '@/lib/db/mongodb';
import Certificate from '@/lib/models/Certificate';
import { handleRouteError, NotFoundError } from '@/lib/utils/api-error';
import { successResponse, errorResponse } from '@/lib/utils/api-response';

// GET /api/v1/verify/[certId]  — PUBLIC, no auth
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ certId: string }> }
) {
  try {
    await connectDB();
    const { certId } = await params;

    const certificate = await Certificate.findOne({ certificateId: certId })
      .populate('studentId', 'name')
      .populate('courseId', 'courseId name')
      .populate('batchId', 'batchName');

    if (!certificate) {
      return errorResponse('Invalid certificate ID', 'CERT_NOT_FOUND', 404);
    }

    const student = certificate.studentId as unknown as { name: string };
    const course = certificate.courseId as unknown as { courseId: string; name: string };
    const batch = certificate.batchId as unknown as { batchName: string };

    return successResponse({
      status: 'valid',
      certificateId: certificate.certificateId,
      studentName: student.name,
      courseName: course.name,
      courseId: course.courseId,
      batchName: batch.batchName,
      issueDate: certificate.issueDate,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
