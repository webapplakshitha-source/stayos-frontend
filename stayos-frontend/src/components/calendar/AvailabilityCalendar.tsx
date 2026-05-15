"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Lock, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface CalendarDay {
  date: string;
  status: "open" | "closed" | "blocked" | "pending";
  price?: number;
  booking_ref?: string;
  channel?: string;
}

interface Props {
  roomId: number;
  availability: Record<string, CalendarDay>;
  currency?: string;
  onDayClick?: (date: string, day: CalendarDay) => void;
  onRangeSelect?: (from: string, to: string) => void;
  selectable?: boolean;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const CHANNEL_COLORS: Record<string, string> = {
  booking_com: "bg-blue-600",
  airbnb:      "bg-red-500",
  expedia:     "bg-yellow-500",
  agoda:       "bg-red-700",
  vrbo:        "bg-indigo-600",
  tripadvisor: "bg-green-600",
  direct:      "bg-primary",
};

export function AvailabilityCalendar({
  roomId, availability, currency = "USD", onDayClick, onRangeSelect, selectable = false
}: Props) {
  const today     = new Date();
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-indexed
  const [selectStart, setSelectStart] = useState<string | null>(null);
  const [hoverDate,   setHoverDate]   = useState<string | null>(null);

  const monthLabel = new Date(year, month).toLocaleString("en", { month: "long", year: "numeric" });

  const days = useMemo(() => {
    const result: (null | { date: Date; ds: string })[] = [];
    const first = new Date(year, month, 1);
    const last  = new Date(year, month + 1, 0);

    // Pad to Monday start (getDay: 0=Sun, so (getDay()+6)%7 gives Mon=0)
    const startPad = (first.getDay() + 6) % 7;
    for (let i = 0; i < startPad; i++) result.push(null);

    for (let d = 1; d <= last.getDate(); d++) {
      const dt = new Date(year, month, d);
      const ds = dt.toISOString().slice(0, 10);
      result.push({ date: dt, ds });
    }
    return result;
  }, [year, month]);

  const prev = () => { if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1); };
  const next = () => { if (month === 11) { setYear(y => y + 1); setMonth(0); } else setMonth(m => m + 1); };

  const inRange = (ds: string): boolean => {
    if (!selectStart || !hoverDate) return false;
    const [a, b] = [selectStart, hoverDate].sort();
    return ds >= a && ds <= b;
  };

  const handleDayClick = (ds: string) => {
    const dayData = availability[ds] ?? { date: ds, status: "open" };
    if (onDayClick) onDayClick(ds, dayData);

    if (selectable && onRangeSelect) {
      if (!selectStart) {
        setSelectStart(ds);
      } else {
        const [from, to] = [selectStart, ds].sort();
        onRangeSelect(from, to);
        setSelectStart(null);
        setHoverDate(null);
      }
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <button onClick={prev} className="p-1 rounded hover:bg-muted transition-colors">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h3 className="text-sm font-medium">{monthLabel}</h3>
        <button onClick={next} className="p-1 rounded hover:bg-muted transition-colors">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 border-b border-border">
        {DAYS.map(d => (
          <div key={d} className="py-2 text-center text-[11px] font-medium text-muted-foreground">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {days.map((day, i) => {
          if (!day) {
            return <div key={`pad-${i}`} className="aspect-[1.2] border-b border-r border-border last:border-r-0" />;
          }

          const data    = availability[day.ds];
          const isPast  = day.date < today && day.ds !== today.toISOString().slice(0, 10);
          const isToday = day.ds === today.toISOString().slice(0, 10);
          const status  = data?.status ?? "open";
          const inSel   = inRange(day.ds);
          const isSel   = day.ds === selectStart;

          return (
            <motion.button
              key={day.ds}
              whileHover={{ scale: selectable && !isPast ? 1.05 : 1 }}
              onClick={() => !isPast && handleDayClick(day.ds)}
              onMouseEnter={() => selectStart && setHoverDate(day.ds)}
              className={cn(
                "relative aspect-[1.2] border-b border-r border-border last:border-r-0 p-1 flex flex-col items-center justify-start",
                "transition-colors text-left overflow-hidden",
                isPast && "opacity-40 cursor-default",
                !isPast && selectable && "cursor-pointer",
                isToday && "bg-primary/5",
                inSel && "bg-primary/10",
                isSel && "bg-primary/20",
                status === "closed" && !isPast && "bg-red-50",
                status === "blocked" && !isPast && "bg-gray-100",
              )}
            >
              {/* Date number */}
              <span className={cn(
                "text-xs font-medium",
                isToday && "text-primary",
                status === "closed" && "text-red-500",
                status === "blocked" && "text-gray-400",
              )}>
                {day.date.getDate()}
              </span>

              {/* Price */}
              {data?.price && status === "open" && (
                <span className="text-[9px] text-muted-foreground mt-0.5">
                  {currency} {data.price}
                </span>
              )}

              {/* Status indicator */}
              {status === "closed" && data?.channel && (
                <div className={cn(
                  "absolute bottom-0.5 left-0.5 right-0.5 h-1 rounded-full",
                  CHANNEL_COLORS[data.channel] ?? "bg-gray-400"
                )} />
              )}
              {status === "blocked" && (
                <Lock className="h-2.5 w-2.5 text-gray-400 mt-0.5" />
              )}
              {status === "pending" && (
                <div className="absolute bottom-0.5 left-0.5 right-0.5 h-1 rounded-full bg-amber-400" />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-2.5 border-t border-border">
        {[
          { color: "bg-background border border-border", label: "Available" },
          { color: "bg-primary",  label: "Direct booking" },
          { color: "bg-blue-600", label: "Booking.com" },
          { color: "bg-red-500",  label: "Airbnb" },
          { color: "bg-gray-200", label: "Blocked" },
        ].map(s => (
          <div key={s.label} className="flex items-center gap-1.5">
            <div className={cn("h-2.5 w-2.5 rounded-sm", s.color)} />
            <span className="text-[10px] text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
