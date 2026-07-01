import { type NextRequest } from 'next/server';
import { verifyToken, extractToken, type JwtPayload } from '@/lib/auth/jwt';
import { UnauthorizedError, ForbiddenError, handleRouteError } from '@/lib/utils/api-error';

type Role = 'admin' | 'teacher' | 'student';

export type AuthenticatedRequest = NextRequest & { user: JwtPayload };

type RouteHandler = (
  req: AuthenticatedRequest,
  context: { params: Promise<Record<string, string>> }
) => Promise<Response>;

/**
 * Wraps a route handler with JWT authentication + role-based authorization.
 *
 * Usage:
 *   export const GET = withAuth(['admin'], async (req) => { ... });
 */
export function withAuth(allowedRoles: Role[], handler: RouteHandler): (req: NextRequest, context: any) => Promise<Response> {
  return async (req: NextRequest, context: any) => {
    try {
      const token = extractToken(req.headers.get('authorization'));
      if (!token) throw new UnauthorizedError();

      const payload = await verifyToken(token);

      if (!allowedRoles.includes(payload.role as Role)) {
        throw new ForbiddenError();
      }

      // Attach decoded user onto request
      (req as AuthenticatedRequest).user = payload;

      return handler(req as AuthenticatedRequest, context);
    } catch (err) {
      return handleRouteError(err);
    }
  };
}
