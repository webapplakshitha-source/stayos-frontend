// lib/hooks/useApi.ts
// Generic data fetching + mutation hooks with loading states

import { useState, useEffect, useCallback, useRef } from "react";
import { api, ApiError } from "@/lib/api/client";

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  refetch: () => void;
}

export function useApi<T = any>(
  path: string | null,
  params?: Record<string, any>,
): UseApiState<T> {
  const [data,    setData]    = useState<T | null>(null);
  const [loading, setLoading] = useState(!!path);
  const [error,   setError]   = useState<ApiError | null>(null);
  const paramsStr = JSON.stringify(params);

  const fetch = useCallback(async () => {
    if (!path) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<T>(path, params);
      setData(res);
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, paramsStr]);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

interface UseMutationState<T> {
  mutate:  (body: unknown, pathOverride?: string) => Promise<T>;
  loading: boolean;
  error:   ApiError | null;
  data:    T | null;
}

export function useApiMutation<T = any>(
  path: string,
  method: "POST" | "PUT" | "PATCH" | "DELETE" = "POST",
): UseMutationState<T> {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<ApiError | null>(null);
  const [data,    setData]    = useState<T | null>(null);

  const mutate = useCallback(async (body: unknown, pathOverride?: string): Promise<T> => {
    const target = pathOverride ?? path;
    setLoading(true);
    setError(null);
    try {
      const fn = method === "DELETE"
        ? () => api.delete<T>(target)
        : method === "PUT"   ? () => api.put<T>(target, body)
        : method === "PATCH" ? () => api.patch<T>(target, body)
        :                      () => api.post<T>(target, body);
      const res = await fn();
      setData(res);
      return res;
    } catch (e) {
      setError(e as ApiError);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [path, method]);

  return { mutate, loading, error, data };
}

// ── Vendor context hook ──────────────────────────────────
export function useVendor() {
  const { data } = useApi("/vendor/me");
  return { vendor: (data as any)?.data ?? null };
}

// ── Bookings with pagination ─────────────────────────────
export function useBookings(filters?: {
  status?: string; channel?: string; page?: number; per_page?: number; search?: string;
}) {
  return useApi("/bookings", filters);
}

// ── Availability for calendar ────────────────────────────
export function useAvailability(roomId: number | null, month: string) {
  return useApi(roomId ? `/rooms/${roomId}/availability` : null, { month });
}

// ── Analytics overview ───────────────────────────────────
export function useAnalytics(period = "30d") {
  const overview  = useApi("/analytics/overview");
  const revenue   = useApi("/analytics/revenue",   { period });
  const occupancy = useApi("/analytics/occupancy",  { period });
  return { overview, revenue, occupancy };
}
