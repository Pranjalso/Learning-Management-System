import connectDB from '@/lib/db/mongodb';
import Certificate from '@/lib/models/Certificate';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError } from '@/lib/utils/api-error';

// GET /api/v1/student/certificate/download
// Redirects to Google Drive PDF if available, else returns the view link as JSON
async function downloadCertificate(req: AuthenticatedRequest) {
  try {
    await connectDB();
    const studentId = req.user.userId;

    const certificate = await Certificate.findOne({ studentId }).sort({ issueDate: -1 });
    if (!certificate) throw new NotFoundError('Certificate');

    if (certificate.driveViewLink) {
      // Redirect to Google Drive for direct download/view
      return Response.redirect(certificate.driveViewLink, 302);
    }

    // No Drive file yet — return verification URL
    return Response.json({
      success: true,
      data: {
        message: 'PDF not yet available. Use the verification URL.',
        verificationUrl: certificate.verificationUrl,
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const GET = withAuth(['student'], downloadCertificate as Parameters<typeof withAuth>[1]);
