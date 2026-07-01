import { type NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { verifyToken, extractToken } from '@/lib/auth/jwt';
import { handleRouteError, UnauthorizedError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

export async function GET(req: NextRequest) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) throw new UnauthorizedError();

    const payload = await verifyToken(token);

    // --- MOCK DEMO ACCOUNTS START (Bypasses MongoDB) ---
    if (payload.userId.startsWith('demo-')) {
      return successResponse({
        user: {
          id: payload.userId,
          name: 'Demo ' + payload.role.charAt(0).toUpperCase() + payload.role.slice(1),
          email: payload.email,
          role: payload.role,
          mustChangePassword: false,
          requiresPasswordChange: false,
        },
      });
    }
    // --- MOCK DEMO ACCOUNTS END ---

    await connectDB();

    const user = await User.findById(payload.userId).select('-password');
    if (!user || !user.isActive) throw new UnauthorizedError('User not found or inactive');

    return successResponse({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
        requiresPasswordChange: user.mustChangePassword,
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
