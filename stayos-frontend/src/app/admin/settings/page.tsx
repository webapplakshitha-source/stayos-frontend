"use client";

import { useState } from "react";
import { Check, Eye, EyeOff, Globe, Zap, Bot, Shield, Bell } from "lucide-react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "platform", label: "Platform",     icon: Globe  },
  { id: "ai",       label: "AI & Chatbot", icon: Bot    },
  { id: "pricing",  label: "Pricing",      icon: Zap    },
  { id: "flags",    label: "Feature flags",icon: Shield },
  { id: "alerts",   label: "Alerts",       icon: Bell   },
];

function SecretField({ label, value, onChange, hint = "" }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground block mb-1">{label}</label>
      <div className="relative">
        <input type={show ? "text" : "password"} value={value} onChange={e => onChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 pr-9" />
        <button type="button" onClick={() => setShow(s => !s)} className="absolute right-2.5 top-2.5 text-muted-foreground">
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {hint && <p className="text-[11px] text-muted-foreground mt-0.5">{hint}</p>}
    </div>
  );
}

function TextField({ label, value, onChange, hint = "", type = "text" }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; type?: string;
}) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground block mb-1">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      {hint && <p className="text-[11px] text-muted-foreground mt-0.5">{hint}</p>}
    </div>
  );
}

function SaveButton({ loading, saved }: { loading: boolean; saved: boolean }) {
  return (
    <button disabled={loading}
      className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-50">
      {saved ? <><Check className="h-4 w-4" /> Saved!</> : loading ? "Saving…" : "Save changes"}
    </button>
  );
}

