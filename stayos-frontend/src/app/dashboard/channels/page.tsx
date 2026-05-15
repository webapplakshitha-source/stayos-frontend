"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Link2, Link2Off, RefreshCw, AlertCircle, CheckCircle2,
  Clock, ChevronDown, ExternalLink, Zap, Settings, BarChart3
} from "lucide-react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

const CHANNELS = [
  { id: "booking_com", name: "Booking.com", color: "#003580", logo: "🏨", desc: "World's largest OTA — connect via Connectivity API v2" },
  { id: "airbnb",      name: "Airbnb",      color: "#FF5A5F", logo: "🏡", desc: "Connect via Airbnb Host API with OAuth2" },
  { id: "expedia",     name: "Expedia",     color: "#FFC72C", logo: "✈️", desc: "Expedia Rapid API (EPS) — sync rates & inventory" },
  { id: "agoda",       name: "Agoda",       color: "#E31837", logo: "🌏", desc: "Agoda YCS API — Asia-Pacific's leading OTA" },
  { id: "vrbo",        name: "VRBO",        color: "#1B6CA8", logo: "🏖️", desc: "Vacation Rentals by Owner — Expedia Group" },
  { id: "tripadvisor", name: "TripAdvisor", color: "#00AA6C", logo: "🦚", desc: "TripAdvisor Connectivity Partner API" },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; class: string; icon: React.ElementType }> = {
    active:       { label: "Connected",   class: "bg-green-100 text-green-700",  icon: CheckCircle2 },
    connecting:   { label: "Connecting",  class: "bg-blue-100 text-blue-600",    icon: Clock },
    error:        { label: "Error",       class: "bg-red-100 text-red-600",      icon: AlertCircle },
    disconnected: { label: "Disconnected",class: "bg-gray-100 text-gray-500",    icon: Link2Off },
  };
  const s = map[status] ?? map.disconnected;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", s.class)}>
      <s.icon className="h-3 w-3" />
      {s.label}
    </span>
  );
}

