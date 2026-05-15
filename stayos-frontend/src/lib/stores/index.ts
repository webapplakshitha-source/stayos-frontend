import { create } from "zustand";
import { persist } from "zustand/middleware";

/* ── Auth store ─────────────────────────────────────────── */
interface AuthState {
  token:         string | null;
  refreshToken:  string | null;
  vendorId:      number | null;
  plan:          string;
  setTokens:     (access: string, refresh: string, vendorId?: number, plan?: string) => void;
  clearTokens:   () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token:        null,
      refreshToken: null,
      vendorId:     null,
      plan:         "free",

      setTokens: (access, refresh, vendorId, plan = "free") =>
        set({ token: access, refreshToken: refresh, vendorId: vendorId ?? null, plan }),

      clearTokens: () =>
        set({ token: null, refreshToken: null, vendorId: null, plan: "free" }),
    }),
    {
      name: "stayos-auth",
      partialize: (s) => ({
        token:        s.token,
        refreshToken: s.refreshToken,
        vendorId:     s.vendorId,
        plan:         s.plan,
      }),
    },
  ),
);

/* ── UI store ───────────────────────────────────────────── */
interface UIState {
  sidebarCollapsed: boolean;
  darkMode:         boolean;
  setSidebarCollapsed: (v: boolean) => void;
  toggleDarkMode:      () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      darkMode:         false,
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      toggleDarkMode:      () => set((s) => ({ darkMode: !s.darkMode })),
    }),
    { name: "stayos-ui" },
  ),
);

/* ── Booking cart store (for widget) ────────────────────── */
interface CartItem {
  propertySlug: string;
  roomId:       number;
  roomName:     string;
  checkin:      string;
  checkout:     string;
  adults:       number;
  children:     number;
  price:        number;
  currency:     string;
}

interface CartState {
  item:      CartItem | null;
  setItem:   (item: CartItem) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()((set) => ({
  item:      null,
  setItem:   (item) => set({ item }),
  clearCart: () => set({ item: null }),
}));
