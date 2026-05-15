// lib/api/client.ts
// Typed API client for all StayOS REST endpoints

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost/wp-json/stayos/v1";

class ApiError extends Error {
  constructor(public status: number, public data: any) {
    super(data?.message ?? `API Error ${status}`);
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  params?: Record<string, string | number | undefined>,
): Promise<T> {
  let url = BASE_URL + path;

  if (params) {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined) q.set(k, String(v)); });
    if (q.toString()) url += "?" + q.toString();
  }

  const token = typeof window !== "undefined" ? localStorage.getItem("stayos_token") : null;

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401) {
      // Try refresh
      const refreshed = await refreshToken();
      if (refreshed) return request<T>(method, path, body, params);
      if (typeof window !== "undefined") window.location.href = "/login";
    }
    throw new ApiError(res.status, data);
  }

  return data as T;
}

async function refreshToken(): Promise<boolean> {
  const refresh = localStorage.getItem("stayos_refresh");
  if (!refresh) return false;
  try {
    const res = await fetch(BASE_URL + "/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    localStorage.setItem("stayos_token",   data.access_token);
    localStorage.setItem("stayos_refresh", data.refresh_token);
    return true;
  } catch { return false; }
}

export const api = {
  get:    <T>(path: string, params?: Record<string, any>)          => request<T>("GET",    path, undefined, params),
  post:   <T>(path: string, body: unknown)                          => request<T>("POST",   path, body),
  put:    <T>(path: string, body: unknown)                          => request<T>("PUT",    path, body),
  patch:  <T>(path: string, body: unknown)                          => request<T>("PATCH",  path, body),
  delete: <T>(path: string)                                         => request<T>("DELETE", path),
};

export { ApiError };