function ConnectModal({ channel, onClose, propertyId }: {
  channel: typeof CHANNELS[0]; onClose: () => void; propertyId: number
}) {
  const [form, setForm] = useState({ api_key: "", api_secret: "", hotel_id: "", property_id_ext: "" });
  const [step, setStep] = useState<"form" | "testing" | "done">("form");
  const { mutate: connect } = useApiMutation("/channels/connect", "POST");

  const handleConnect = async () => {
    setStep("testing");
    try {
      await connect({ channel: channel.id, property_id: propertyId, ...form });
      setStep("done");
      setTimeout(onClose, 1500);
    } catch {
      setStep("form");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
      >
        <div className="flex items-center gap-3 mb-5">
          <span className="text-3xl">{channel.logo}</span>
          <div>
            <h2 className="font-semibold text-lg">Connect {channel.name}</h2>
            <p className="text-xs text-muted-foreground">{channel.desc}</p>
          </div>
        </div>

        {step === "done" ? (
          <div className="flex flex-col items-center py-8 gap-3">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
            <p className="font-medium">Connected successfully!</p>
          </div>
        ) : step === "testing" ? (
          <div className="flex flex-col items-center py-8 gap-3">
            <RefreshCw className="h-10 w-10 animate-spin text-blue-500" />
            <p className="text-sm text-muted-foreground">Verifying credentials…</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">API Key / Client ID</label>
              <input
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.api_key}
                onChange={e => setForm(f => ({ ...f, api_key: e.target.value }))}
                placeholder="Your API key"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">API Secret</label>
              <input
                type="password"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.api_secret}
                onChange={e => setForm(f => ({ ...f, api_secret: e.target.value }))}
                placeholder="Your API secret"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Hotel / Property ID on {channel.name}</label>
              <input
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.hotel_id}
                onChange={e => setForm(f => ({ ...f, hotel_id: e.target.value }))}
                placeholder="e.g. 12345678"
              />
            </div>

            <div className="pt-2 flex gap-2">
              <button onClick={onClose} className="flex-1 rounded-lg border border-border py-2 text-sm hover:bg-muted transition-colors">
                Cancel
              </button>
              <button
                onClick={handleConnect}
                disabled={!form.api_key || !form.api_secret || !form.hotel_id}
                className="flex-1 rounded-lg bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                Connect
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function SyncLog({ connectionId }: { connectionId: number }) {
  const { data } = useApi(`/channels/${connectionId}/logs?per_page=5`);
  return (
    <div className="space-y-1.5">
      {(data?.data ?? []).map((log: any) => (
        <div key={log.id} className="flex items-center justify-between text-xs py-1 border-b border-border last:border-0">
          <div className="flex items-center gap-2">
            <span className={cn("h-1.5 w-1.5 rounded-full", log.status === "success" ? "bg-green-500" : "bg-red-500")} />
            <span className="text-muted-foreground">{log.sync_type} · {log.direction}</span>
          </div>
          <span className="text-muted-foreground">{log.duration_ms}ms · {log.created_at?.slice(0, 16)}</span>
        </div>
      ))}
      {!data?.data?.length && <p className="text-xs text-muted-foreground py-2">No sync logs yet</p>}
    </div>
  );
}

export default function ChannelsPage() {
  const { data: connections, refetch } = useApi("/channels");
  const { mutate: syncChannel }        = useApiMutation("", "POST");
  const { mutate: disconnect }         = useApiMutation("", "DELETE");

  const [connectingChannel, setConnectingChannel] = useState<typeof CHANNELS[0] | null>(null);
  const [expandedConn, setExpandedConn]           = useState<number | null>(null);
  const [syncing, setSyncing]                     = useState<number | null>(null);
  const [selectedProperty, setSelectedProperty]   = useState(1);

  const connMap: Record<string, any> = {};
  (connections?.data ?? []).forEach((c: any) => { connMap[c.channel] = c; });

  const handleSync = async (conn: any) => {
    setSyncing(conn.id);
    try { await syncChannel({}, `/channels/${conn.id}/sync`); }
    finally { setSyncing(null); refetch(); }
  };

  const handleDisconnect = async (conn: any) => {
    if (!confirm(`Disconnect ${conn.channel}?`)) return;
    await disconnect({}, `/channels/${conn.id}`);
    refetch();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Channel Manager</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Connect and sync all your booking channels in real time</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-1.5">
          <Zap className="h-3.5 w-3.5 text-green-600" />
          <span className="text-xs font-medium text-green-700">Live sync active</span>
        </div>
      </div>

      {/* Sync stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Channels connected", value: (connections?.data ?? []).filter((c: any) => c.status === "active").length },
          { label: "Syncs today",         value: connections?.syncs_today ?? 0 },
          { label: "Last sync",           value: connections?.last_sync ?? "—" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-xl font-semibold mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Channel cards */}
      <div className="grid gap-3">
        {CHANNELS.map(ch => {
          const conn = connMap[ch.id];
          const isConnected = conn?.status === "active";
          const expanded = expandedConn === conn?.id;

          return (
            <motion.div key={ch.id} layout className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-4 p-4">
                <span className="text-2xl">{ch.logo}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{ch.name}</span>
                    {conn && <StatusBadge status={conn.status} />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{ch.desc}</p>
                  {conn && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Last sync: {conn.last_sync_at ? conn.last_sync_at.slice(0, 16) : "Never"}
                      {conn.sync_errors > 0 && <span className="text-red-500 ml-2">· {conn.sync_errors} errors</span>}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {isConnected ? (
                    <>
                      <button
                        onClick={() => handleSync(conn)}
                        className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                      >
                        <RefreshCw className={cn("h-3 w-3", syncing === conn.id && "animate-spin")} />
                        Sync
                      </button>
                      <button
                        onClick={() => setExpandedConn(expanded ? null : conn.id)}
                        className="flex items-center gap-1 rounded-lg border border-border px-2 py-1.5 text-xs hover:bg-muted"
                      >
                        <BarChart3 className="h-3 w-3" />
                        <ChevronDown className={cn("h-3 w-3 transition-transform", expanded && "rotate-180")} />
                      </button>
                      <button
                        onClick={() => handleDisconnect(conn)}
                        className="rounded-lg border border-border px-2 py-1.5 text-xs hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                      >
                        <Link2Off className="h-3 w-3" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setConnectingChannel(ch)}
                      className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                      <Link2 className="h-3 w-3" />
                      Connect
                    </button>
                  )}
                </div>
              </div>

              {/* Expanded sync logs */}
              <AnimatePresence>
                {isConnected && expanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-border px-4 pb-4 pt-3"
                  >
                    <p className="text-xs font-medium text-muted-foreground mb-2">Recent sync activity</p>
                    <SyncLog connectionId={conn.id} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* How sync works */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Zap className="h-4 w-4 text-primary" />
          How real-time sync works
        </h2>
        <div className="grid grid-cols-3 gap-4 text-xs text-muted-foreground">
          {[
            { step: "1", title: "Booking arrives", desc: "Guest books on any connected channel or direct" },
            { step: "2", title: "Instant block",   desc: "StayOS instantly closes availability on ALL other channels" },
            { step: "3", title: "Confirmed",        desc: "Guest receives confirmation · No double booking possible" },
          ].map(s => (
            <div key={s.step} className="flex gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-medium text-[10px]">{s.step}</span>
              <div>
                <p className="font-medium text-foreground">{s.title}</p>
                <p className="mt-0.5">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Connect modal */}
      <AnimatePresence>
        {connectingChannel && (
          <ConnectModal
            channel={connectingChannel}
            onClose={() => { setConnectingChannel(null); refetch(); }}
            propertyId={selectedProperty}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
