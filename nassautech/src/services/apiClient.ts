import { ApiResponse } from '../types';

/**
 * Cliente HTTP genérico, pronto para o back-end (ex.: FastAPI).
 * Só é usado quando VITE_USE_MOCK_API=false. A URL vem de VITE_API_URL.
 */
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api';

async function request<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${BASE_URL}${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
    if (!res.ok) return { data: null, error: `O servidor respondeu com erro (${res.status}).`, status: res.status };
    return { data: (await res.json()) as T, error: null, status: res.status };
  } catch {
    return { data: null, error: 'Não foi possível conectar ao servidor. Verifique sua internet e tente de novo.', status: 0 };
  }
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
