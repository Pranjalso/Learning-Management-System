import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Certificate from '@/lib/models/Certificate';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// GET /api/v1/student/certificate
async function getCertificate(req: AuthenticatedRequest) {
  try {
    await connectDB();
    const studentId = req.user.userId;

    const student = await User.findById(studentId).select('enrolledCourses name');
    if (!student) throw new NotFoundError('Student');

    const certificate = await Certificate.findOne({ studentId })
      .populate('courseId', 'courseId name')
      .populate('batchId', 'batchName')
      .sort({ issueDate: -1 });

    if (!certificate) {
      return successResponse({ hasCertificate: false, certificate: null });
    }

    return successResponse({
      hasCertificate: true,
      certificate: {
        certificateId: certificate.certificateId,
        issueDate: certificate.issueDate,
        driveViewLink: certificate.driveViewLink,
        verificationUrl: certificate.verificationUrl,
        course: certificate.courseId,
        batch: certificate.batchId,
        studentName: student.name,
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['student'], getCertificate as Parameters<typeof withAuth>[1]);
