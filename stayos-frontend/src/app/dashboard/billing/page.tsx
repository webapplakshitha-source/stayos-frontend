"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Building2, Globe, CreditCard, AlertCircle } from "lucide-react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "free", name: "Free", price: 0, desc: "Try StayOS at no cost",
    features: ["1 property","Direct bookings only","Email notifications","5% commission"],
    limits: { properties: 1, channels: 0 },
  },
  {
    id: "starter", name: "Starter", price: 49, desc: "Small hotels & guesthouses",
    features: ["3 properties","3 OTA channels","WhatsApp chatbot (basic)","AI responses","2% commission"],
    limits: { properties: 3, channels: 3 },
  },
  {
    id: "pro", name: "Pro", price: 149, desc: "Professional property managers", popular: true,
    features: ["15 properties","All 6 OTA channels","Full WhatsApp AI chatbot","Bring-your-own AI key",
               "Advanced pricing rules","Analytics & reports","1% commission"],
    limits: { properties: 15, channels: 6 },
  },
  {
    id: "enterprise", name: "Enterprise", price: null, desc: "Hotel groups & white-label",
    features: ["Unlimited properties","All channels + custom OTAs","White-label branding",
               "Dedicated AI infra","SLA guarantee","Custom integrations","0% commission"],
    limits: { properties: 9999, channels: 9999 },
  },
];

export default function BillingPage() {
  const { data }    = useApi("/billing/subscription");
  const sub         = (data as any)?.data;
  const currentPlan = sub?.plan ?? "free";
  const trialEnd    = sub?.trial_ends_at;
  const daysLeft    = trialEnd ? Math.max(0, Math.ceil((new Date(trialEnd).getTime() - Date.now()) / 86400000)) : null;

  const [selected, setSelected] = useState<string | null>(null);
  const { mutate: subscribe, loading: subscribing } = useApiMutation("/billing/subscribe", "POST");
  const { mutate: cancel,    loading: cancelling }  = useApiMutation("/billing/cancel",    "POST");

  const handleSelect = (planId: string) => {
    if (planId === "enterprise") { window.open("mailto:sales@stayos.io?subject=Enterprise+Plan","_blank"); return; }
    if (planId !== currentPlan) setSelected(planId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Billing & Plans</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your subscription and usage limits</p>
      </div>

      {/* Trial banner */}
      {daysLeft !== null && daysLeft > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-700"><strong>Free trial active</strong> — {daysLeft} days remaining on your Pro trial.</p>
        </div>
      )}

      {/* Current usage meters */}
      {sub && (
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">Current usage</h2>
            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
              currentPlan==="pro"?"bg-purple-100 text-purple-700":
              currentPlan==="starter"?"bg-blue-100 text-blue-700":
              currentPlan==="enterprise"?"bg-amber-100 text-amber-700":"bg-gray-100 text-gray-600")}>
              {currentPlan} plan
            </span>
          </div>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              { label:"Properties", used: sub.properties_used??0, limit: sub.properties_limit??1, icon: Building2 },
              { label:"Channels",   used: sub.channels_connected??0, limit: sub.channels_limit??0, icon: Globe },
            ].map(item => {
              const pct = item.limit > 0 ? Math.min(100, Math.round((item.used/item.limit)*100)) : 0;
              return (
                <div key={item.label} className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                  </div>
                  <p className="text-lg font-semibold">{item.used} <span className="text-sm font-normal text-muted-foreground">/ {item.limit===9999?"∞":item.limit}</span></p>
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all", pct>=90?"bg-red-500":pct>=70?"bg-amber-500":"bg-primary")} style={{width:`${pct}%`}} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Plans grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLANS.map(plan => {
          const isCurrent = plan.id === currentPlan;
          return (
            <motion.div key={plan.id} whileHover={{y:-2}}
              className={cn("relative rounded-2xl border p-5 flex flex-col",
                (plan as any).popular ? "border-primary shadow-lg shadow-primary/10" : "border-border",
                isCurrent && "bg-primary/5")}>
              {(plan as any).popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-xs font-semibold text-white">
                  Most popular
                </div>
              )}
              <h3 className="font-semibold mb-0.5">{plan.name}</h3>
              <p className="text-xs text-muted-foreground mb-4">{plan.desc}</p>
              <div className="mb-4">
                {plan.price !== null
                  ? <span className="text-2xl font-bold">${plan.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></span>
                  : <span className="text-2xl font-bold">Custom</span>}
              </div>
              <ul className="space-y-1.5 mb-5 flex-1">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-xs">
                    <Check className="h-3 w-3 text-green-500 mt-0.5 shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <button onClick={() => handleSelect(plan.id)} disabled={isCurrent}
                className={cn("w-full rounded-xl py-2 text-sm font-semibold transition-colors",
                  isCurrent ? "bg-muted text-muted-foreground cursor-default" :
                  (plan as any).popular ? "bg-primary text-white hover:bg-primary/90" : "border border-border hover:bg-muted")}>
                {isCurrent ? "✓ Current plan" : plan.id === "enterprise" ? "Contact sales" : `Upgrade to ${plan.name}`}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Upgrade confirm strip */}
      {selected && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-sm font-medium">Upgrade to <strong className="capitalize">{selected}</strong></p>
            <p className="text-xs text-muted-foreground mt-0.5">You'll be charged via Stripe. Cancel anytime.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSelected(null)} className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted">Cancel</button>
            <button onClick={async () => { await subscribe({ plan: selected }); setSelected(null); }} disabled={subscribing}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50">
              <CreditCard className="h-4 w-4" /> {subscribing ? "Processing…" : "Confirm upgrade"}
            </button>
          </div>
        </div>
      )}

      {/* Cancel subscription */}
      {currentPlan !== "free" && (
        <div className="rounded-xl border border-border p-4 flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-sm font-medium">Cancel subscription</p>
            <p className="text-xs text-muted-foreground">Access continues until end of billing period.</p>
          </div>
          <button onClick={async () => { if (confirm("Cancel your subscription?")) await cancel({}); }} disabled={cancelling}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50">
            {cancelling ? "Cancelling…" : "Cancel plan"}
          </button>
        </div>
      )}
    </div>
  );
}
