"use client";

import { useState } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingUp, Calendar, BedDouble, DollarSign } from "lucide-react";
import { useAnalytics } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

const PERIODS = [
  { label: "7 days",  value: "7d" },
  { label: "30 days", value: "30d" },
  { label: "90 days", value: "90d" },
  { label: "1 year",  value: "365d" },
];

const COLORS = ["#3b82f6","#ef4444","#f59e0b","#8b5cf6","#10b981","#f97316"];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("30d");
  const { overview, revenue, occupancy } = useAnalytics(period);

  const ovData  = (overview.data  as any);
  const revData = (revenue.data   as any);
  const occData = (occupancy.data as any);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Revenue, occupancy and booking insights</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-border p-0.5 bg-muted">
          {PERIODS.map(p => (
            <button key={p.value} onClick={() => setPeriod(p.value)}
              className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                period===p.value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Revenue",      value: `$${Number(ovData?.stats?.revenue_30d??0).toLocaleString()}`,   icon: DollarSign,  color: "bg-green-500"  },
          { label: "Bookings",     value: ovData?.stats?.bookings_30d ?? 0,                               icon: Calendar,    color: "bg-blue-500"   },
          { label: "Occupancy",    value: `${ovData?.stats?.occupancy_pct ?? 0}%`,                        icon: BedDouble,   color: "bg-purple-500" },
          { label: "Avg/booking",  value: ovData?.stats?.bookings_30d ? `$${Math.round((ovData?.stats?.revenue_30d??0)/(ovData?.stats?.bookings_30d||1))}` : "$0",
                                                                                                           icon: TrendingUp,  color: "bg-orange-500" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-muted-foreground">{s.label}</span>
              <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", s.color)}>
                <s.icon className="h-4 w-4 text-white" />
              </div>
            </div>
            <p className="text-2xl font-semibold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Revenue line chart */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-medium mb-4">Revenue over time</h2>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={revData?.daily ?? []} margin={{top:4,right:4,left:-20,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-tertiary)" />
            <XAxis dataKey="date" tick={{fontSize:11}} tickLine={false} axisLine={false} interval={Math.floor((revData?.daily?.length??1)/6)} />
            <YAxis tick={{fontSize:11}} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:8,fontSize:12}} />
            <Line type="monotone" dataKey="revenue"  stroke="#3b82f6" strokeWidth={2} dot={false} name="Revenue ($)" />
            <Line type="monotone" dataKey="bookings" stroke="#10b981" strokeWidth={1.5} dot={false} strokeDasharray="4 4" name="Bookings" />
            <Legend iconType="line" wrapperStyle={{fontSize:11}} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Occupancy + Channel split */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Monthly occupancy */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium mb-4">Monthly occupancy %</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={occData?.monthly ?? []} margin={{top:0,right:0,left:-20,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-tertiary)" />
              <XAxis dataKey="label" tick={{fontSize:10}} tickLine={false} axisLine={false} />
              <YAxis tick={{fontSize:10}} tickLine={false} axisLine={false} domain={[0,100]} unit="%" />
              <Tooltip formatter={(v:any)=>[`${v}%`,"Occupancy"]} />
              <Bar dataKey="occ_pct" fill="#8b5cf6" radius={[4,4,0,0]} maxBarSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Channel revenue pie */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium mb-4">Bookings by channel</h2>
          {ovData?.channels?.length ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={ovData.channels} dataKey="count" cx="50%" cy="50%" outerRadius={65} innerRadius={40}>
                    {ovData.channels.map((_:any,i:number) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v:any)=>[v,"bookings"]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 space-y-1.5">
                {ovData.channels.map((ch:any, i:number) => (
                  <div key={ch.channel} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{background:COLORS[i%COLORS.length]}} />
                      <span className="text-muted-foreground capitalize">{ch.channel.replace("_",".")}</span>
                    </div>
                    <span className="font-medium">{ch.count} ({ch.pct}%)</span>
                  </div>
                ))}
              </div>
            </>
          ) : <div className="h-32 flex items-center justify-center text-sm text-muted-foreground">No data yet</div>}
        </div>
      </div>

      {/* Summary stats */}
      {revData && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium mb-4">Period summary</h2>
          <div className="grid grid-cols-3 gap-6 text-sm">
            <div><p className="text-muted-foreground text-xs">Total revenue</p><p className="font-semibold text-lg">${Number(revData.total??0).toLocaleString()}</p></div>
            <div><p className="text-muted-foreground text-xs">Avg daily revenue</p><p className="font-semibold text-lg">${Number(revData.avg_per_day??0).toLocaleString()}</p></div>
            <div><p className="text-muted-foreground text-xs">Period</p><p className="font-semibold text-lg">{revData.period_days} days</p></div>
          </div>
        </div>
      )}
    </div>
  );
}
