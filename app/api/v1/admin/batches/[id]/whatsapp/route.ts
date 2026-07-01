import connectDB from '@/lib/db/mongodb';
import Batch from '@/lib/models/Batch';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { whatsappSchema } from '@/lib/utils/validators/common.schema';
import { handleRouteError, NotFoundError, ValidationError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// PUT /api/v1/admin/batches/[id]/whatsapp
async function setWhatsapp(
  req: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const body = await req.json();
    const parsed = whatsappSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid WhatsApp link', parsed.error.flatten().fieldErrors);
    }

    const batch = await Batch.findByIdAndUpdate(
      id,
      { $set: { whatsappGroupLink: parsed.data.whatsappGroupLink } },
      { new: true }
    );
    if (!batch) throw new NotFoundError('Batch');

    return successResponse({ whatsappGroupLink: batch.whatsappGroupLink });
  } catch (err) {
    return handleRouteError(err);
  }
}

export const PUT = withAuth(['admin'], setWhatsapp as Parameters<typeof withAuth>[1]);
