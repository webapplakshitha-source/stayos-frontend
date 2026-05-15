"use client";

import { useState } from "react";
import { Users, Search, Star, MessageSquare, Mail, Phone, MapPin, Calendar } from "lucide-react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

function GuestCard({ guest, onClick }: { guest: any; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className="w-full flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-left hover:shadow-sm hover:border-primary/30 transition-all">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
        {(guest.first_name?.[0]??"")+( guest.last_name?.[0]??"")}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-medium text-sm">{guest.first_name} {guest.last_name}</p>
          {guest.total_stays >= 3 && <Star className="h-3 w-3 text-amber-500 fill-amber-500" />}
        </div>
        <p className="text-xs text-muted-foreground truncate">{guest.email}</p>
        <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
          <span>{guest.total_stays ?? 0} stays</span>
          <span>•</span>
          <span>${Number(guest.total_spent ?? 0).toLocaleString()} spent</span>
          {guest.country && <><span>•</span><span>{guest.country}</span></>}
        </div>
      </div>
    </button>
  );
}

function GuestDrawer({ guest, bookings, onClose }: { guest: any; bookings: any[]; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-card shadow-xl overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-semibold">Guest profile</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl leading-none">&times;</button>
        </div>
        <div className="p-5 space-y-5">
          {/* Avatar + name */}
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
              {(guest.first_name?.[0]??"")+( guest.last_name?.[0]??"")}
            </div>
            <div>
              <p className="text-lg font-semibold">{guest.first_name} {guest.last_name}</p>
              <p className="text-sm text-muted-foreground">Guest since {guest.created_at?.slice(0,10)}</p>
              {guest.total_stays >= 3 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 mt-1">
                  <Star className="h-2.5 w-2.5 fill-amber-500" /> Returning guest
                </span>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Total stays",  value: guest.total_stays ?? 0 },
              { label: "Total spent",  value: `$${Number(guest.total_spent ?? 0).toLocaleString()}` },
            ].map(s => (
              <div key={s.label} className="rounded-lg bg-muted p-3">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-lg font-semibold mt-0.5">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Contact info */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Contact</p>
            {[
              { icon: Mail,    value: guest.email },
              { icon: Phone,   value: guest.phone },
              { icon: MessageSquare, value: guest.wa_phone ? `WhatsApp: ${guest.wa_phone}` : null },
              { icon: MapPin,  value: guest.country },
            ].filter(r => r.value).map(({ icon: Icon, value }) => (
              <div key={value} className="flex items-center gap-2 text-sm">
                <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span>{value}</span>
              </div>
            ))}
          </div>

          {/* Booking history */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Booking history</p>
            <div className="space-y-2">
              {bookings.length === 0 && <p className="text-xs text-muted-foreground">No bookings found</p>}
              {bookings.map((b: any) => (
                <div key={b.id} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs">
                  <div>
                    <p className="font-medium">{b.booking_ref}</p>
                    <p className="text-muted-foreground">{b.checkin_date} → {b.checkout_date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{b.currency} {Number(b.total_amount).toLocaleString()}</p>
                    <span className={cn("rounded-full px-1.5 py-0.5 capitalize",
                      b.status==="confirmed"?"bg-green-100 text-green-700":
                      b.status==="cancelled"?"bg-red-100 text-red-600":"bg-gray-100 text-gray-500")}>
                      {b.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          {guest.notes && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">Notes</p>
              <p className="text-sm text-muted-foreground rounded-lg bg-muted p-3">{guest.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function GuestsPage() {
  const [page, setPage]           = useState(1);
  const [search, setSearch]       = useState("");
  const [debouncedSearch, setDS]  = useState("");
  const [activeGuest, setActive]  = useState<any>(null);

  const { data: guestData }     = useApi("/guests", { page, per_page: 24 });
  const { data: searchData }    = useApi(debouncedSearch ? "/guests/search" : null, { q: debouncedSearch });
  const { data: guestDetail }   = useApi(activeGuest ? `/guests/${activeGuest.id}` : null);

  const guests     = (debouncedSearch ? (searchData as any)?.data : (guestData as any)?.data) ?? [];
  const pagination = (guestData as any)?.pagination;

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any).__guestSearch);
    (window as any).__guestSearch = setTimeout(() => setDS(v), 400);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Guest CRM</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {pagination?.total ?? 0} total guests
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => handleSearch(e.target.value)}
          placeholder="Search by name, email or phone…"
          className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {guests.length === 0 && (
          <div className="col-span-full rounded-xl border border-dashed border-border py-16 text-center">
            <Users className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No guests found</p>
          </div>
        )}
        {guests.map((g: any) => (
          <GuestCard key={g.id} guest={g} onClick={() => setActive(g)} />
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.last_page > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
            className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-40">← Prev</button>
          <span className="text-sm text-muted-foreground">Page {page} of {pagination.last_page}</span>
          <button onClick={() => setPage(p => Math.min(pagination.last_page,p+1))} disabled={page===pagination.last_page}
            className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-40">Next →</button>
        </div>
      )}

      {/* Guest drawer */}
      {activeGuest && (
        <GuestDrawer
          guest={(guestDetail as any)?.data ?? activeGuest}
          bookings={(guestDetail as any)?.bookings ?? []}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}
