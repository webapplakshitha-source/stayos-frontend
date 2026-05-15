"use client";

import { useApi } from "@/lib/hooks/useApi";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { DollarSign, TrendingUp, Users, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

const PLAN_COLORS: Record<string, string> = {
  enterprise: "#f59e0b",
  pro:        "#8b5cf6",
  starter:    "#3b82f6",
  free:       "#9ca3af",
};

export default function AdminBillingPage() {
  const { data: overviewData } = useApi("/admin/overview");
  const { data: billingData }  = useApi("/admin/billing");

  const stats   = (overviewData as any)?.data ?? {};
  const monthly = (billingData  as any)?.data ?? [];

  const currentMRR   = Number(stats.mrr             ?? 0);
  const totalVendors = Number(stats.total_vendors    ?? 0);
  const paidVendors  = Number((stats.plan_starter ?? 0)) + Number((stats.plan_pro ?? 0)) + Number((stats.plan_enterprise ?? 0));
  const arpu         = paidVendors ? Math.round(currentMRR / paidVendors) : 0;

  const kpis = [
    { label: "MRR",          value: `$${currentMRR.toLocaleString()}`,  sub: "Monthly recurring revenue",  icon: DollarSign, color: "bg-green-500" },
    { label: "ARR",          value: `$${(currentMRR * 12).toLocaleString()}`, sub: "Annualised",           icon: TrendingUp, color: "bg-blue-500"  },
    { label: "Paid vendors", value: paidVendors,                         sub: `of ${totalVendors} total`,   icon: Users,      color: "bg-purple-500"},
    { label: "ARPU",         value: `$${arpu}`,                          sub: "Avg revenue per paid user",  icon: CreditCard, color: "bg-amber-500" },
  ];

  const planRevenue = [
    { name: "Enterprise", rev: Number(stats.plan_enterprise ?? 0) * 499,  color: PLAN_COLORS.enterprise },
    { name: "Pro",        rev: Number(stats.plan_pro        ?? 0) * 149,  color: PLAN_COLORS.pro        },
    { name: "Starter",    rev: Number(stats.plan_starter    ?? 0) * 49,   color: PLAN_COLORS.starter    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Billing Overview</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Subscription revenue and plan distribution</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(k => (
          <div key={k.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-muted-foreground">{k.label}</span>
              <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", k.color)}>
                <k.icon className="h-4 w-4 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold">{k.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Revenue by plan + MRR growth */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium mb-4">Revenue by plan</h2>
          <div className="space-y-3">
            {planRevenue.map(p => {
              const pct = currentMRR > 0 ? Math.round((p.rev / currentMRR) * 100) : 0;
              return (
                <div key={p.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium">{p.name}</span>
                    <span className="text-muted-foreground">${p.rev.toLocaleString()} ({pct}%)</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: p.color }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-border">
            <h3 className="text-xs font-medium text-muted-foreground mb-3">Plan counts</h3>
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { name: "Free",       count: stats.plan_free       ?? 0, color: "text-gray-500"    },
                { name: "Starter",    count: stats.plan_starter    ?? 0, color: "text-blue-600"    },
                { name: "Pro",        count: stats.plan_pro        ?? 0, color: "text-purple-600"  },
                { name: "Enterprise", count: stats.plan_enterprise ?? 0, color: "text-amber-600"   },
              ].map(p => (
                <div key={p.name} className="rounded-lg bg-muted/50 p-2">
                  <p className={cn("text-lg font-bold", p.color)}>{p.count}</p>
                  <p className="text-[10px] text-muted-foreground">{p.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Monthly signups + MRR trend */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-medium mb-4">Monthly growth (12 months)</h2>
          {monthly.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthly} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-tertiary,#f0f0f0)" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} tickLine={false} axisLine={false}
                  tickFormatter={(v: string) => v.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }}
                  formatter={(v: any, name: string) => [name === "potential_mrr" ? `$${v}` : v, name === "new_vendors" ? "New vendors" : "Potential MRR"]} />
                <Bar dataKey="new_vendors"   fill="#8b5cf6" radius={[4, 4, 0, 0]} maxBarSize={24} name="new_vendors" />
                <Bar dataKey="potential_mrr" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={24} name="potential_mrr" />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-sm text-muted-foreground">
              No billing history yet
            </div>
          )}
        </div>
      </div>

      {/* Churn risk */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-medium mb-3">Trial expirations (next 7 days)</h2>
        <TrialExpirationTable />
      </div>
    </div>
  );
}

function TrialExpirationTable() {
  const { data } = useApi("/admin/vendors", {
    plan: "pro", page: 1, per_page: 10
  });
  const vendors = ((data as any)?.data ?? []).filter((v: any) => {
    if (!v.trial_ends_at) return false;
    const daysLeft = Math.ceil((new Date(v.trial_ends_at).getTime() - Date.now()) / 86400000);
    return daysLeft >= 0 && daysLeft <= 7;
  });

  if (vendors.length === 0) {
    return <p className="text-sm text-muted-foreground">No trials expiring in the next 7 days.</p>;
  }

  return (
    <div className="space-y-2">
      {vendors.map((v: any) => {
        const daysLeft = Math.ceil((new Date(v.trial_ends_at).getTime() - Date.now()) / 86400000);
        return (
          <div key={v.id} className="flex items-center justify-between rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-100 px-3 py-2">
            <div>
              <p className="text-sm font-medium">{v.business_name}</p>
              <p className="text-xs text-muted-foreground">{v.email}</p>
            </div>
            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold",
              daysLeft <= 2 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700")}>
              {daysLeft}d left
            </span>
          </div>
        );
      })}
    </div>
  );
}
