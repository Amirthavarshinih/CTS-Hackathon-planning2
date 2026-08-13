import type { ApiError } from '../types/api';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

// ─────────────────────────────────────────────────────────────────────────────
// ApiClientError — thrown on non-2xx responses.
// Carries the typed ApiError shape so components can render specific messages.
// ─────────────────────────────────────────────────────────────────────────────
export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(status: number, apiError: ApiError) {
    super(apiError.message);
    this.name = 'ApiClientError';
    this.code = apiError.code;
    this.status = status;
    this.details = apiError.details;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Core fetch wrapper — reads VITE_API_BASE_URL from env.
// MSW intercepts these calls at the network layer; no component knows the diff.
// When VITE_USE_MOCKS=false and VITE_API_BASE_URL=http://localhost:8000,
// the real FastAPI backend answers instead.
// ─────────────────────────────────────────────────────────────────────────────
async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...init.headers,
    },
    ...init,
  });

  if (!response.ok) {
    let apiError: ApiError;
    try {
      apiError = (await response.json()) as ApiError;
    } catch {
      apiError = {
        code: 'NETWORK_ERROR',
        message: `HTTP ${response.status}: ${response.statusText}`,
      };
    }
    throw new ApiClientError(response.status, apiError);
  }

  // 204 No Content — return empty object
  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Typed convenience methods
// ─────────────────────────────────────────────────────────────────────────────
export const apiClient = {
  get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    const url = params
      ? `${path}?${new URLSearchParams(
          Object.entries(params)
            .filter(([, v]) => v !== undefined)
            .map(([k, v]) => [k, String(v)]),
        ).toString()}`
      : path;
    return request<T>(url, { method: 'GET' });
  },

  post<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  },

  put<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  },

  patch<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  },
};
