import { type NextRequest } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { comparePassword } from '@/lib/utils/password';
import { signToken } from '@/lib/auth/jwt';
import { loginSchema } from '@/lib/utils/validators/common.schema';
import { handleRouteError, ValidationError, UnauthorizedError } from '@/lib/utils/api-error';
import { successResponse } from '@/lib/utils/api-response';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError('Invalid request body', parsed.error.flatten().fieldErrors);
    }

    const { email, password } = parsed.data;



    // For any non-demo accounts, we will still try to connect to the real DB
    await connectDB();

    const user = await User.findOne({ email, isActive: true }).select('+password');
    if (!user) throw new UnauthorizedError('Invalid email or password');

    const valid = await comparePassword(password, user.password);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    const token = await signToken({
      userId: String(user._id),
      email: user.email,
      role: user.role,
    });

    return successResponse({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
        requiresPasswordChange: user.mustChangePassword,
      },
      token,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
