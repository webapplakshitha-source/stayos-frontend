"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks/useApi";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { cn } from "@/lib/utils";

const COLORS = ["#3b82f6","#8b5cf6","#ef4444","#f59e0b","#10b981","#f97316"];

const PERIODS = [
  { label: "7 days",  value: "7d" },
  { label: "30 days", value: "30d" },
  { label: "90 days", value: "90d" },
  { label: "1 year",  value: "365d" },
];

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState("30d");
  const { data: overview }  = useApi("/admin/overview");
  const stats = (overview as any)?.data ?? {};

  // Platform-wide booking trend derived from overview stats
  const channelData = (stats.channels_by_type ?? []).map((c: any) => ({
    name:  c.channel.replace("_", "."),
    value: c.count,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Platform Analytics</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Cross-vendor aggregate metrics</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-border p-0.5 bg-muted">
          {PERIODS.map(p => (
            <button key={p.value} onClick={() => setPeriod(p.value)}
              className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                period === p.value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Platform KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total bookings",    value: stats.total_bookings    ?? "—" },
          { label: "Bookings (30d)",    value: stats.bookings_30d      ?? "—" },
          { label: "Active properties", value: stats.active_properties ?? "—" },
          { label: "New vendors (30d)", value: stats.new_vendors_30d   ?? "—" },
        ].map(k => (
          <div key={k.label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-xs text-muted-foreground mb-2">{k.label}</p>
            <p className="text-2xl font-bold">{k.value}</p>
          </div>
        ))}
      </div>

      {/* Channel distribution */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium mb-4">Active channel connections</h2>
          {channelData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={channelData} dataKey="value" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                    {channelData.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => [v, "connections"]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-3 space-y-1.5">
                {channelData.map((ch: any, i: number) => (
                  <div key={ch.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-muted-foreground capitalize">{ch.name}</span>
                    </div>
                    <span className="font-medium">{ch.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">
              No channel connections yet
            </div>
          )}
        </div>

        {/* Vendor growth */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium mb-4">Vendor plan distribution</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={[
                { plan: "Free",       count: stats.plan_free       ?? 0 },
                { plan: "Starter",    count: stats.plan_starter    ?? 0 },
                { plan: "Pro",        count: stats.plan_pro        ?? 0 },
                { plan: "Enterprise", count: stats.plan_enterprise ?? 0 },
              ]}
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="plan" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={40}
                fill="#8b5cf6" label={{ position: "top", fontSize: 11, fill: "#888" }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent signups table */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-medium mb-4">Recent activity</h2>
        <div className="space-y-2">
          {(stats.recent_vendors ?? []).slice(0, 5).map((v: any) => (
            <div key={v.id} className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2.5">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {v.business_name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium">{v.business_name}</p>
                  <p className="text-xs text-muted-foreground">{v.email}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                  v.plan === "pro" ? "bg-purple-100 text-purple-700" :
                  v.plan === "starter" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600")}>
                  {v.plan}
                </span>
                <p className="text-[10px] text-muted-foreground mt-0.5">{v.created_at?.slice(0, 10)}</p>
              </div>
            </div>
          ))}
          {!(stats.recent_vendors?.length) && (
            <p className="text-sm text-muted-foreground text-center py-6">No vendor activity yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
