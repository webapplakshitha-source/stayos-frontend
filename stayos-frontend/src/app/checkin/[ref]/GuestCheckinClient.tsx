"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Loader2, MapPin, Calendar, BedDouble, User, Key, Phone, AlertCircle } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "";

type BookingData = {
  booking_ref:    string;
  status:         string;
  guest_name:     string;
  property_name:  string;
  address:        string;
  room_name:      string;
  checkin_date:   string;
  checkout_date:  string;
  checkin_time:   string;
  checkout_time:  string;
  check_in_instructions?: string;
  wifi_name?:     string;
  wifi_password?: string;
  door_code?:     string;
  host_phone?:    string;
};

type Step = "verify" | "details" | "done" | "error";

export default function GuestCheckinClient({ bookingRef }: { bookingRef: string }) {
  const [step,    setStep]    = useState<Step>("verify");
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [email,   setEmail]   = useState("");
  const [error,   setError]   = useState("");

  // Auto-lookup booking ref on mount
  useEffect(() => {
    const lookup = async () => {
      try {
        const res  = await fetch(`${API}/widget/checkin/${encodeURIComponent(bookingRef)}`);
        const data = await res.json();
        if (data.data) {
          setBooking(data.data);
          setStep("verify");
        } else {
          setStep("error");
        }
      } catch {
        setStep("error");
      } finally {
        setLoading(false);
      }
    };
    lookup();
  }, [bookingRef]);

  const handleVerify = async () => {
    if (!booking || !email) return;
    setLoading(true);
    setError("");
    try {
      const res  = await fetch(`${API}/widget/checkin/${encodeURIComponent(bookingRef)}/confirm`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, booking_ref: bookingRef }),
      });
      const data = await res.json();
      if (data.success) {
        setBooking({ ...booking, ...data.checkin_details });
        setStep("done");
      } else {
        setError(data.message ?? "Email address doesn't match. Please try again.");
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading && step === "verify" && !booking) {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Looking up your booking…</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary mx-auto mb-3">
          <Key className="h-7 w-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold">Online Check-in</h1>
        {booking && (
          <p className="text-sm text-muted-foreground mt-1">{booking.property_name}</p>
        )}
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1: Verify identity */}
        {step === "verify" && booking && (
          <motion.div key="verify" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="rounded-2xl bg-white shadow-lg border border-border p-6 space-y-5">
            <div>
              <h2 className="font-semibold text-lg">Welcome, {booking.guest_name.split(" ")[0]}!</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Please confirm your email address to complete check-in.
              </p>
            </div>

            {/* Booking summary */}
            <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <BedDouble className="h-4 w-4 shrink-0" />
                <span>{booking.room_name}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4 shrink-0" />
                <span>{booking.checkin_date} → {booking.checkout_date}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="line-clamp-1">{booking.address}</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Your email address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleVerify()}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-100 px-3 py-2 text-sm text-red-600">
                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}

            <button onClick={handleVerify} disabled={!email || loading}
              className="w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-white hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Complete check-in →"}
            </button>
          </motion.div>
        )}

        {/* Step 2: Check-in confirmed */}
        {step === "done" && booking && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl bg-white shadow-lg border border-border p-6 space-y-5">
            <div className="text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-3" />
              <h2 className="text-xl font-bold">You're checked in!</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Check-in completes at {booking.checkin_time}. Welcome to {booking.property_name}!
              </p>
            </div>

            {/* Access details */}
            {(booking.door_code || booking.wifi_name) && (
              <div className="rounded-xl bg-green-50 border border-green-100 p-4 space-y-3">
                <p className="text-xs font-bold text-green-800 uppercase tracking-wide">Access details</p>
                {booking.door_code && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-green-700">
                      <Key className="h-4 w-4" /> Door code
                    </div>
                    <span className="font-mono text-xl font-bold text-green-800 tracking-widest">
                      {booking.door_code}
                    </span>
                  </div>
                )}
                {booking.wifi_name && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-green-700">WiFi network: <strong>{booking.wifi_name}</strong></p>
                    {booking.wifi_password && (
                      <p className="text-xs text-green-700">Password: <strong className="font-mono">{booking.wifi_password}</strong></p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Check-in instructions */}
            {booking.check_in_instructions && (
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold text-muted-foreground mb-2">Check-in instructions</p>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{booking.check_in_instructions}</p>
              </div>
            )}

            {/* Property details */}
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" />{booking.address}</div>
              <div className="flex items-center gap-2"><Calendar className="h-4 w-4 shrink-0" />Check-out: {booking.checkout_date} at {booking.checkout_time}</div>
              {booking.host_phone && (
                <div className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" />Host: {booking.host_phone}</div>
              )}
            </div>

            <p className="text-center text-xs text-muted-foreground">
              A confirmation has been sent to your email. Enjoy your stay! 🏨
            </p>
          </motion.div>
        )}

        {/* Error state */}
        {step === "error" && (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="rounded-2xl bg-white shadow-lg border border-border p-6 text-center space-y-4">
            <AlertCircle className="h-12 w-12 text-red-400 mx-auto" />
            <h2 className="text-lg font-semibold">Booking not found</h2>
            <p className="text-sm text-muted-foreground">
              We couldn't find booking <strong>{bookingRef}</strong>. Please check your confirmation email or contact the property directly.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
