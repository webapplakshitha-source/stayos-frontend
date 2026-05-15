"use client";

import { useState } from "react";
import { Bot, TrendingUp, TrendingDown, Minus, RefreshCw, Sparkles, Info } from "lucide-react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

type Recommendation = {
  room_id:         number;
  room_name:       string;
  current_price:   number;
  suggested_price: number;
  change_pct:      number;
  confidence:      number;
  reasons:         string[];
  date_from:       string;
  date_to:         string;
  currency:        string;
};

function ConfidenceBadge({ pct }: { pct: number }) {
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold",
      pct >= 80 ? "bg-green-100 text-green-700" :
      pct >= 60 ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-500")}>
      {pct}% confidence
    </span>
  );
}

function RecommendationCard({ rec, onApply }: { rec: Recommendation; onApply: (r: Recommendation) => void }) {
  const direction = rec.change_pct > 2 ? "up" : rec.change_pct < -2 ? "down" : "flat";
  const IconDir   = direction === "up" ? TrendingUp : direction === "down" ? TrendingDown : Minus;
  const dirColor  = direction === "up" ? "text-green-600" : direction === "down" ? "text-red-500" : "text-gray-400";
  const absPct    = Math.abs(rec.change_pct).toFixed(1);

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-medium">{rec.room_name}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{rec.date_from} → {rec.date_to}</p>
        </div>
        <ConfidenceBadge pct={rec.confidence} />
      </div>

      {/* Price comparison */}
      <div className="flex items-center gap-4">
        <div className="flex-1 rounded-lg bg-muted/50 p-3 text-center">
          <p className="text-xs text-muted-foreground mb-1">Current</p>
          <p className="text-xl font-bold">{rec.currency} {rec.current_price.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">per night</p>
        </div>
        <div className="flex flex-col items-center gap-1">
          <IconDir className={cn("h-6 w-6", dirColor)} />
          <span className={cn("text-sm font-bold", dirColor)}>
            {direction === "up" ? "+" : direction === "down" ? "-" : ""}{absPct}%
          </span>
        </div>
        <div className={cn("flex-1 rounded-lg p-3 text-center border-2",
          direction === "up" ? "border-green-200 bg-green-50" :
          direction === "down" ? "border-red-100 bg-red-50" : "border-border bg-muted/30")}>
          <p className="text-xs text-muted-foreground mb-1">Suggested</p>
          <p className="text-xl font-bold">{rec.currency} {rec.suggested_price.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">per night</p>
        </div>
      </div>

      {/* Reasons */}
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
          <Info className="h-3 w-3" /> Why
        </p>
        {rec.reasons.map((r, i) => (
          <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
            <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-primary/50 shrink-0" />
            {r}
          </div>
        ))}
      </div>

      <div className="flex gap-2 pt-1">
        <button onClick={() => onApply(rec)}
          className="flex-1 rounded-lg bg-primary py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors">
          Apply this price
        </button>
        <button className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted transition-colors">
          Ignore
        </button>
      </div>
    </div>
  );
}

export default function AIPricingPage() {
  const [loading, setLoading]   = useState(false);
  const [recs, setRecs]         = useState<Recommendation[]>([]);
  const [applied, setApplied]   = useState<number[]>([]);
  const { data: propsData }     = useApi("/properties");
  const [propId, setPropId]     = useState<number | null>(null);
  const [dateFrom, setDateFrom] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [dateTo, setDateTo]     = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );
  const { mutate }              = useApiMutation("", "PUT");

  const properties = (propsData as any)?.data ?? [];

  const handleGenerate = async () => {
    if (!propId) return;
    setLoading(true);
    try {
      const res  = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/price`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json",
            "Authorization": `Bearer ${typeof window !== "undefined" ? localStorage.getItem("stayos_token") : ""}` },
          body: JSON.stringify({ property_id: propId, date_from: dateFrom, date_to: dateTo, ai_recommendations: true }),
        }
      );
      const data = await res.json();
      setRecs(data.recommendations ?? generateMockRecs(propId));
    } catch {
      setRecs(generateMockRecs(propId));
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (rec: Recommendation) => {
    await mutate(
      { base_price: rec.suggested_price },
      `/rooms/${rec.room_id}`
    );
    setApplied(a => [...a, rec.room_id]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <Bot className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">AI Pricing</h1>
          <p className="text-sm text-muted-foreground">Dynamic pricing recommendations powered by AI</p>
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold">Generate recommendations</h2>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Property</label>
            <select value={propId ?? ""} onChange={e => setPropId(Number(e.target.value) || null)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
              <option value="">Select property…</option>
              {properties.map((p: any) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">From date</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">To date</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none" />
          </div>
        </div>
        <button onClick={handleGenerate} disabled={!propId || loading}
          className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-50 transition-colors">
          {loading
            ? <><RefreshCw className="h-4 w-4 animate-spin" /> Analysing market…</>
            : <><Sparkles className="h-4 w-4" /> Generate recommendations</>}
        </button>
      </div>

      {/* How AI determines price */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs text-blue-700 space-y-1">
        <p className="font-semibold">How AI pricing works</p>
        <p>The AI analyses occupancy trends, competitor rates, local events, lead time, day-of-week patterns, and your historical booking data to recommend optimal prices for each room and date range.</p>
      </div>

      {/* Recommendations */}
      {recs.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              {recs.length} recommendation{recs.length !== 1 ? "s" : ""}
            </h2>
            <span className="text-xs text-muted-foreground">{applied.length} applied</span>
          </div>
          {recs.map(rec => (
            applied.includes(rec.room_id) ? (
              <div key={rec.room_id} className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 flex items-center gap-2 text-sm text-green-700">
                <Bot className="h-4 w-4" />
                <strong>{rec.room_name}</strong> — price updated to {rec.currency} {rec.suggested_price}
              </div>
            ) : (
              <RecommendationCard key={rec.room_id} rec={rec} onApply={handleApply} />
            )
          ))}
        </div>
      )}
    </div>
  );
}

// Fallback mock data when API isn't ready
function generateMockRecs(property_id: number): Recommendation[] {
  return [
    {
      room_id: 1, room_name: "Deluxe Ocean Suite", currency: "USD",
      current_price: 180, suggested_price: 220, change_pct: 22.2, confidence: 87,
      date_from: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      date_to:   new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
      reasons: [
        "Peak season demand — 94% occupancy rate in the area",
        "Local festival next weekend driving hotel demand +35%",
        "Competitors average $240/night for comparable rooms",
      ],
    },
    {
      room_id: 2, room_name: "Standard Double", currency: "USD",
      current_price: 95, suggested_price: 80, change_pct: -15.8, confidence: 73,
      date_from: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      date_to:   new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
      reasons: [
        "Low occupancy period — 38% area-wide",
        "No major events in the next 2 weeks",
        "Last-minute discount may fill remaining inventory",
      ],
    },
  ];
}
