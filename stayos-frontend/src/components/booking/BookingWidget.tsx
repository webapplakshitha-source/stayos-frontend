"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, Users, Tag, CreditCard, CheckCircle, Loader2, ChevronRight } from "lucide-react";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";

interface Props {
  propertySlug: string;
  primaryColor?: string;
  locale?: string;
  currency?: string;
}

type Step = "search" | "rooms" | "details" | "payment" | "confirmation";

export function BookingWidget({ propertySlug, primaryColor = "#3b82f6", locale = "en", currency = "USD" }: Props) {
  const [step,     setStep]     = useState<Step>("search");
  const [checkin,  setCheckin]  = useState("");
  const [checkout, setCheckout] = useState("");
  const [adults,   setAdults]   = useState(2);
  const [children, setChildren] = useState(0);
  const [promo,    setPromo]    = useState("");
  const [rooms,    setRooms]    = useState<any[]>([]);
  const [room,     setRoom]     = useState<any>(null);
  const [pricing,  setPricing]  = useState<any>(null);
  const [guest,    setGuest]    = useState({ first_name: "", last_name: "", email: "", phone: "", whatsapp: "" });
  const [loading,  setLoading]  = useState(false);
  const [booking,  setBooking]  = useState<any>(null);
  const [error,    setError]    = useState("");

  const searchRooms = async () => {
    if (!checkin || !checkout) return;
    setLoading(true);
    setError("");
    try {
      const data = await api.get<any>(`/widget/${propertySlug}/rooms`, {
        checkin_date: checkin, checkout_date: checkout, adults, children,
      });
      setRooms(data.data ?? []);
      setStep("rooms");
    } catch { setError("Failed to load rooms. Please try again."); }
    finally { setLoading(false); }
  };

  const selectRoom = async (r: any) => {
    setRoom(r);
    try {
      const p = await api.get<any>(`/widget/${propertySlug}/rooms`, {
        room_id: r.id, checkin_date: checkin, checkout_date: checkout, adults, children, promo_code: promo
      });
      setPricing(p.pricing);
    } catch {}
    setStep("details");
  };

  const submitBooking = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.post<any>(`/widget/${propertySlug}/book`, {
        room_id: room.id, property_id: room.property_id,
        checkin_date: checkin, checkout_date: checkout, adults, children,
        guest_first_name: guest.first_name, guest_last_name: guest.last_name,
        guest_email: guest.email, guest_phone: guest.phone, guest_whatsapp: guest.whatsapp,
        promo_code: promo || undefined,
      });
      setBooking(data);
      setStep("confirmation");
    } catch (e: any) {
      setError(e?.data?.message ?? "Booking failed. Please try again.");
    } finally { setLoading(false); }
  };

  const nights = checkin && checkout
    ? Math.round((new Date(checkout).getTime() - new Date(checkin).getTime()) / 86400000)
    : 0;

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white shadow-lg overflow-hidden font-sans">
      {/* Steps indicator */}
      <div className="flex border-b border-gray-100">
        {(["search", "rooms", "details", "payment", "confirmation"] as Step[]).map((s, i) => (
          <div
            key={s}
            className={cn(
              "flex-1 py-2 text-center text-[10px] font-medium transition-colors",
              step === s ? "text-white" : "text-gray-400 bg-gray-50",
            )}
            style={step === s ? { backgroundColor: primaryColor } : {}}
          >
            {["Search", "Rooms", "Details", "Pay", "Done"][i]}
          </div>
        ))}
      </div>

      <div className="p-5">
        <AnimatePresence mode="wait">

          {/* Step 1: Search */}
          {step === "search" && (
            <motion.div key="search" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-800">Find your dates</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 font-medium block mb-1">Check-in</label>
                  <input type="date" min={new Date().toISOString().slice(0,10)} value={checkin}
                    onChange={e => setCheckin(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2"
                    style={{ "--tw-ring-color": primaryColor } as any}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 font-medium block mb-1">Check-out</label>
                  <input type="date" min={checkin || new Date().toISOString().slice(0,10)} value={checkout}
                    onChange={e => setCheckout(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Users className="h-4 w-4 text-gray-400" />
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm text-gray-600">Adults</span>
                  <div className="flex items-center gap-2 ml-auto">
                    <button onClick={() => setAdults(a => Math.max(1, a - 1))} className="h-7 w-7 rounded-full border border-gray-200 text-sm hover:bg-gray-50">−</button>
                    <span className="text-sm font-medium w-5 text-center">{adults}</span>
                    <button onClick={() => setAdults(a => a + 1)} className="h-7 w-7 rounded-full border border-gray-200 text-sm hover:bg-gray-50">+</button>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm text-gray-600">Children</span>
                  <div className="flex items-center gap-2 ml-auto">
                    <button onClick={() => setChildren(c => Math.max(0, c - 1))} className="h-7 w-7 rounded-full border border-gray-200 text-sm hover:bg-gray-50">−</button>
                    <span className="text-sm font-medium w-5 text-center">{children}</span>
                    <button onClick={() => setChildren(c => c + 1)} className="h-7 w-7 rounded-full border border-gray-200 text-sm hover:bg-gray-50">+</button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-gray-400" />
                <input placeholder="Promo code (optional)" value={promo} onChange={e => setPromo(e.target.value)}
                  className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none" />
              </div>

              {error && <p className="text-xs text-red-500">{error}</p>}

              <button onClick={searchRooms} disabled={!checkin || !checkout || loading}
                className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ backgroundColor: primaryColor }}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CalendarDays className="h-4 w-4" /> Search rooms</>}
              </button>
            </motion.div>
          )}

          {/* Step 2: Room selection */}
          {step === "rooms" && (
            <motion.div key="rooms" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-800">Available rooms</h2>
                <button onClick={() => setStep("search")} className="text-xs text-gray-500 hover:underline">← Change dates</button>
              </div>
              <p className="text-xs text-gray-500">{checkin} → {checkout} · {nights} nights · {adults + children} guests</p>
              {rooms.length === 0 && <p className="py-6 text-center text-sm text-gray-400">No rooms available for selected dates.</p>}
              {rooms.map((r: any) => (
                <motion.button key={r.id} whileHover={{ y: -1 }}
                  onClick={() => selectRoom(r)}
                  className="w-full rounded-xl border border-gray-200 p-4 text-left hover:border-gray-300 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{r.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{r.max_occupancy} guests · {r.bed_type ?? "Standard bed"} · {r.meal_plan !== "none" ? r.meal_plan : "Room only"}</p>
                      {r.amenities?.slice(0, 3).map((a: string) => (
                        <span key={a} className="mr-1 text-[10px] text-gray-500">✓ {a}</span>
                      ))}
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <p className="text-lg font-semibold text-gray-800">{currency} {r.base_price}</p>
                      <p className="text-[10px] text-gray-400">per night</p>
                      <p className="text-sm font-medium mt-1" style={{ color: primaryColor }}>{currency} {(r.base_price * nights).toLocaleString()}</p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}

          {/* Step 3: Guest details */}
          {step === "details" && (
            <motion.div key="details" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-800">Your details</h2>
              <div className="grid grid-cols-2 gap-3">
                {(["first_name", "last_name"] as const).map(f => (
                  <div key={f}>
                    <label className="text-xs text-gray-500 font-medium block mb-1 capitalize">{f.replace("_", " ")}</label>
                    <input value={guest[f]} onChange={e => setGuest(g => ({ ...g, [f]: e.target.value }))}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none" />
                  </div>
                ))}
              </div>
              {(["email", "phone"] as const).map(f => (
                <div key={f}>
                  <label className="text-xs text-gray-500 font-medium block mb-1 capitalize">{f}</label>
                  <input type={f === "email" ? "email" : "tel"} value={guest[f]} onChange={e => setGuest(g => ({ ...g, [f]: e.target.value }))}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none" />
                </div>
              ))}
              <div>
                <label className="text-xs text-gray-500 font-medium block mb-1">WhatsApp (for booking updates)</label>
                <input type="tel" value={guest.whatsapp} onChange={e => setGuest(g => ({ ...g, whatsapp: e.target.value }))}
                  placeholder="+1 234 567 8900"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none" />
              </div>

              {/* Price summary */}
              {pricing && (
                <div className="rounded-xl bg-gray-50 p-4 space-y-1.5 text-sm">
                  <div className="flex justify-between text-gray-600"><span>{room.name} × {nights} nights</span><span>{currency} {pricing.room_total?.toLocaleString()}</span></div>
                  {pricing.cleaning_fee > 0 && <div className="flex justify-between text-gray-600"><span>Cleaning fee</span><span>{currency} {pricing.cleaning_fee}</span></div>}
                  {pricing.tax_amount > 0 && <div className="flex justify-between text-gray-600"><span>Tax ({pricing.tax_rate}%)</span><span>{currency} {pricing.tax_amount}</span></div>}
                  {pricing.discount_amount > 0 && <div className="flex justify-between text-green-600"><span>Promo discount</span><span>−{currency} {pricing.discount_amount}</span></div>}
                  <div className="flex justify-between font-semibold text-gray-800 border-t border-gray-200 pt-1.5 mt-1.5"><span>Total</span><span>{currency} {pricing.total?.toLocaleString()}</span></div>
                </div>
              )}

              {error && <p className="text-xs text-red-500">{error}</p>}
              <button onClick={submitBooking} disabled={!guest.first_name || !guest.email || loading}
                className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ backgroundColor: primaryColor }}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CreditCard className="h-4 w-4" /> Confirm & Pay</>}
              </button>
            </motion.div>
          )}

          {/* Step 4: Confirmation */}
          {step === "confirmation" && booking && (
            <motion.div key="confirmation" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="py-6 flex flex-col items-center text-center gap-4"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: primaryColor + "20" }}>
                <CheckCircle className="h-8 w-8" style={{ color: primaryColor }} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Booking confirmed!</h2>
                <p className="text-gray-500 text-sm mt-1">Confirmation sent to {guest.email}</p>
              </div>
              <div className="w-full rounded-xl bg-gray-50 p-4 text-sm text-left space-y-2">
                <div className="flex justify-between"><span className="text-gray-500">Reference</span><span className="font-semibold">{booking.booking_ref}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Check-in</span><span>{checkin}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Check-out</span><span>{checkout}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Total paid</span><span className="font-semibold">{currency} {booking.total_amount?.toLocaleString()}</span></div>
              </div>
              {guest.whatsapp && (
                <p className="text-xs text-gray-500">📱 You'll receive a WhatsApp confirmation shortly at {guest.whatsapp}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Shortcode/iframe embed helper ──
export function BookingWidgetEmbed({ propertySlug }: { propertySlug: string }) {
  const embedCode = `<iframe 
  src="https://app.stayos.io/widget/${propertySlug}"
  width="100%" 
  height="600" 
  frameborder="0"
  style="border-radius:16px; max-width:520px;"
></iframe>`;

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground mb-2">Embed code</p>
      <pre className="rounded-lg bg-muted p-3 text-xs overflow-x-auto text-foreground">{embedCode}</pre>
    </div>
  );
}
