import connectDB from '@/lib/db/mongodb';
import Batch from '@/lib/models/Batch';
import { generateBatchCertificates } from '@/lib/services/certificate.service';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, NotFoundError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// PUT /api/v1/admin/batches/[id]/complete
async function completeBatch(
  _req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const batch = await Batch.findById(id);
    if (!batch) throw new NotFoundError('Batch');

    // Mark batch as completed
    batch.status = 'completed';
    batch.completedDate = new Date();
    await batch.save();

    // Trigger certificate generation for all enrolled students
    const results = await generateBatchCertificates(id);

    const successCount = results.filter((r) => r.success).length;
    const failCount = results.filter((r) => !r.success).length;

    return successResponse({
      batchName: batch.batchName,
      status: 'completed',
      certificatesGenerated: successCount,
      certificateFailed: failCount,
      details: results,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const PUT = withAuth(['admin'], completeBatch as Parameters<typeof withAuth>[1]);
