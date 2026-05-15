"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, Plus, Pencil, Trash2, BedDouble, MapPin, Globe, ChevronRight } from "lucide-react";
import { useApi, useApiMutation } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

const PROPERTY_TYPES = ["hotel","villa","apartment","hostel","resort","guesthouse"];

function PropertyForm({ property, onSave, onCancel }: { property?: any; onSave: () => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    title: property?.title ?? "",
    type: property?.type ?? "hotel",
    address: property?.address ?? "",
    city: property?.city ?? "",
    country: property?.country ?? "",
    currency: property?.currency ?? "USD",
    check_in_time: property?.check_in_time ?? "14:00",
    check_out_time: property?.check_out_time ?? "11:00",
    cancellation_policy: property?.cancellation_policy ?? "moderate",
    description: property?.description ?? "",
  });

  const { mutate: create, loading: creating } = useApiMutation("/properties", "POST");
  const { mutate: update, loading: updating } = useApiMutation(property ? `/properties/${property.id}` : "", "PUT");

  const handleSave = async () => {
    try {
      if (property) await update(form);
      else await create(form);
      onSave();
    } catch {}
  };

  const f = (k: string, label: string, type = "text", opts?: string[]) => (
    <div key={k}>
      <label className="text-xs font-medium text-muted-foreground block mb-1">{label}</label>
      {opts ? (
        <select value={(form as any)[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
          {opts.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase()+o.slice(1)}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea value={(form as any)[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} rows={3}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none resize-none" />
      ) : (
        <input type={type} value={(form as any)[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none" />
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {f("title", "Property name")}
        {f("type", "Type", "text", PROPERTY_TYPES)}
      </div>
      {f("description", "Description", "textarea")}
      {f("address", "Street address")}
      <div className="grid grid-cols-2 gap-3">
        {f("city", "City")}
        {f("country", "Country")}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {f("currency", "Currency", "text", ["USD","EUR","GBP","LKR","AUD","SGD","AED","INR"])}
        {f("check_in_time",  "Check-in time",  "time")}
        {f("check_out_time", "Check-out time", "time")}
      </div>
      {f("cancellation_policy", "Cancellation policy", "text", ["flexible","moderate","strict","super_strict"])}

      <div className="flex gap-2 pt-2">
        <button onClick={onCancel} className="flex-1 rounded-lg border border-border py-2.5 text-sm hover:bg-muted transition-colors">Cancel</button>
        <button onClick={handleSave} disabled={!form.title || creating || updating}
          className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50">
          {creating||updating ? "Saving…" : property ? "Update property" : "Create property"}
        </button>
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  const { data, refetch }          = useApi("/properties");
  const { mutate: del }            = useApiMutation("", "DELETE");
  const [showForm, setShowForm]    = useState(false);
  const [editing, setEditing]      = useState<any>(null);

  const properties = (data as any)?.data ?? [];

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this property?")) return;
    try { await del({}, `/properties/${id}`); refetch(); }
    catch (e: any) { alert(e?.data?.message ?? "Cannot delete — check for active bookings."); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Properties</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage your properties and rooms</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Add property
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}
            className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold mb-4">{editing ? "Edit property" : "New property"}</h2>
            <PropertyForm property={editing} onSave={() => { setShowForm(false); setEditing(null); refetch(); }} onCancel={() => setShowForm(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-3">
        {properties.length === 0 && (
          <div className="rounded-xl border border-dashed border-border py-16 text-center">
            <Building2 className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm font-medium">No properties yet</p>
            <p className="text-xs text-muted-foreground mt-1">Add your first property to get started</p>
          </div>
        )}
        {properties.map((prop: any) => (
          <motion.div key={prop.id} layout className="rounded-xl border border-border bg-card p-5 flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium">{prop.title}</h3>
                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium",
                  prop.status==="active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500")}>
                  {prop.status}
                </span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground capitalize">{prop.type}</span>
              </div>
              <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{prop.city}, {prop.country}</span>
                <span className="flex items-center gap-1"><BedDouble className="h-3 w-3" />{prop.room_count ?? 0} rooms</span>
                <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{prop.currency}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a href={`/dashboard/rooms?property=${prop.id}`}
                className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-muted transition-colors">
                Rooms <ChevronRight className="h-3 w-3" />
              </a>
              <button onClick={() => { setEditing(prop); setShowForm(true); }}
                className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
              <button onClick={() => handleDelete(prop.id)}
                className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors">
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
