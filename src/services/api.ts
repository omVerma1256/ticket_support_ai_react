/**
 * Base API client for communicating with the Ticket Support Node backend.
 * All requests go through this module to ensure consistent error handling.
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Core fetch wrapper with JSON parsing and error normalisation.
 */
async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  let body: any;
  const contentType = response.headers.get('Content-Type') || '';
  if (contentType.includes('application/json')) {
    body = await response.json();
  }

  if (!response.ok) {
    const message =
      body?.error || body?.message || `Request failed: ${response.status}`;
    throw new ApiError(message, response.status, body?.code);
  }

  return body as T;
}

export const api = {
  get: <T>(path: string, options?: RequestInit) =>
    apiFetch<T>(path, { method: 'GET', ...options }),

  post: <T>(path: string, data: unknown, options?: RequestInit) =>
    apiFetch<T>(path, {
      method: 'POST',
      body: JSON.stringify(data),
      ...options,
    }),

  put: <T>(path: string, data?: unknown, options?: RequestInit) =>
    apiFetch<T>(path, {
      method: 'PUT',
      body: data !== undefined ? JSON.stringify(data) : undefined,
      ...options,
    }),
};

/**
 * Build SSE URL for the chat-stream endpoint.
 */
export function buildStreamUrl(ticketId: string): string {
  return `${BASE_URL}/tickets/${ticketId}/chat-stream`;
}

export { BASE_URL };
