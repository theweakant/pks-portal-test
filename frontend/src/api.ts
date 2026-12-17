const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) { localStorage.clear(); location.assign('/login'); }
    const message = data?.error?.message;
    throw new Error(Array.isArray(message) ? message.join(', ') : message ?? 'Có lỗi xảy ra');
  }
  return data as T;
}
