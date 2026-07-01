// ─────────────────────────────────────────────
// Base Config
// ─────────────────────────────────────────────

// In the browser, use same-origin (empty string) so API calls go to the Next.js server itself.
// In server-side code, fall back to NEXT_PUBLIC_API_URL or localhost:3000.
const BASE_URL =
  typeof window !== "undefined"
    ? ""
    : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000");

const TOKEN_KEY = "token";

// ─────────────────────────────────────────────
// Custom API Error class
// ─────────────────────────────────────────────

export class ApiException extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: Record<string, unknown> | unknown[]
  ) {
    super(message);
    this.name = "ApiException";
  }
}

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  onUnauthorized = handler;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
    document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
  } else {
    localStorage.removeItem(TOKEN_KEY);
    document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
  }
}

// ─────────────────────────────────────────────
// Core fetch wrapper
// ─────────────────────────────────────────────

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | null | undefined>;
  headers?: Record<string, string>;
  skipAuth?: boolean;
}

async function request<T = unknown>(
  path: string,
  options: RequestOptions = {}
): Promise<T | undefined> {
  const { params, skipAuth, ...fetchOptions } = options;

  let url: string;
  if (BASE_URL) {
    const urlObj = new URL(`${BASE_URL}${path}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          urlObj.searchParams.set(key, String(value));
        }
      });
    }
    url = urlObj.toString();
  } else {
    // For browser, use relative path directly
    url = path;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.set(key, String(value));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }
  }

  const token = skipAuth ? null : getToken();
  const isFormData = fetchOptions.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(fetchOptions.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      credentials: "include",
      headers,
      ...fetchOptions,
    });
  } catch {
    throw new ApiException("Network error. Please check your connection.", 0);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/pdf")) {
    throw new ApiException("Use api.getBlob() for binary downloads", 400);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    if (!response.ok) {
      throw new ApiException(
        `HTTP ${response.status}: ${response.statusText}`,
        response.status
      );
    }
    return undefined;
  }

  if (!response.ok) {
    const errorBody = body as Record<string, unknown>;
    const errorObj = errorBody?.error as Record<string, unknown> | undefined;
    const message =
      (errorObj?.message as string) ||
      (errorBody?.message as string) ||
      (errorBody?.error as string) ||
      "Something went wrong";

    if (response.status === 401 && onUnauthorized) {
      onUnauthorized();
    }

    throw new ApiException(
      message,
      response.status,
      (errorBody?.errors || errorBody?.details) as Record<string, unknown> | unknown[]
    );
  }

  const responseBody = body as { data?: unknown };
  return (responseBody.data !== undefined ? responseBody.data : body) as T;
}

// ─────────────────────────────────────────────
// HTTP method helpers
// ─────────────────────────────────────────────

export const api = {
  get<T = unknown>(path: string, params?: Record<string, string | number | boolean>) {
    return request<T>(path, { method: "GET", params });
  },

  post<T = unknown>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">) {
    return request<T>(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });
  },

  patch<T = unknown>(path: string, body?: unknown) {
    return request<T>(path, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  put<T = unknown>(path: string, body?: unknown) {
    return request<T>(path, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  delete: async <T = unknown>(path: string, params?: Record<string, string | number | boolean>) => {
  return request<T>(path, { method: "DELETE", params });
},

  upload<T = unknown>(path: string, formData: FormData) {
    return request<T>(path, {
      method: "POST",
      body: formData,
      headers: {},
    });
  },

  getBlob(path: string, params?: Record<string, string | number | boolean>) {
    return requestBlob(path, { method: "GET", params });
  },
};

async function requestBlob(
  path: string,
  options: RequestOptions = {}
): Promise<Blob> {
  const { params, skipAuth, ...fetchOptions } = options;
  let url: string;
  if (BASE_URL) {
    const urlObj = new URL(`${BASE_URL}${path}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          urlObj.searchParams.set(key, String(value));
        }
      });
    }
    url = urlObj.toString();
  } else {
    // For browser, use relative path directly
    url = path;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.set(key, String(value));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }
  }

  const token = skipAuth ? null : getToken();
  const headers: Record<string, string> = {
    ...(fetchOptions.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url.toString(), {
    credentials: "include",
    headers,
    ...fetchOptions,
  });

  if (!response.ok) {
    throw new ApiException("Failed to download file", response.status);
  }

  return response.blob();
}

// ─────────────────────────────────────────────
// API route constants
// ─────────────────────────────────────────────

export const ROUTES = {
  // Auth
  AUTH_LOGIN: "/api/v1/auth/login",
  AUTH_LOGOUT: "/api/v1/auth/logout",
  AUTH_ME: "/api/v1/auth/me",
  AUTH_CHANGE_PASSWORD: "/api/v1/auth/change-password",

  // Admin
  ADMIN_STATS: "/api/v1/admin/stats",
  ADMIN_STUDENTS: "/api/v1/admin/students",
  ADMIN_STUDENT: (id: string) => `/api/v1/admin/students/${id}`,
  ADMIN_STUDENT_UPLOAD: "/api/v1/admin/students/upload",
  ADMIN_BATCHES: "/api/v1/admin/batches",
  ADMIN_BATCHES_RECENT: "/api/v1/admin/batches/recent",
  ADMIN_BATCH: (id: string) => `/api/v1/admin/batches/${id}`,
  ADMIN_BATCH_WHATSAPP: (id: string) => `/api/v1/admin/batches/${id}/whatsapp`,
  ADMIN_BATCH_COMPLETE: (id: string) => `/api/v1/admin/batches/${id}/complete`,
  ADMIN_BATCH_PROGRESS: (id: string) => `/api/v1/admin/batches/${id}/progress`,
  ADMIN_TEACHERS: "/api/v1/admin/teachers",
  ADMIN_TEACHER: (id: string) => `/api/v1/admin/teachers/${id}`,
  ADMIN_TEACHER_ASSIGN: (teacherId: string, batchId: string) =>
    `/api/v1/admin/teachers/${teacherId}/batch/${batchId}`,
  ADMIN_COURSES: "/api/v1/admin/courses",
  ADMIN_COURSE_ROADMAP: (id: string) => `/api/v1/admin/courses/${id}/roadmap`,
  ADMIN_COURSE_ROADMAP_DAY: (courseId: string, dayId: string) =>
    `/api/v1/admin/courses/${courseId}/roadmap/${dayId}`,
  ADMIN_COURSE_ROADMAP_BULK: (id: string) => `/api/v1/admin/courses/${id}/roadmap/bulk`,
  ADMIN_REVENUE: "/api/v1/admin/revenue",

  // Teacher
  TEACHER_BATCHES: "/api/v1/teacher/batches",
  TEACHER_BATCH: (id: string) => `/api/v1/teacher/batches/${id}`,
  TEACHER_BATCH_ROADMAP: (batchId: string) => `/api/v1/teacher/batches/${batchId}/roadmap`,
  TEACHER_BATCH_MARK: (batchId: string, dayId: string) =>
    `/api/v1/teacher/batches/${batchId}/progress/${dayId}`,
  TEACHER_BATCH_RECORDING: (batchId: string, dayId: string) =>
    `/api/v1/teacher/batches/${batchId}/recordings/${dayId}`,

  // Student
  STUDENT_ROADMAP: "/api/v1/student/roadmap",
  STUDENT_PROFILE: "/api/v1/student/profile",
  STUDENT_CERTIFICATE: "/api/v1/student/certificate",
  STUDENT_CERTIFICATE_DOWNLOAD: "/api/v1/student/certificate/download",

  // Public
  VERIFY_CERT: (certId: string) => `/api/v1/verify/${certId}`,
};
