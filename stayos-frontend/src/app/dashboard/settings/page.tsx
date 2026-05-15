"use client";

import { useState, useEffect } from "react";
import { Settings, Bot, MessageSquare, User, Bell, Shield, Check, Eye, EyeOff } from "lucide-react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "profile",   label: "Profile",   icon: User },
  { id: "whatsapp",  label: "WhatsApp",  icon: MessageSquare },
  { id: "ai",        label: "AI Config", icon: Bot },
  { id: "security",  label: "Security",  icon: Shield },
];

function Field({ label, type = "text", value, onChange, placeholder = "", hint = "" }: {
  label: string; type?: string; value: string; onChange: (v: string) => void;
  placeholder?: string; hint?: string;
}) {
  const [show, setShow] = useState(false);
  const inputType = type === "password" ? (show ? "text" : "password") : type;
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground block mb-1">{label}</label>
      <div className="relative">
        <input type={inputType} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 pr-9" />
        {type === "password" && (
          <button type="button" onClick={() => setShow(s=>!s)} className="absolute right-2.5 top-2 text-muted-foreground">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {hint && <p className="text-[11px] text-muted-foreground mt-0.5">{hint}</p>}
    </div>
  );
}

function SaveBtn({ loading, saved }: { loading: boolean; saved: boolean }) {
  return (
    <button type="button" disabled={loading}
      className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-60">
      {saved ? <><Check className="h-4 w-4" /> Saved</> : loading ? "Saving…" : "Save changes"}
    </button>
  );
}

export default function SettingsPage() {
  const [tab, setTab] = useState("profile");
  const { data }      = useApi("/settings");
  const settings      = (data as any)?.data;

  // Profile form
  const [profile, setProfile] = useState({ business_name:"", email:"", phone:"", address:"", currency:"USD", timezone:"UTC", reply_email:"" });
  useEffect(() => { if (settings) setProfile({ business_name: settings.business_name??"", email: settings.email??"", phone: settings.phone??"", address: settings.address??"", currency: settings.currency??"USD", timezone: settings.timezone??"UTC", reply_email: settings.reply_email??"" }); }, [settings]);
  const { mutate: saveProfile, loading: savingProfile } = useApiMutation("/settings", "PUT");
  const [profileSaved, setProfileSaved] = useState(false);

  // WhatsApp form
  const [wa, setWa] = useState({ wa_phone_id:"", wa_access_token:"", wa_bot_enabled: true });
  const { mutate: saveWa, loading: savingWa } = useApiMutation("/settings/whatsapp","PUT");
  const [waSaved, setWaSaved] = useState(false);

  // AI form
  const [ai, setAi] = useState({ ai_provider:"openai", ai_model:"gpt-4o", ai_api_key:"" });
  const { mutate: saveAi, loading: savingAi } = useApiMutation("/settings/ai","PUT");
  const [aiSaved, setAiSaved] = useState(false);

  const handleSaveProfile = async () => {
    await saveProfile(profile);
    setProfileSaved(true);
    setTimeout(()=>setProfileSaved(false),2500);
  };
  const handleSaveWa = async () => {
    await saveWa(wa);
    setWaSaved(true);
    setTimeout(()=>setWaSaved(false),2500);
  };
  const handleSaveAi = async () => {
    await saveAi(ai);
    setAiSaved(true);
    setTimeout(()=>setAiSaved(false),2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Configure your account and integrations</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar tabs */}
        <div className="w-44 shrink-0 space-y-1">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cn("w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                tab===t.id ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted")}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* Content panel */}
        <div className="flex-1 rounded-xl border border-border bg-card p-6">

          {tab === "profile" && (
            <div className="space-y-5">
              <h2 className="text-sm font-semibold">Business profile</h2>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Business name" value={profile.business_name} onChange={v=>setProfile(p=>({...p,business_name:v}))} />
                <Field label="Email" type="email" value={profile.email} onChange={v=>setProfile(p=>({...p,email:v}))} />
                <Field label="Phone" value={profile.phone} onChange={v=>setProfile(p=>({...p,phone:v}))} />
                <Field label="Reply-to email" type="email" value={profile.reply_email} onChange={v=>setProfile(p=>({...p,reply_email:v}))} hint="Used in booking confirmation emails" />
              </div>
              <Field label="Address" value={profile.address} onChange={v=>setProfile(p=>({...p,address:v}))} />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Currency</label>
                  <select value={profile.currency} onChange={e=>setProfile(p=>({...p,currency:e.target.value}))}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
                    {["USD","EUR","GBP","LKR","AUD","SGD","AED","INR","JPY","THB"].map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Timezone</label>
                  <select value={profile.timezone} onChange={e=>setProfile(p=>({...p,timezone:e.target.value}))}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
                    {["UTC","Asia/Colombo","Asia/Singapore","Asia/Dubai","Europe/London","America/New_York","America/Los_Angeles","Australia/Sydney"].map(tz=><option key={tz}>{tz}</option>)}
                  </select>
                </div>
              </div>
              <SaveBtn loading={savingProfile} saved={profileSaved} />
            </div>
          )}

          {tab === "whatsapp" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-sm font-semibold">WhatsApp Business API</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Connect your Meta WhatsApp Business account to enable the AI chatbot</p>
              </div>

              <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-xs text-blue-700 space-y-1">
                <p className="font-medium">How to connect:</p>
                <ol className="list-decimal ml-4 space-y-0.5">
                  <li>Go to <a href="https://developers.facebook.com" target="_blank" className="underline">Meta for Developers</a> and create a WhatsApp Business App</li>
                  <li>Add the WhatsApp product and create a permanent system access token</li>
                  <li>Set the webhook URL to: <code className="bg-blue-100 px-1 rounded">https://api.stayos.io/wp-json/stayos/v1/webhooks/whatsapp</code></li>
                  <li>Paste your Phone Number ID and access token below</li>
                </ol>
              </div>

              <Field label="Phone Number ID" value={wa.wa_phone_id} onChange={v=>setWa(w=>({...w,wa_phone_id:v}))} placeholder="e.g. 123456789012345" />
              <Field label="Access Token" type="password" value={wa.wa_access_token} onChange={v=>setWa(w=>({...w,wa_access_token:v}))} hint="Permanent system user token — stored encrypted" />

              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium">AI chatbot enabled</p>
                  <p className="text-xs text-muted-foreground">Automatically reply to guest messages with AI</p>
                </div>
                <button onClick={()=>setWa(w=>({...w,wa_bot_enabled:!w.wa_bot_enabled}))}
                  className={cn("relative h-6 w-11 rounded-full transition-colors",wa.wa_bot_enabled?"bg-primary":"bg-muted")}>
                  <div className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",wa.wa_bot_enabled?"translate-x-5":"translate-x-0.5")} />
                </button>
              </div>

              <SaveBtn loading={savingWa} saved={waSaved} />
            </div>
          )}

          {tab === "ai" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-sm font-semibold">AI Configuration</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Configure which AI provider powers your chatbot and automations</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Provider</label>
                  <select value={ai.ai_provider} onChange={e=>setAi(a=>({...a,ai_provider:e.target.value}))}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic (Claude)</option>
                    <option value="google">Google (Gemini)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Model</label>
                  <select value={ai.ai_model} onChange={e=>setAi(a=>({...a,ai_model:e.target.value}))}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
                    {ai.ai_provider==="openai"    && <><option value="gpt-4o">GPT-4o</option><option value="gpt-4o-mini">GPT-4o mini (cheaper)</option></>}
                    {ai.ai_provider==="anthropic" && <><option value="claude-sonnet-4-6">Claude Sonnet 4.6</option><option value="claude-haiku-4-5-20251001">Claude Haiku 4.5 (cheaper)</option></>}
                    {ai.ai_provider==="google"    && <><option value="gemini-1.5-pro">Gemini 1.5 Pro</option><option value="gemini-1.5-flash">Gemini Flash (cheaper)</option></>}
                  </select>
                </div>
              </div>

              <Field label="API Key (optional — leave blank to use platform key)" type="password" value={ai.ai_api_key}
                onChange={v=>setAi(a=>({...a,ai_api_key:v}))} hint="Your own key reduces costs. Stored encrypted." />

              <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                <p className="font-medium text-foreground mb-1">💡 Cost tip</p>
                <p>GPT-4o mini and Claude Haiku are ~10× cheaper than their full models with very similar quality for simple guest queries. Use them for WhatsApp and switch to the full model only for complex tasks.</p>
              </div>

              <SaveBtn loading={savingAi} saved={aiSaved} />
            </div>
          )}

          {tab === "security" && (
            <div className="space-y-5">
              <h2 className="text-sm font-semibold">Security</h2>
              <div className="rounded-xl border border-border divide-y divide-border">
                {[
                  { label: "Change password", desc: "Update your login password" },
                  { label: "Two-factor authentication", desc: "Add an extra layer of security (coming soon)" },
                  { label: "Active sessions", desc: "View and revoke active login sessions" },
                  { label: "Delete account", desc: "Permanently delete your account and all data", danger: true },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between p-4">
                    <div>
                      <p className={cn("text-sm font-medium", item.danger && "text-red-600")}>{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <button className={cn("rounded-lg border px-3 py-1.5 text-xs transition-colors",
                      item.danger ? "border-red-200 text-red-600 hover:bg-red-50" : "border-border hover:bg-muted")}>
                      Manage
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
