"use client";

import { useApi } from "@/lib/hooks/useApi";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Users, Building2, CreditCard, DollarSign, TrendingUp, Zap, MessageSquare, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

const API = process.env.NEXT_PUBLIC_API_URL ?? "";

function StatCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-muted-foreground">{label}</span>
        <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", color)}>
          <Icon className="h-4 w-4 text-white" />
        </div>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}

export default function AdminPage() {
  const { data } = useApi(`${API}/wp-json/stayos/v1/admin/overview` as any);
  const stats    = (data as any)?.data ?? {};

  const kpis = [
    { label: "Total vendors",    value: stats.total_vendors    ?? "—", sub: `+${stats.new_vendors_30d ?? 0} this month`, icon: Users,       color: "bg-blue-500"   },
    { label: "Active properties",value: stats.total_properties ?? "—", sub: `${stats.active_properties ?? 0} active`,    icon: Building2,   color: "bg-green-500"  },
    { label: "Total bookings",   value: stats.total_bookings   ?? "—", sub: `${stats.bookings_30d ?? 0} last 30d`,       icon: CreditCard,  color: "bg-purple-500" },
    { label: "Platform revenue", value: `$${Number(stats.platform_revenue_30d ?? 0).toLocaleString()}`, sub: "Last 30 days (commissions)", icon: DollarSign, color: "bg-amber-500" },
    { label: "MRR",              value: `$${Number(stats.mrr ?? 0).toLocaleString()}`,                  sub: "Monthly recurring",          icon: TrendingUp, color: "bg-red-500"    },
    { label: "AI messages/day",  value: stats.ai_msgs_per_day  ?? "—", sub: "WhatsApp chatbot avg",     icon: MessageSquare, color: "bg-teal-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Platform Overview</h1>
        <p className="text-sm text-muted-foreground mt-0.5">StayOS SaaS — real-time platform metrics</p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {kpis.map(k => <StatCard key={k.label} {...k} />)}
      </div>

      {/* Plan distribution */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium mb-4">Vendors by plan</h2>
          <div className="space-y-3">
            {[
              { plan: "enterprise", color: "bg-amber-500", count: stats.plan_enterprise ?? 0 },
              { plan: "pro",        color: "bg-purple-500",count: stats.plan_pro        ?? 0 },
              { plan: "starter",    color: "bg-blue-500",  count: stats.plan_starter    ?? 0 },
              { plan: "free",       color: "bg-gray-400",  count: stats.plan_free       ?? 0 },
            ].map(({ plan, color, count }) => {
              const total = (stats.total_vendors ?? 1);
              const pct   = Math.round((count / total) * 100);
              return (
                <div key={plan}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="capitalize font-medium">{plan}</span>
                    <span className="text-muted-foreground">{count} vendors ({pct}%)</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className={cn("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium mb-4">Top channel connections</h2>
          <div className="space-y-2">
            {(stats.channels_by_type ?? []).map((ch: any) => (
              <div key={ch.channel} className="flex items-center justify-between text-sm">
                <span className="capitalize text-muted-foreground">{ch.channel.replace("_", ".")}</span>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.min(120, ch.count * 4)}px` }} />
                  <span className="font-medium w-8 text-right">{ch.count}</span>
                </div>
              </div>
            ))}
            {!(stats.channels_by_type?.length) && (
              <p className="text-xs text-muted-foreground">No data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent signups */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-medium mb-4">Recent vendor signups</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                {["Business", "Email", "Plan", "Properties", "Joined"].map(h => (
                  <th key={h} className="text-left pb-2 pr-4 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(stats.recent_vendors ?? []).map((v: any) => (
                <tr key={v.id} className="border-b border-border/50 last:border-0">
                  <td className="py-2.5 pr-4 font-medium">{v.business_name}</td>
                  <td className="py-2.5 pr-4 text-muted-foreground">{v.email}</td>
                  <td className="py-2.5 pr-4">
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                      v.plan === "pro" ? "bg-purple-100 text-purple-700" :
                      v.plan === "starter" ? "bg-blue-100 text-blue-700" :
                      "bg-gray-100 text-gray-600")}>
                      {v.plan}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-center">{v.properties_count ?? 0}</td>
                  <td className="py-2.5 text-muted-foreground text-xs">{v.created_at?.slice(0, 10)}</td>
                </tr>
              ))}
              {!(stats.recent_vendors?.length) && (
                <tr><td colSpan={5} className="py-6 text-center text-xs text-muted-foreground">No vendors yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