export default function AdminSettingsPage() {
  const [tab, setTab] = useState("platform");

  // Platform settings
  const [platform, setPlatform] = useState({
    site_name:        "StayOS",
    support_email:    "support@stayos.io",
    meta_verify_token:"",
    stripe_wh_secret: "",
    commission_pct:   "2",
    encryption_key:   "",
  });

  // AI settings
  const [ai, setAi] = useState({
    openai_key:     "",
    anthropic_key:  "",
    default_model:  "gpt-4o-mini",
    monthly_budget: "500",
    cost_per_token: "0.00015",
  });

  // Stripe pricing config
  const [pricing, setPricing] = useState({
    starter_price_id:    "",
    pro_price_id:        "",
    enterprise_price_id: "",
    trial_days:          "14",
  });

  // Feature flags
  const [flags, setFlags] = useState({
    wa_chatbot_enabled:   true,
    ai_pricing_enabled:   false,
    realtime_enabled:     false,
    qr_checkin_enabled:   false,
    loyalty_enabled:      false,
    marketplace_enabled:  false,
  });

  const [saved, setSaved] = useState<string | null>(null);
  const { mutate, loading } = useApiMutation("/admin/settings", "PUT");

  const handleSave = async (section: string, data: object) => {
    await mutate({ section, ...data });
    setSaved(section);
    setTimeout(() => setSaved(null), 2500);
  };

  const Toggle = ({ id, label, desc }: { id: keyof typeof flags; label: string; desc: string }) => (
    <div className="flex items-center justify-between p-3 rounded-lg border border-border">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <button onClick={() => setFlags(f => ({ ...f, [id]: !f[id] }))}
        className={cn("relative h-6 w-11 rounded-full transition-colors", flags[id] ? "bg-primary" : "bg-muted")}>
        <div className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
          flags[id] ? "translate-x-5" : "translate-x-0.5")} />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Platform Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Global configuration for the StayOS platform</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar tabs */}
        <div className="w-44 shrink-0 space-y-1">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cn("w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                tab === t.id ? "bg-red-600/10 text-red-600 font-medium" : "text-muted-foreground hover:bg-muted")}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 rounded-xl border border-border bg-card p-6 space-y-5">

          {tab === "platform" && (
            <>
              <h2 className="text-sm font-semibold">Platform configuration</h2>
              <div className="grid grid-cols-2 gap-4">
                <TextField label="Platform name"   value={platform.site_name}     onChange={v => setPlatform(p => ({ ...p, site_name: v }))} />
                <TextField label="Support email"   value={platform.support_email} onChange={v => setPlatform(p => ({ ...p, support_email: v }))} type="email" />
              </div>
              <TextField label="Commission %" value={platform.commission_pct} onChange={v => setPlatform(p => ({ ...p, commission_pct: v }))} type="number"
                hint="Default platform commission on bookings (overridable per vendor)" />
              <SecretField label="Meta verify token" value={platform.meta_verify_token}
                onChange={v => setPlatform(p => ({ ...p, meta_verify_token: v }))}
                hint="Used to verify WhatsApp webhook challenge from Meta" />
              <SecretField label="Stripe webhook secret" value={platform.stripe_wh_secret}
                onChange={v => setPlatform(p => ({ ...p, stripe_wh_secret: v }))}
                hint="Signing secret from Stripe dashboard → Webhooks" />
              <SecretField label="Encryption key (AES-256)" value={platform.encryption_key}
                onChange={v => setPlatform(p => ({ ...p, encryption_key: v }))}
                hint="64-char hex — stored in wp-config.php as STAYOS_ENCRYPTION_KEY" />
              <SaveButton loading={loading} saved={saved === "platform"} />
            </>
          )}

          {tab === "ai" && (
            <>
              <h2 className="text-sm font-semibold">AI provider keys</h2>
              <p className="text-xs text-muted-foreground">Platform-wide fallback keys. Vendors can override with their own.</p>
              <SecretField label="OpenAI API key"     value={ai.openai_key}    onChange={v => setAi(a => ({ ...a, openai_key: v }))} />
              <SecretField label="Anthropic API key"  value={ai.anthropic_key} onChange={v => setAi(a => ({ ...a, anthropic_key: v }))} />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Default model</label>
                  <select value={ai.default_model} onChange={e => setAi(a => ({ ...a, default_model: e.target.value }))}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
                    <option value="gpt-4o-mini">GPT-4o mini (recommended)</option>
                    <option value="gpt-4o">GPT-4o</option>
                    <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5</option>
                    <option value="claude-sonnet-4-6">Claude Sonnet 4.6</option>
                    <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                  </select>
                </div>
                <TextField label="Monthly AI budget ($)" value={ai.monthly_budget}
                  onChange={v => setAi(a => ({ ...a, monthly_budget: v }))} type="number"
                  hint="Alert when spend exceeds this" />
              </div>
              <SaveButton loading={loading} saved={saved === "ai"} />
            </>
          )}

          {tab === "pricing" && (
            <>
              <h2 className="text-sm font-semibold">Stripe price IDs</h2>
              <p className="text-xs text-muted-foreground">Copy from Stripe Dashboard → Products</p>
              <TextField label="Starter plan price ID" value={pricing.starter_price_id}
                onChange={v => setPricing(p => ({ ...p, starter_price_id: v }))} hint="e.g. price_1OxxxSTARTER" />
              <TextField label="Pro plan price ID" value={pricing.pro_price_id}
                onChange={v => setPricing(p => ({ ...p, pro_price_id: v }))} hint="e.g. price_1OxxxPRO" />
              <TextField label="Enterprise plan price ID" value={pricing.enterprise_price_id}
                onChange={v => setPricing(p => ({ ...p, enterprise_price_id: v }))} />
              <TextField label="Trial days" value={pricing.trial_days}
                onChange={v => setPricing(p => ({ ...p, trial_days: v }))} type="number" />
              <SaveButton loading={loading} saved={saved === "pricing"} />
            </>
          )}

          {tab === "flags" && (
            <>
              <h2 className="text-sm font-semibold">Feature flags</h2>
              <p className="text-xs text-muted-foreground">Toggle features platform-wide. Changes take effect immediately.</p>
              <div className="space-y-2">
                <Toggle id="wa_chatbot_enabled"  label="WhatsApp AI chatbot"     desc="Enable AI-powered chatbot for all vendors" />
                <Toggle id="ai_pricing_enabled"  label="AI pricing suggestions"  desc="Dynamic pricing recommendations (beta)" />
                <Toggle id="realtime_enabled"    label="Real-time updates"       desc="WebSocket-based live dashboard updates" />
                <Toggle id="qr_checkin_enabled"  label="QR self check-in"        desc="Generate QR codes for contactless check-in" />
                <Toggle id="loyalty_enabled"     label="Loyalty programme"       desc="Guest points and rewards system" />
                <Toggle id="marketplace_enabled" label="Chatbot marketplace"     desc="Pre-built chatbot template marketplace" />
              </div>
              <SaveButton loading={loading} saved={saved === "flags"} />
            </>
          )}

          {tab === "alerts" && (
            <>
              <h2 className="text-sm font-semibold">Platform alerts</h2>
              <div className="rounded-xl border border-border divide-y divide-border">
                {[
                  { label: "Channel sync failures",    desc: "Alert when >10% of syncs fail in 1 hour",   active: true  },
                  { label: "AI budget threshold",      desc: "Alert at 80% of monthly AI spend budget",    active: true  },
                  { label: "Vendor trial expirations", desc: "Daily digest of trials expiring in 3 days",  active: true  },
                  { label: "New vendor signups",       desc: "Instant notification on every new signup",   active: false },
                  { label: "Payment failures",         desc: "Alert on failed subscription renewals",      active: true  },
                  { label: "Webhook errors",           desc: "Alert when OTA webhooks return 4xx/5xx",     active: false },
                ].map(alert => (
                  <div key={alert.label} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-sm font-medium">{alert.label}</p>
                      <p className="text-xs text-muted-foreground">{alert.desc}</p>
                    </div>
                    <div className={cn("h-2 w-2 rounded-full", alert.active ? "bg-green-500" : "bg-gray-300")} />
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">Alert channels: email to platform admin + Slack webhook (configure in wp-config.php)</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
