"use client";

import { useState, useRef } from "react";
import { QrCode, Download, Share2, CheckCircle, Smartphone, Clock } from "lucide-react";
import { useApi } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

// Dynamic QR using a public API (no library needed)
function QRCodeDisplay({ value, size = 200 }: { value: string; size?: number }) {
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}&format=png&margin=10&color=0-0-0&bgcolor=255-255-255&ecc=M`;
  return (
    <img src={url} alt="QR Code" width={size} height={size}
      className="rounded-xl border border-border shadow-sm" />
  );
}

function BookingQRCard({ booking }: { booking: any }) {
  const [copied, setCopied] = useState(false);
  const checkinUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/checkin/${booking.booking_ref}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(checkinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(checkinUrl)}&format=png&margin=10`;
    const link = document.createElement("a");
    link.href = url;
    link.download = `checkin-${booking.booking_ref}.png`;
    link.click();
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5 flex gap-5">
      <div className="shrink-0">
        <QRCodeDisplay value={checkinUrl} size={140} />
      </div>
      <div className="flex-1 min-w-0 space-y-3">
        <div>
          <p className="font-semibold">{booking.first_name} {booking.last_name}</p>
          <p className="text-xs text-muted-foreground font-mono">{booking.booking_ref}</p>
        </div>
        <div className="space-y-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3 w-3" />
            {booking.checkin_date} → {booking.checkout_date}
          </div>
          <div className="flex items-center gap-1.5">
            <Smartphone className="h-3 w-3" />
            {booking.room_name}
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleCopy}
            className={cn("flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors",
              copied ? "border-green-300 bg-green-50 text-green-700" : "border-border hover:bg-muted")}>
            {copied ? <CheckCircle className="h-3 w-3" /> : <Share2 className="h-3 w-3" />}
            {copied ? "Copied!" : "Copy link"}
          </button>
          <button onClick={handleDownload}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-muted transition-colors">
            <Download className="h-3 w-3" /> Download QR
          </button>
        </div>
      </div>
    </div>
  );
}

export default function QRCheckinPage() {
  const [search, setSearch] = useState("");
  const { data } = useApi("/bookings", {
    status: "confirmed", search: search || undefined, per_page: 20
  });

  const bookings = (data as any)?.data ?? [];
  const arriving = bookings.filter((b: any) => {
    const daysUntil = Math.ceil((new Date(b.checkin_date).getTime() - Date.now()) / 86400000);
    return daysUntil >= 0 && daysUntil <= 3;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <QrCode className="h-6 w-6 text-primary" /> QR Check-in
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Generate QR codes for contactless guest self-check-in
          </p>
        </div>
      </div>

      {/* How it works */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold mb-3">How it works</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            { step: "1", title: "Generate QR",     desc: "Create a unique QR code for each confirmed booking" },
            { step: "2", title: "Share with guest", desc: "Email or WhatsApp the QR to guests before arrival" },
            { step: "3", title: "Guest scans",      desc: "Guest scans QR on arrival — instant check-in, no queue" },
          ].map(s => (
            <div key={s.step} className="space-y-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary mx-auto">
                {s.step}
              </div>
              <p className="text-sm font-medium">{s.title}</p>
              <p className="text-xs text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Arriving soon */}
      {arriving.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold mb-3">
            Arriving in the next 3 days
            <span className="ml-2 rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs">{arriving.length}</span>
          </h2>
          <div className="space-y-3">
            {arriving.map((b: any) => <BookingQRCard key={b.id} booking={b} />)}
          </div>
        </div>
      )}

      {/* Search all confirmed */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">All confirmed bookings</h2>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search booking or guest…"
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm w-52 focus:outline-none" />
        </div>
        <div className="space-y-3">
          {bookings.filter((b: any) => !arriving.find((a: any) => a.id === b.id)).map((b: any) => (
            <BookingQRCard key={b.id} booking={b} />
          ))}
          {bookings.length === 0 && (
            <div className="rounded-xl border border-dashed border-border py-12 text-center">
              <QrCode className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No confirmed bookings found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
