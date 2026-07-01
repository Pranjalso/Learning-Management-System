// ─────────────────────────────────────────────
// Custom API Error Classes
// ─────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = 'INTERNAL_ERROR'
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class NotFoundError extends ApiError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, public details?: unknown) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = 'Authentication required') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = 'Insufficient permissions') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class ConflictError extends ApiError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}

// ─────────────────────────────────────────────
// Global error handler for route handlers
// ─────────────────────────────────────────────

export function handleRouteError(error: unknown): Response {
  if (error instanceof ValidationError) {
    return Response.json(
      {
        success: false,
        error: { message: error.message, code: error.code, details: error.details },
      },
      { status: error.statusCode }
    );
  }

  if (error instanceof ApiError) {
    return Response.json(
      { success: false, error: { message: error.message, code: error.code } },
      { status: error.statusCode }
    );
  }

  // Mongoose duplicate key
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: number }).code === 11000
  ) {
    return Response.json(
      { success: false, error: { message: 'Duplicate entry — record already exists', code: 'CONFLICT' } },
      { status: 409 }
    );
  }

  console.error('[API Error]', error);
  return Response.json(
    { success: false, error: { message: 'Internal server error', code: 'INTERNAL_ERROR' } },
    { status: 500 }
  );
}
