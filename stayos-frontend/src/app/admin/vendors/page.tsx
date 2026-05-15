"use client";

import { useState } from "react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { Search, ChevronRight, AlertCircle, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const PLAN_COLORS: Record<string, string> = {
  free:       "bg-gray-100 text-gray-600",
  starter:    "bg-blue-100 text-blue-700",
  pro:        "bg-purple-100 text-purple-700",
  enterprise: "bg-amber-100 text-amber-700",
};

const STATUS_COLORS: Record<string, string> = {
  active:    "bg-green-100 text-green-700",
  suspended: "bg-red-100 text-red-600",
  trial:     "bg-orange-100 text-orange-600",
};

function VendorDrawer({ vendor, onClose, onAction }: {
  vendor: any; onClose: () => void; onAction: () => void;
}) {
  const { mutate: suspend }   = useApiMutation(`/admin/vendors/${vendor.id}/suspend`,  "POST");
  const { mutate: activate }  = useApiMutation(`/admin/vendors/${vendor.id}/activate`, "POST");
  const { mutate: changePlan }= useApiMutation(`/admin/vendors/${vendor.id}/plan`,     "PUT");
  const [newPlan, setNewPlan] = useState(vendor.plan);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm bg-card h-full overflow-y-auto shadow-xl border-l border-border">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-semibold">{vendor.business_name}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl">&times;</button>
        </div>
        <div className="p-5 space-y-5">
          {/* Status badges */}
          <div className="flex gap-2 flex-wrap">
            <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold capitalize", PLAN_COLORS[vendor.plan ?? "free"])}>{vendor.plan}</span>
            <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold capitalize", STATUS_COLORS[vendor.status ?? "active"])}>{vendor.status}</span>
          </div>

          {/* Details */}
          <div className="space-y-2">
            {[
              ["Email",      vendor.email],
              ["Phone",      vendor.phone],
              ["Address",    vendor.address],
              ["Properties", vendor.properties_count ?? 0],
              ["Channels",   vendor.channels_count   ?? 0],
              ["Joined",     vendor.created_at?.slice(0, 10)],
              ["Trial ends", vendor.trial_ends_at?.slice(0, 10)],
              ["Stripe ID",  vendor.stripe_cust_id],
            ].filter(([,v]) => v).map(([k, v]) => (
              <div key={k as string} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{k}</span>
                <span className="font-medium">{v}</span>
              </div>
            ))}
          </div>

          {/* Change plan */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Change plan</p>
            <div className="flex gap-2">
              <select value={newPlan} onChange={e => setNewPlan(e.target.value)}
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
                {["free","starter","pro","enterprise"].map(p => (
                  <option key={p} value={p} className="capitalize">{p}</option>
                ))}
              </select>
              <button onClick={async () => { await changePlan({ plan: newPlan }); onAction(); }}
                className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary/90">
                Apply
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            {vendor.status !== "suspended" ? (
              <button onClick={async () => { if (confirm("Suspend this vendor?")) { await suspend({}); onAction(); onClose(); } }}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-red-200 py-2.5 text-sm text-red-600 hover:bg-red-50">
                <XCircle className="h-4 w-4" /> Suspend
              </button>
            ) : (
              <button onClick={async () => { await activate({}); onAction(); onClose(); }}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-green-200 py-2.5 text-sm text-green-600 hover:bg-green-50">
                <CheckCircle className="h-4 w-4" /> Activate
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminVendorsPage() {
  const [search, setSearch] = useState("");
  const [plan,   setPlan]   = useState("");
  const [page,   setPage]   = useState(1);
  const [active, setActive] = useState<any>(null);

  const { data, refetch } = useApi("/admin/vendors", {
    search: search || undefined, plan: plan || undefined, page, per_page: 25
  });

  const vendors    = (data as any)?.data        ?? [];
  const pagination = (data as any)?.pagination;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Vendors</h1>
          <p className="text-sm text-muted-foreground">{pagination?.total ?? 0} registered vendors</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search name or email…"
            className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-2 text-sm focus:outline-none" />
        </div>
        <select value={plan} onChange={e => { setPlan(e.target.value); setPage(1); }}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
          <option value="">All plans</option>
          {["free","starter","pro","enterprise"].map(p => (
            <option key={p} value={p} className="capitalize">{p}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              {["Vendor","Email","Plan","Status","Properties","Channels","Joined",""].map(h => (
                <th key={h} className="py-2.5 px-3 text-left text-xs font-medium text-muted-foreground first:pl-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {vendors.length === 0 && (
              <tr><td colSpan={8} className="py-10 text-center text-sm text-muted-foreground">No vendors found</td></tr>
            )}
            {vendors.map((v: any) => (
              <tr key={v.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                <td className="py-3 pl-4 pr-3 font-medium">{v.business_name}</td>
                <td className="py-3 px-3 text-muted-foreground text-xs">{v.email}</td>
                <td className="py-3 px-3">
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize", PLAN_COLORS[v.plan ?? "free"])}>
                    {v.plan}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize", STATUS_COLORS[v.status ?? "active"])}>
                    {v.status}
                  </span>
                </td>
                <td className="py-3 px-3 text-center">{v.properties_count ?? 0}</td>
                <td className="py-3 px-3 text-center">{v.channels_count ?? 0}</td>
                <td className="py-3 px-3 text-xs text-muted-foreground">{v.created_at?.slice(0, 10)}</td>
                <td className="py-3 px-3">
                  <button onClick={() => setActive(v)} className="p-1 hover:bg-muted rounded">
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && pagination.last_page > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
            className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-40">← Prev</button>
          <span className="text-sm text-muted-foreground">Page {page} of {pagination.last_page}</span>
          <button onClick={() => setPage(p => Math.min(pagination.last_page, p+1))} disabled={page === pagination.last_page}
            className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-40">Next →</button>
        </div>
      )}

      {active && <VendorDrawer vendor={active} onClose={() => setActive(null)} onAction={refetch} />}
    </div>
  );
}
