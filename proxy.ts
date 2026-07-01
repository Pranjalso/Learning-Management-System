import { NextRequest, NextResponse } from 'next/server';

// Routes that don't require authentication
const PUBLIC_ROUTES = ['/login', '/change-password'];
const PUBLIC_API_ROUTES = ['/api/v1/auth/login', '/api/v1/verify'];

// Role → default dashboard
const ROLE_DASHBOARDS: Record<string, string> = {
  admin: '/admin/dashboard',
  teacher: '/teacher/batches',
  student: '/student/roadmap',
};

interface JwtPayload {
  role?: string;
  exp?: number;
}

function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64)) as JwtPayload;
  } catch {
    return null;
  }
}

function getToken(request: NextRequest): string | null {
  const cookieToken = request.cookies.get('token')?.value;
  if (cookieToken) return cookieToken;

  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) return authHeader.slice(7);

  return null;
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // Always allow Next.js internals and static assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    /\.(svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2)$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  // Always allow public API routes (login, verify)
  if (PUBLIC_API_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Allow all other API routes to pass through (auth is handled in route handlers)
  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // ── Page-level auth ──────────────────────────────────────────────────────

  const isPublicPage = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isPublicPage) {
    return NextResponse.next();
  }

  // Also allow /verify/* public pages
  if (pathname.startsWith('/verify/')) {
    return NextResponse.next();
  }

  const token = getToken(request);

  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const payload = decodeJwtPayload(token);

  // Expired token
  if (payload?.exp && payload.exp * 1000 < Date.now()) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('expired', '1');
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete('token');
    return response;
  }

  const role = payload?.role;
  if (!role || !ROLE_DASHBOARDS[role]) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Redirect root to role dashboard
  if (pathname === '/') {
    return NextResponse.redirect(new URL(ROLE_DASHBOARDS[role], request.url));
  }

  // Redirect logged-in users away from login page
  if (pathname === '/login') {
    return NextResponse.redirect(new URL(ROLE_DASHBOARDS[role], request.url));
  }

  // Prevent cross-role access
  const routeRole = pathname.split('/')[1];
  if (['admin', 'teacher', 'student'].includes(routeRole) && routeRole !== role) {
    return NextResponse.redirect(new URL(ROLE_DASHBOARDS[role], request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};