"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft, ChevronRight, RefreshCw, Lock, Unlock,
  DollarSign, BedDouble, Building2
} from "lucide-react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

/* ── Constants ────────────────────────────────────────── */
const MONTHS   = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DAYS     = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const CHANNEL_COLORS: Record<string, string> = {
  booking_com: "bg-blue-500",
  airbnb:      "bg-rose-500",
  expedia:     "bg-yellow-500",
  agoda:       "bg-orange-500",
  vrbo:        "bg-indigo-500",
  tripadvisor: "bg-green-600",
  direct:      "bg-emerald-500",
  closed:      "bg-gray-700",
  open:        "bg-white dark:bg-gray-900",
};

type DayStatus = { status: string; override_price?: string; channel?: string };
type AvailMap  = Record<string, DayStatus>;  // "YYYY-MM-DD" -> status

function getDaysInMonth(year: number, month: number): Date[] {
  const days: Date[] = [];
  const d = new Date(year, month, 1);
  while (d.getMonth() === month) {
    days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

function getStartOffset(year: number, month: number): number {
  const first = new Date(year, month, 1).getDay(); // 0=Sun
  return first === 0 ? 6 : first - 1; // Mon-based
}

/* ── Price override modal ─────────────────────────────── */
function PriceModal({ roomId, date, current, onSave, onClose }: {
  roomId: number; date: string; current?: string;
  onSave: (price: number) => void; onClose: () => void;
}) {
  const [price, setPrice] = useState(current ?? "");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="bg-card rounded-2xl border border-border p-5 w-72 shadow-xl">
        <h3 className="font-semibold mb-3">Override price for {date}</h3>
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="h-4 w-4 text-muted-foreground" />
          <input type="number" value={price} onChange={e => setPrice(e.target.value)}
            placeholder="Nightly price" className="flex-1 rounded-lg border border-border px-3 py-2 text-sm focus:outline-none" />
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-lg border border-border py-2 text-sm hover:bg-muted">Cancel</button>
          <button onClick={() => { if (price) onSave(parseFloat(price)); }}
            className="flex-1 rounded-lg bg-primary py-2 text-sm font-medium text-white hover:bg-primary/90">Save</button>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Single-room mini calendar ────────────────────────── */
function RoomCalendar({
  room, year, month, onUpdate,
}: {
  room: any; year: number; month: number; onUpdate: () => void;
}) {
  const { data } = useApi(`/rooms/${room.id}/availability`, { month: `${year}-${String(month+1).padStart(2,"0")}` });
  const { mutate: setAvail } = useApiMutation(`/rooms/${room.id}/availability`, "PUT");

  const avail: AvailMap = (data as any)?.data ?? {};
  const days   = getDaysInMonth(year, month);
  const offset = getStartOffset(year, month);

  const [selecting, setSelecting] = useState(false);
  const [rangeStart, setRangeStart] = useState<string | null>(null);
  const [rangeEnd,   setRangeEnd]   = useState<string | null>(null);
  const [priceDate,  setPriceDate]  = useState<string | null>(null);

  const handleMouseDown = (ds: string) => {
    setSelecting(true);
    setRangeStart(ds);
    setRangeEnd(ds);
  };
  const handleMouseEnter = (ds: string) => {
    if (selecting) setRangeEnd(ds);
  };
  const handleMouseUp = async (action: "close" | "open") => {
    if (!rangeStart || !rangeEnd) return;
    const [s, e] = rangeStart <= rangeEnd ? [rangeStart, rangeEnd] : [rangeEnd, rangeStart];
    await setAvail({ date_from: s, date_to: e, status: action === "close" ? "closed" : "open" });
    setSelecting(false);
    setRangeStart(null);
    setRangeEnd(null);
    onUpdate();
  };

  const inRange = (ds: string) => {
    if (!rangeStart || !rangeEnd) return false;
    const [s, e] = rangeStart <= rangeEnd ? [rangeStart, rangeEnd] : [rangeEnd, rangeStart];
    return ds >= s && ds <= e;
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 bg-muted/30 border-b border-border">
        <div className="flex items-center gap-2">
          <BedDouble className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">{room.name}</span>
          <span className="text-xs text-muted-foreground capitalize">{room.type}</span>
        </div>
        <span className="text-xs text-muted-foreground font-medium">
          {room.currency} {Number(room.base_price).toLocaleString()}/night
        </span>
      </div>

      {/* Day-of-week header */}
      <div className="grid grid-cols-7 border-b border-border">
        {DAYS.map(d => (
          <div key={d} className="py-1.5 text-center text-[10px] font-medium text-muted-foreground">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 p-1 gap-0.5"
        onMouseLeave={() => { if (selecting) { setSelecting(false); setRangeStart(null); setRangeEnd(null); } }}>
        {/* Offset empty cells */}
        {Array.from({ length: offset }).map((_, i) => <div key={`e${i}`} className="h-9" />)}

        {days.map(day => {
          const ds     = day.toISOString().slice(0, 10);
          const info   = avail[ds] ?? { status: "open" };
          const closed = info.status === "closed";
          const inSel  = inRange(ds);
          const ch     = info.channel ?? (closed ? "closed" : "open");
          const color  = CHANNEL_COLORS[ch] ?? "bg-muted";

          return (
            <div key={ds}
              className={cn(
                "h-9 rounded flex flex-col items-center justify-center cursor-pointer select-none transition-all text-xs font-medium border",
                inSel ? "ring-2 ring-primary ring-offset-1" : "border-transparent hover:border-primary/30",
                closed ? cn(color, "text-white opacity-80") : "hover:bg-primary/10",
              )}
              onMouseDown={() => handleMouseDown(ds)}
              onMouseEnter={() => handleMouseEnter(ds)}
              onDoubleClick={() => setPriceDate(ds)}
            >
              <span className={cn(closed && "text-white")}>{day.getDate()}</span>
              {info.override_price && (
                <span className="text-[8px] leading-none text-amber-400">${info.override_price}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Action bar when selecting */}
      {selecting && rangeStart && (
        <div className="flex gap-2 px-3 pb-2">
          <button onClick={() => handleMouseUp("close")}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-gray-700 py-1.5 text-xs font-medium text-white hover:bg-gray-800">
            <Lock className="h-3 w-3" /> Block dates
          </button>
          <button onClick={() => handleMouseUp("open")}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-border py-1.5 text-xs font-medium hover:bg-muted">
            <Unlock className="h-3 w-3" /> Open dates
          </button>
        </div>
      )}

      {/* Price modal */}
      {priceDate && (
        <PriceModal
          roomId={room.id} date={priceDate}
          current={avail[priceDate]?.override_price}
          onSave={async (price) => {
            await setAvail({ date_from: priceDate, date_to: priceDate, price, status: avail[priceDate]?.status ?? "open" });
            setPriceDate(null); onUpdate();
          }}
          onClose={() => setPriceDate(null)}
        />
      )}
    </div>
  );
}

/* ── Main page ────────────────────────────────────────── */
export default function CalendarPage() {
  const today  = new Date();
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [propId, setPropId] = useState<number | null>(null);
  const [tick,   setTick]  = useState(0);

  const { data: propsData } = useApi("/properties");
  const properties = (propsData as any)?.data ?? [];

  const selectedProp = propId ?? properties[0]?.id ?? null;
  const { data: roomsData } = useApi(selectedProp ? `/properties/${selectedProp}/rooms` : null);
  const rooms = (roomsData as any)?.data ?? [];

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Availability Calendar</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Click + drag to block/open dates · Double-click to override price
          </p>
        </div>

        {/* Month navigator */}
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-2 rounded-lg border border-border hover:bg-muted transition-colors">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold w-32 text-center">
            {MONTHS[month]} {year}
          </span>
          <button onClick={nextMonth} className="p-2 rounded-lg border border-border hover:bg-muted transition-colors">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Property selector */}
      {properties.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {properties.map((p: any) => (
            <button key={p.id}
              onClick={() => setPropId(p.id)}
              className={cn("rounded-lg border px-3 py-1.5 text-sm transition-colors",
                (propId ?? properties[0]?.id) === p.id
                  ? "bg-primary text-white border-primary"
                  : "border-border hover:bg-muted")}>
              <Building2 className="h-3.5 w-3.5 inline mr-1.5" />{p.title}
            </button>
          ))}
        </div>
      )}

      {/* Channel legend */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-xs font-medium text-muted-foreground">Legend:</span>
        {Object.entries(CHANNEL_COLORS)
          .filter(([k]) => k !== "open")
          .map(([channel, color]) => (
            <div key={channel} className="flex items-center gap-1.5">
              <div className={cn("h-3 w-3 rounded", color)} />
              <span className="text-xs text-muted-foreground capitalize">{channel.replace("_",".")}</span>
            </div>
          ))}
      </div>

      {/* Room calendars grid */}
      {rooms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <BedDouble className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No rooms found for this property</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room: any) => (
            <RoomCalendar
              key={`${room.id}-${tick}`}
              room={room}
              year={year}
              month={month}
              onUpdate={() => setTick(t => t + 1)}
            />
          ))}
        </div>
      )}

      {/* Keyboard shortcuts hint */}
      <p className="text-xs text-muted-foreground">
        Tip: Click and drag across dates to select a range, then choose Block or Open.
        Double-click any date to set a custom price override.
      </p>
    </div>
  );
}
