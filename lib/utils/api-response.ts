// ─────────────────────────────────────────────
// Standardized API Response Builders
// ─────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function successResponse(
  data: unknown,
  meta?: PaginationMeta,
  status = 200
): Response {
  return Response.json(
    { success: true, data, ...(meta ? { meta } : {}) },
    { status }
  );
}

export function errorResponse(
  message: string,
  code: string,
  status: number,
  details?: unknown
): Response {
  return Response.json(
    {
      success: false,
      error: {
        message,
        code,
        ...(details ? { details } : {}),
      },
    },
    { status }
  );
}
