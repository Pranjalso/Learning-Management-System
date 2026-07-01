import { type NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import { processExcelUpload } from '@/lib/services/excel.service';
import { withAuth, type AuthenticatedRequest } from '@/lib/middleware/with-auth';
import { handleRouteError, ValidationError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

// POST /api/v1/admin/students/upload
async function bulkUpload(req: AuthenticatedRequest) {
  try {
    await connectDB();

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) throw new ValidationError('No file provided. Send file as multipart/form-data field "file".');
    if (!file.name.endsWith('.xlsx')) throw new ValidationError('File must be an .xlsx Excel file');

    const feeStr = formData.get('feeAmount');
    const feeAmount = feeStr ? parseFloat(String(feeStr)) : undefined;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await processExcelUpload(buffer, feeAmount);

    return successResponse(result, undefined, 200);
  } catch (err) {
    return handleRouteError(err);
  }
}

export const POST = withAuth(['admin'], bulkUpload as Parameters<typeof withAuth>[1]);

// Needed for Next.js to handle FormData (disable body parsing)
export const dynamic = 'force-dynamic';
