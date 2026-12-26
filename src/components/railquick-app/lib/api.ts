import { getAuthHeaders } from './supabase';

export function resolveApiUrl(input: string): string {
  if (/^https?:\/\//i.test(input)) return input;
  const normalized = input.startsWith('/') ? input : `/${input}`;
  if (normalized.startsWith('/api/app/') || normalized === '/api/app') {
    return normalized;
  }
  if (normalized.startsWith('/api/')) {
    return `/api/app/${normalized.slice('/api/'.length)}`;
  }
  return normalized;
}

export async function safeParseJson<T = any>(res: Response): Promise<T | null> {
  try {
    const ct = res.headers.get('content-type') || '';
    if (!ct.toLowerCase().includes('application/json')) {
      return null;
    }
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const baseHeaders: Record<string, string> = {};
  if (init.headers) {
    new Headers(init.headers).forEach((v, k) => {
      baseHeaders[k] = v;
    });
  }
  const authHeaders = await getAuthHeaders(baseHeaders);
  if (process.env.NODE_ENV === 'development' && !authHeaders.Authorization) {
    authHeaders['x-dev-preview'] = '1';
  }
  return fetch(resolveApiUrl(input), {
    ...init,
    headers: authHeaders,
  });
}
