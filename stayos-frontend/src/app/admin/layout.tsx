"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, CreditCard, BarChart3, Settings, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin",          icon: LayoutDashboard, label: "Overview" },
  { href: "/admin/vendors",  icon: Users,           label: "Vendors" },
  { href: "/admin/billing",  icon: CreditCard,      label: "Billing" },
  { href: "/admin/analytics",icon: BarChart3,       label: "Analytics" },
  { href: "/admin/settings", icon: Settings,        label: "Platform settings" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className="w-52 shrink-0 border-r border-border bg-card flex flex-col">
        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-border">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white text-sm font-bold">S</div>
          <div>
            <p className="text-xs font-semibold">StayOS</p>
            <p className="text-[10px] text-red-600 font-medium uppercase tracking-wide">Super Admin</p>
          </div>
        </div>

        <nav className="flex-1 py-3 px-2 space-y-0.5">
          {NAV.map(item => {
            const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition-colors",
                  active ? "bg-red-600/10 text-red-600 font-medium" : "text-muted-foreground hover:bg-muted"
                )}>
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/20 px-2 py-2">
            <Shield className="h-3.5 w-3.5 text-red-600 shrink-0" />
            <span className="text-xs text-red-600 font-medium">Platform admin</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b border-border bg-card flex items-center px-5 justify-between">
          <p className="text-xs text-muted-foreground">StayOS Platform Console</p>
          <Link href="/dashboard" className="text-xs text-primary hover:underline">← Back to vendor dashboard</Link>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
