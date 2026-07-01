import { successResponse } from '@/lib/utils/api-response';

// Stateless JWT — logout is handled client-side by clearing the token.
// This endpoint exists so the frontend's api.post(ROUTES.AUTH_LOGOUT) doesn't 404.
export async function POST() {
  return successResponse({ message: 'Logged out successfully' });
}
