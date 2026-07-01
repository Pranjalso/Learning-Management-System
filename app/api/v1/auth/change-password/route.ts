import { type NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { comparePassword, hashPassword } from '@/lib/utils/password';
import { verifyToken, extractToken } from '@/lib/auth/jwt';
import { changePasswordSchema } from '@/lib/utils/validators/common.schema';
import { handleRouteError, UnauthorizedError, ValidationError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();

    const token = extractToken(req.headers.get('authorization'));
    if (!token) throw new UnauthorizedError();
    const payload = await verifyToken(token);

    const body = await req.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid request body', parsed.error.flatten().fieldErrors);
    }

    const { currentPassword, newPassword } = parsed.data;

    const user = await User.findById(payload.userId).select('+password');
    if (!user) throw new UnauthorizedError('User not found');

    const valid = await comparePassword(currentPassword, user.password);
    if (!valid) throw new ValidationError('Current password is incorrect');

    user.password = await hashPassword(newPassword);
    user.mustChangePassword = false;
    await user.save();

    return successResponse({ message: 'Password changed successfully' });
  } catch (err) {
    return handleRouteError(err);
  }
}
