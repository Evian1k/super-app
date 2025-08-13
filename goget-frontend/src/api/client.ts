const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:4000';

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

async function request(path: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    let msg = 'Request failed';
    try {
      const data = await res.json();
      msg = data.error || JSON.stringify(data);
    } catch {}
    throw new Error(msg);
  }
  const text = await res.text();
  try { return text ? JSON.parse(text) : {}; } catch { return text; }
}

export const apiGet = (path: string) => request(path, { method: 'GET' });
export const apiPost = (path: string, body?: any) => request(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined });
export const apiPut = (path: string, body?: any) => request(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined });
export const apiDelete = (path: string) => request(path, { method: 'DELETE' });
export { API_BASE_URL };