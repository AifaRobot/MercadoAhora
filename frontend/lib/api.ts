const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

function getSession() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem('mercadoahora_session') || 'null');
  } catch {
    return null;
  }
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit & { noAuth?: boolean } = {}
): Promise<T> {
  const session = getSession();
  const headers: Record<string, string> = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers as Record<string, string>),
  };

  if (!options.noAuth && session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem('mercadoahora_session');
    window.location.href = '/auth/login';
    throw new Error('Unauthorized');
  }

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json?.error?.message || 'Request failed');
  }

  return json.data as T;
}
