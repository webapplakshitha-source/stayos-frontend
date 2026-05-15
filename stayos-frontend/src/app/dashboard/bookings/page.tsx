"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Download, Eye, X, CheckCircle, LogIn } from "lucide-react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  pending:     "bg-amber-100 text-amber-700",
  confirmed:   "bg-green-100 text-green-700",
  checked_in:  "bg-blue-100 text-blue-700",
  checked_out: "bg-gray-100 text-gray-500",
  cancelled:   "bg-red-100 text-red-600",
  no_show:     "bg-orange-100 text-orange-600",
};

const CHANNEL_LABELS: Record<string, string> = {
  direct: "Direct", booking_com: "Booking.com", airbnb: "Airbnb",
  expedia: "Expedia", agoda: "Agoda", vrbo: "VRBO", tripadvisor: "TripAdvisor",
};

function BookingDetail({ booking, onClose, onAction }: { booking: any; onClose: () => void; onAction: () => void }) {
  const { mutate: cancel,  loading: cancelling } = useApiMutation(`/bookings/${booking.id}/cancel`,  "POST");
  const { mutate: checkin, loading: checking_in } = useApiMutation(`/bookings/${booking.id}/checkin`, "POST");

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <motion.div initial={{x:400}} animate={{x:0}} exit={{x:400}}
        className="relative z-10 w-full max-w-md bg-card h-full overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h2 className="font-semibold">{booking.booking_ref}</h2>
            <p className="text-xs text-muted-foreground">{booking.property_name}</p>
          </div>
          <button onClick={onClose}><X className="h-5 w-5 text-muted-foreground" /></button>
        </div>
        <div className="p-5 space-y-5">
          <div className="flex items-center justify-between">
            <span className={cn("rounded-full px-3 py-1 text-xs font-medium capitalize", STATUS_COLORS[booking.status])}>
              {booking.status.replace("_"," ")}
            </span>
            <span className="text-sm font-semibold">{booking.currency} {Number(booking.total_amount).toLocaleString()}</span>
          </div>

          {[
            { label:"Guest",    value: `${booking.first_name} ${booking.last_name}` },
            { label:"Email",    value: booking.email },
            { label:"Phone",    value: booking.phone },
            { label:"Room",     value: booking.room_name },
            { label:"Check-in", value: booking.checkin_date },
            { label:"Check-out",value: booking.checkout_date },
            { label:"Nights",   value: booking.nights },
            { label:"Adults",   value: booking.adults },
            { label:"Channel",  value: CHANNEL_LABELS[booking.channel]??booking.channel },
            { label:"Payment",  value: booking.payment_status },
          ].map(row => (
            <div key={row.label} className="flex justify-between text-sm border-b border-border py-1.5 last:border-0">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="font-medium">{row.value}</span>
            </div>
          ))}

          {booking.special_reqs && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">Special requests</p>
              <p className="text-sm bg-muted rounded-lg p-3">{booking.special_reqs}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            {booking.status === "confirmed" && (
              <button onClick={async()=>{await checkin({});onAction();onClose();}} disabled={checking_in}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
                <LogIn className="h-4 w-4" /> {checking_in?"…":"Check In"}
              </button>
            )}
            {["pending","confirmed"].includes(booking.status) && (
              <button onClick={async()=>{if(confirm("Cancel this booking?"))await cancel({});onAction();onClose();}} disabled={cancelling}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-red-200 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50">
                <X className="h-4 w-4" /> {cancelling?"…":"Cancel"}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function BookingsPage() {
  const [search,   setSearch]  = useState("");
  const [status,   setStatus]  = useState("");
  const [channel,  setChannel] = useState("");
  const [page,     setPage]    = useState(1);
  const [active,   setActive]  = useState<any>(null);

  const { data, refetch } = useApi("/bookings", {
    search: search || undefined, status: status || undefined,
    channel: channel || undefined, page, per_page: 20,
  });

  const bookings   = (data as any)?.data ?? [];
  const pagination = (data as any)?.pagination;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Bookings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{pagination?.total ?? 0} total bookings</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Search ref, guest name, email…"
            className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-2 text-sm focus:outline-none" />
        </div>
        <select value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
          <option value="">All statuses</option>
          {["pending","confirmed","checked_in","checked_out","cancelled"].map(s=>(
            <option key={s} value={s} className="capitalize">{s.replace("_"," ")}</option>
          ))}
        </select>
        <select value={channel} onChange={e=>{setChannel(e.target.value);setPage(1);}}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
          <option value="">All channels</option>
          {Object.entries(CHANNEL_LABELS).map(([k,v])=><option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Booking","Guest","Dates","Channel","Amount","Status",""].map(h=>(
                  <th key={h} className="py-2.5 px-3 text-left text-xs font-medium text-muted-foreground first:pl-4 last:pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 && (
                <tr><td colSpan={7} className="py-12 text-center text-sm text-muted-foreground">No bookings found</td></tr>
              )}
              {bookings.map((b: any) => (
                <tr key={b.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="py-3 pl-4 pr-3">
                    <p className="font-mono text-xs font-medium">{b.booking_ref}</p>
                    <p className="text-[10px] text-muted-foreground capitalize">{b.room_name}</p>
                  </td>
                  <td className="py-3 px-3">
                    <p className="text-sm">{b.first_name} {b.last_name}</p>
                    <p className="text-[10px] text-muted-foreground">{b.email}</p>
                  </td>
                  <td className="py-3 px-3 text-xs text-muted-foreground whitespace-nowrap">
                    <p>{b.checkin_date}</p>
                    <p>{b.checkout_date}</p>
                  </td>
                  <td className="py-3 px-3">
                    <span className="text-xs bg-muted rounded-full px-2 py-0.5">{CHANNEL_LABELS[b.channel]??b.channel}</span>
                  </td>
                  <td className="py-3 px-3 text-sm font-medium whitespace-nowrap">{b.currency} {Number(b.total_amount).toLocaleString()}</td>
                  <td className="py-3 px-3">
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium capitalize", STATUS_COLORS[b.status]??"")}>{b.status.replace("_"," ")}</span>
                  </td>
                  <td className="py-3 px-3 pr-4">
                    <button onClick={()=>setActive(b)} className="p-1 rounded hover:bg-muted"><Eye className="h-3.5 w-3.5 text-muted-foreground" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination && pagination.last_page > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}
            className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-40">← Prev</button>
          <span className="text-sm text-muted-foreground">Page {page} of {pagination.last_page}</span>
          <button onClick={()=>setPage(p=>Math.min(pagination.last_page,p+1))} disabled={page===pagination.last_page}
            className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-40">Next →</button>
        </div>
      )}

      {active && <BookingDetail booking={active} onClose={()=>setActive(null)} onAction={refetch} />}
    </div>
  );
}
