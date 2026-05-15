"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp, TrendingDown, BedDouble, CalendarCheck,
  Users, DollarSign, ArrowRight, RefreshCw
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
         Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useApi } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

// ── Metric card ──────────────────────────────────────────
function StatCard({ title, value, change, icon: Icon, color, prefix = "", suffix = "" }: {
  title: string; value: string | number; change?: number;
  icon: React.ElementType; color: string; prefix?: string; suffix?: string;
}) {
  const up = (change ?? 0) >= 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-muted-foreground">{title}</span>
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", color)}>
          <Icon className="h-4 w-4 text-white" />
        </div>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-semibold tracking-tight">
          {prefix}{typeof value === "number" ? value.toLocaleString() : value}{suffix}
        </span>
        {change !== undefined && (
          <span className={cn("flex items-center gap-0.5 text-xs font-medium", up ? "text-green-600" : "text-red-500")}>
            {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(change)}%
          </span>
        )}
      </div>
    </motion.div>
  );
}

// ── Booking row ──────────────────────────────────────────
function BookingRow({ booking }: { booking: any }) {
  const channelColors: Record<string, string> = {
    direct: "bg-blue-100 text-blue-700",
    booking_com: "bg-blue-600 text-white",
    airbnb: "bg-red-100 text-red-700",
    expedia: "bg-yellow-100 text-yellow-700",
    agoda: "bg-red-600 text-white",
    vrbo: "bg-indigo-100 text-indigo-700",
  };
  const statusColors: Record<string, string> = {
    confirmed: "bg-green-100 text-green-700",
    pending: "bg-amber-100 text-amber-700",
    checked_in: "bg-blue-100 text-blue-700",
    cancelled: "bg-red-100 text-red-600",
  };

  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
      <td className="py-3 pl-4 pr-3">
        <div className="font-medium text-sm">{booking.booking_ref}</div>
        <div className="text-xs text-muted-foreground">{booking.property_name}</div>
      </td>
      <td className="py-3 px-3 text-sm">{booking.first_name} {booking.last_name}</td>
      <td className="py-3 px-3 text-sm">{booking.checkin_date} → {booking.checkout_date}</td>
      <td className="py-3 px-3">
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", channelColors[booking.channel] || "bg-gray-100 text-gray-700")}>
          {booking.channel.replace("_", ".")}
        </span>
      </td>
      <td className="py-3 px-3 text-sm font-medium">{booking.currency} {Number(booking.total_amount).toLocaleString()}</td>
      <td className="py-3 px-3 pr-4">
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", statusColors[booking.status] || "bg-gray-100")}>
          {booking.status}
        </span>
      </td>
    </tr>
  );
}

const CHANNEL_COLORS = ["#3b82f6", "#ef4444", "#f59e0b", "#8b5cf6", "#10b981", "#f97316"];

export default function DashboardPage() {
  const { data: overview, loading, refetch } = useApi("/analytics/overview");
  const { data: recent }                     = useApi("/bookings?per_page=8&sort=created_at");
  const { data: revenue }                    = useApi("/analytics/revenue?period=30d");

  const stats = overview?.stats ?? {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Welcome back — here's what's happening today</p>
        </div>
        <button
          onClick={refetch}
          className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted transition-colors"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="Revenue (30d)"    value={stats.revenue_30d ?? 0}     change={stats.revenue_change}    icon={DollarSign}   color="bg-green-500"  prefix="$" />
        <StatCard title="Bookings (30d)"   value={stats.bookings_30d ?? 0}    change={stats.bookings_change}   icon={CalendarCheck} color="bg-blue-500"  />
        <StatCard title="Occupancy rate"   value={stats.occupancy_pct ?? 0}   change={stats.occupancy_change}  icon={BedDouble}    color="bg-purple-500" suffix="%" />
        <StatCard title="Total guests"     value={stats.total_guests ?? 0}    change={stats.guests_change}     icon={Users}        color="bg-orange-500" />
      </div>

      {/* Revenue chart + Channel split */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Revenue line chart */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium">Revenue — last 30 days</h2>
            <span className="text-xs text-muted-foreground">USD</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={revenue?.daily ?? []} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-tertiary)" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: "var(--color-background-primary)",
                  border: "0.5px solid var(--color-border-secondary)",
                  borderRadius: 8, fontSize: 12,
                }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="bookings" stroke="#10b981" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Channel breakdown */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium mb-4">Bookings by channel</h2>
          {overview?.channels && (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={overview.channels} dataKey="count" cx="50%" cy="50%" outerRadius={60} innerRadius={35}>
                    {overview.channels.map((_: any, i: number) => (
                      <Cell key={i} fill={CHANNEL_COLORS[i % CHANNEL_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => [v, "bookings"]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-3 space-y-1.5">
                {overview.channels.map((ch: any, i: number) => (
                  <div key={ch.channel} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ background: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }} />
                      <span className="text-muted-foreground capitalize">{ch.channel.replace("_", ".")}</span>
                    </div>
                    <span className="font-medium">{ch.pct}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Occupancy bar chart */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium">Occupancy — next 14 days</h2>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={overview?.occupancy_14d ?? []} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-tertiary)" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
            <Tooltip formatter={(v: any) => [`${v}%`, "occupancy"]} />
            <Bar dataKey="pct" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent bookings table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h2 className="text-sm font-medium">Recent bookings</h2>
          <a href="/dashboard/bookings" className="flex items-center gap-1 text-xs text-primary hover:underline">
            View all <ArrowRight className="h-3 w-3" />
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="py-2.5 pl-4 pr-3 text-left text-xs font-medium text-muted-foreground">Booking</th>
                <th className="py-2.5 px-3 text-left text-xs font-medium text-muted-foreground">Guest</th>
                <th className="py-2.5 px-3 text-left text-xs font-medium text-muted-foreground">Dates</th>
                <th className="py-2.5 px-3 text-left text-xs font-medium text-muted-foreground">Channel</th>
                <th className="py-2.5 px-3 text-left text-xs font-medium text-muted-foreground">Amount</th>
                <th className="py-2.5 px-3 pr-4 text-left text-xs font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {(recent?.data ?? []).map((b: any) => (
                <BookingRow key={b.id} booking={b} />
              ))}
              {!recent?.data?.length && (
                <tr><td colSpan={6} className="py-8 text-center text-sm text-muted-foreground">No bookings yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
