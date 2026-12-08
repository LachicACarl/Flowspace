const base = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  constructor(message: string, public status: number, public payload?: unknown) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      ...init,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiError('The API could not be reached. Check the backend connection.', 0);
  }
  if (response.status === 204) return undefined as T;
  const raw = await response.text();
  let payload: unknown;
  if (raw) {
    try { payload = JSON.parse(raw) as unknown; }
    catch { payload = raw; }
  }
  if (!response.ok) {
    const detail = typeof payload === 'object' && payload !== null && 'detail' in payload
      ? String((payload as { detail: unknown }).detail) : undefined;
    throw new ApiError(detail ?? (typeof payload === 'string' && payload ? payload : 'Something went wrong.'), response.status, payload);
  }
  if (!raw) return undefined as T;
  if (payload === undefined) throw new ApiError('The API returned an invalid response.', response.status);
  return payload as T;
}

// No implicit mock mode. All service requests must reach the configured API.
export const mockMode = false;
