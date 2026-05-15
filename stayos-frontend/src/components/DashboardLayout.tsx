"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Building2, BedDouble, CalendarDays,
  ArrowLeftRight, MessageSquare, BarChart3, CreditCard,
  Settings, Bell, Moon, Sun, Menu, X, ChevronRight,
  Zap, Globe, Users, LogOut, QrCode, Sparkles, Bot
} from "lucide-react";
import { useVendor } from "@/lib/hooks/useApi";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    group: "Overview",
    items: [
      { href: "/dashboard",            icon: LayoutDashboard, label: "Dashboard" },
      { href: "/dashboard/analytics",  icon: BarChart3,       label: "Analytics" },
    ],
  },
  {
    group: "Property",
    items: [
      { href: "/dashboard/properties", icon: Building2,       label: "Properties" },
      { href: "/dashboard/rooms",      icon: BedDouble,       label: "Rooms" },
      { href: "/dashboard/calendar",   icon: CalendarDays,    label: "Calendar" },
      { href: "/dashboard/qr-checkin",  icon: QrCode,          label: "QR Check-in" },
    ],
  },
  {
    group: "Reservations",
    items: [
      { href: "/dashboard/bookings",   icon: Globe,           label: "Bookings" },
      { href: "/dashboard/guests",     icon: Users,           label: "Guests" },
      { href: "/dashboard/channels",   icon: ArrowLeftRight,  label: "Channel Manager" },
    ],
  },
  {
    group: "Communication",
    items: [
      { href: "/dashboard/whatsapp",   icon: MessageSquare,   label: "WhatsApp AI" },
      { href: "/dashboard/ai-pricing",  icon: Sparkles,        label: "AI Pricing" },
    ],
  },
  {
    group: "Account",
    items: [
      { href: "/dashboard/billing",    icon: CreditCard,      label: "Billing" },
      { href: "/dashboard/settings",   icon: Settings,        label: "Settings" },
    ],
  },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname   = usePathname();
  const { vendor } = useVendor();
  const { theme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* ── Mobile overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-card",
          "lg:relative lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-2.5"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <Zap className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="font-semibold text-lg tracking-tight">StayOS</span>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md hover:bg-muted transition-colors"
          >
            <ChevronRight
              className={cn("h-4 w-4 text-muted-foreground transition-transform", collapsed && "rotate-180")}
            />
          </button>
          <button onClick={() => setMobileOpen(false)} className="lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Plan badge */}
        {!collapsed && vendor && (
          <div className="mx-3 mt-3 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20">
            <p className="text-xs font-medium text-primary capitalize">{vendor.plan} plan</p>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
          {NAV_ITEMS.map((group) => (
            <div key={group.group}>
              {!collapsed && (
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  {group.group}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map(({ href, icon: Icon, label }) => {
                  const active = pathname === href || pathname.startsWith(href + "/");
                  return (
                    <Link key={href} href={href}>
                      <motion.div
                        whileHover={{ x: collapsed ? 0 : 2 }}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors",
                          "hover:bg-muted",
                          active ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground"
                        )}
                      >
                        <Icon className={cn("h-4 w-4 shrink-0", active && "text-primary")} />
                        {!collapsed && <span>{label}</span>}
                        {!collapsed && active && (
                          <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                        )}
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom: user */}
        {vendor && (
          <div className="border-t border-border p-3">
            <div className={cn("flex items-center gap-2.5", collapsed && "justify-center")}>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                {vendor.business_name?.[0] ?? "V"}
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <p className="truncate text-xs font-medium">{vendor.business_name}</p>
                  <p className="truncate text-[10px] text-muted-foreground">{vendor.email}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.aside>

      {/* ── Main ── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-card/60 backdrop-blur px-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-1 rounded-md hover:bg-muted"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 ml-auto">
            {/* Notifications */}
            <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
              <Bell className="h-4 w-4 text-muted-foreground" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary" />
            </button>

            {/* Theme toggle */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
            >
              {theme === "dark"
                ? <Sun className="h-4 w-4 text-muted-foreground" />
                : <Moon className="h-4 w-4 text-muted-foreground" />
              }
            </button>

            {/* Logout */}
            <button className="p-2 rounded-lg hover:bg-muted transition-colors">
              <LogOut className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mx-auto max-w-7xl p-6"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
