"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  BedDouble, Plus, Pencil, Trash2, ChevronDown, ChevronUp,
  DollarSign, Users, Maximize2, Eye
} from "lucide-react";
import { useApi, useApiMutation, useAvailability } from "@/lib/hooks/useApi";
import { cn } from "@/lib/utils";

const ROOM_TYPES = ["standard", "deluxe", "suite", "villa", "dormitory"];
const BED_TYPES  = ["single", "double", "twin", "king", "queen", "bunk"];
const MEAL_PLANS = ["none", "breakfast", "half_board", "full_board", "all_inclusive"];

/* ── Room form ─────────────────────────────────────────── */
function RoomForm({
  propertyId, room, onSave, onCancel,
}: { propertyId: number; room?: any; onSave: () => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    name:          room?.name          ?? "",
    type:          room?.type          ?? "standard",
    description:   room?.description   ?? "",
    max_adults:    room?.max_adults     ?? 2,
    max_children:  room?.max_children   ?? 1,
    max_occupancy: room?.max_occupancy  ?? 3,
    bed_type:      room?.bed_type       ?? "double",
    meal_plan:     room?.meal_plan      ?? "none",
    base_price:    room?.base_price     ?? "",
    weekend_price: room?.weekend_price  ?? "",
    cleaning_fee:  room?.cleaning_fee   ?? 0,
    extra_adult:   room?.extra_adult    ?? 0,
    tax_pct:       room?.tax_pct        ?? 10,
    currency:      room?.currency       ?? "USD",
    qty:           room?.qty            ?? 1,
    size_sqm:      room?.size_sqm       ?? "",
    view:          room?.view           ?? "",
  });

  const { mutate: create, loading: creating } = useApiMutation(`/properties/${propertyId}/rooms`, "POST");
  const { mutate: update, loading: updating } = useApiMutation(room ? `/rooms/${room.id}` : "", "PUT");

  const handleSave = async () => {
    try {
      const payload = { ...form, base_price: Number(form.base_price), tax_pct: Number(form.tax_pct) };
      if (room) await update(payload);
      else await create(payload);
      onSave();
    } catch {}
  };

  const field = (key: string, label: string, type = "text", opts?: string[]) => (
    <div key={key}>
      <label className="text-xs font-medium text-muted-foreground block mb-1">{label}</label>
      {opts ? (
        <select value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none">
          {opts.map(o => <option key={o} value={o}>{o.replace(/_/g, " ")}</option>)}
        </select>
      ) : (
        <input type={type} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none" />
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {field("name",     "Room name")}
        {field("type",     "Room type", "text", ROOM_TYPES)}
        {field("bed_type", "Bed type",  "text", BED_TYPES)}
        {field("meal_plan","Meal plan", "text", MEAL_PLANS)}
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground block mb-1">Description</label>
        <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none resize-none" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {field("max_adults",    "Max adults",    "number")}
        {field("max_children",  "Max children",  "number")}
        {field("max_occupancy", "Max occupancy", "number")}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {field("base_price",    "Base price/night", "number")}
        {field("weekend_price", "Weekend price",    "number")}
        {field("cleaning_fee",  "Cleaning fee",     "number")}
        {field("extra_adult",   "Extra adult fee",  "number")}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {field("tax_pct",  "Tax %", "number")}
        {field("currency", "Currency", "text", ["USD","EUR","GBP","LKR","AUD","SGD","AED","INR"])}
        {field("qty",      "Units (qty)", "number")}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {field("size_sqm", "Size (sqm)", "number")}
        {field("view",     "View type")}
      </div>

      <div className="flex gap-2 pt-1">
        <button onClick={onCancel} className="flex-1 rounded-lg border border-border py-2.5 text-sm hover:bg-muted transition-colors">
          Cancel
        </button>
        <button onClick={handleSave} disabled={!form.name || !form.base_price || creating || updating}
          className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50">
          {creating || updating ? "Saving…" : room ? "Update room" : "Create room"}
        </button>
      </div>
    </div>
  );
}

/* ── Pricing rule form ─────────────────────────────────── */
function PricingRuleForm({ roomId, onSave }: { roomId: number; onSave: () => void }) {
  const [form, setForm] = useState({
    rule_type: "seasonal", label: "", modifier_type: "percent",
    modifier_value: "", date_from: "", date_to: "", min_stay: 1, priority: 10,
  });
  const { mutate, loading } = useApiMutation(`/rooms/${roomId}/pricing-rules`, "POST");

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
      <p className="text-xs font-medium">Add pricing rule</p>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-muted-foreground block mb-0.5">Type</label>
          <select value={form.rule_type} onChange={e => setForm(f => ({ ...f, rule_type: e.target.value }))}
            className="w-full rounded border border-border bg-background px-2 py-1.5 text-xs focus:outline-none">
            {["seasonal","weekend","last_minute","early_bird","los","occupancy"].map(t => (
              <option key={t} value={t}>{t.replace(/_/g, " ")}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-0.5">Label</label>
          <input value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
            placeholder="e.g. Summer peak"
            className="w-full rounded border border-border bg-background px-2 py-1.5 text-xs focus:outline-none" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-0.5">Modifier</label>
          <select value={form.modifier_type} onChange={e => setForm(f => ({ ...f, modifier_type: e.target.value }))}
            className="w-full rounded border border-border bg-background px-2 py-1.5 text-xs focus:outline-none">
            <option value="percent">% change</option>
            <option value="fixed">Fixed amount</option>
          </select>
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-0.5">Value</label>
          <input type="number" value={form.modifier_value} onChange={e => setForm(f => ({ ...f, modifier_value: e.target.value }))}
            placeholder="e.g. 20 for +20%"
            className="w-full rounded border border-border bg-background px-2 py-1.5 text-xs focus:outline-none" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-0.5">From date</label>
          <input type="date" value={form.date_from} onChange={e => setForm(f => ({ ...f, date_from: e.target.value }))}
            className="w-full rounded border border-border bg-background px-2 py-1.5 text-xs focus:outline-none" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-0.5">To date</label>
          <input type="date" value={form.date_to} onChange={e => setForm(f => ({ ...f, date_to: e.target.value }))}
            className="w-full rounded border border-border bg-background px-2 py-1.5 text-xs focus:outline-none" />
        </div>
      </div>
      <button onClick={async () => { await mutate(form); onSave(); }} disabled={loading || !form.modifier_value}
        className="rounded-lg bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
        {loading ? "Adding…" : "Add rule"}
      </button>
    </div>
  );
}

/* ── Room card ─────────────────────────────────────────── */
function RoomCard({ room, onEdit, onDelete, onRefetch }: {
  room: any; onEdit: (r: any) => void; onDelete: (id: number) => void; onRefetch: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const { data: rulesData }     = useApi(expanded ? `/rooms/${room.id}/pricing-rules` : null);
  const rules = (rulesData as any)?.data ?? [];

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-start gap-4 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <BedDouble className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-medium text-sm">{room.name}</h3>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] capitalize">{room.type}</span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] capitalize">{room.bed_type}</span>
            {room.meal_plan !== "none" && (
              <span className="rounded-full bg-blue-100 text-blue-700 px-2 py-0.5 text-[10px] capitalize">{room.meal_plan.replace(/_/g," ")}</span>
            )}
          </div>
          <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1"><Users className="h-3 w-3" />{room.max_occupancy} max</span>
            <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{room.currency} {Number(room.base_price).toLocaleString()}/night</span>
            {room.size_sqm && <span className="flex items-center gap-1"><Maximize2 className="h-3 w-3" />{room.size_sqm} m²</span>}
            <span>Tax: {room.tax_pct}%</span>
            <span>Qty: {room.qty}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button onClick={() => setExpanded(e => !e)}
            className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-muted transition-colors">
            Rules {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
          <button onClick={() => onEdit(room)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          <button onClick={() => onDelete(room.id)} className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors">
            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Expanded: pricing rules */}
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border">
            <div className="p-4 space-y-3">
              <p className="text-xs font-medium text-muted-foreground">Pricing rules ({rules.length})</p>
              {rules.length > 0 && (
                <div className="space-y-1.5">
                  {rules.map((rule: any) => (
                    <div key={rule.id} className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2 text-xs">
                      <div>
                        <span className="font-medium capitalize">{rule.rule_type.replace(/_/g," ")}</span>
                        {rule.label && <span className="text-muted-foreground ml-2">— {rule.label}</span>}
                      </div>
                      <div className="text-right">
                        <span className={cn("font-medium", Number(rule.modifier_value) >= 0 ? "text-green-600" : "text-red-500")}>
                          {Number(rule.modifier_value) > 0 ? "+" : ""}{rule.modifier_value}
                          {rule.modifier_type === "percent" ? "%" : " fixed"}
                        </span>
                        {rule.date_from && <span className="text-muted-foreground ml-2">{rule.date_from} → {rule.date_to}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <PricingRuleForm roomId={room.id} onSave={onRefetch} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Main page ─────────────────────────────────────────── */
export default function RoomsPage() {
  const params      = useSearchParams();
  const propFilter  = params.get("property");

  const { data: propsData }                 = useApi("/properties");
  const [selectedProp, setSelectedProp]     = useState<number | null>(propFilter ? Number(propFilter) : null);
  const { data: roomsData, refetch }        = useApi(selectedProp ? `/properties/${selectedProp}/rooms` : null);
  const { mutate: del }                     = useApiMutation("", "DELETE");
  const [showForm, setShowForm]             = useState(false);
  const [editingRoom, setEditingRoom]       = useState<any>(null);

  const properties = (propsData as any)?.data ?? [];
  const rooms      = (roomsData as any)?.data ?? [];

  useEffect(() => {
    if (!selectedProp && properties.length > 0) setSelectedProp(properties[0].id);
  }, [properties, selectedProp]);

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this room?")) return;
    await del({}, `/rooms/${id}`);
    refetch();
  };

  const selectedPropName = properties.find((p: any) => p.id === selectedProp)?.title;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Rooms</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage rooms, pricing and availability</p>
        </div>
        {selectedProp && (
          <button onClick={() => { setEditingRoom(null); setShowForm(true); }}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" /> Add room
          </button>
        )}
      </div>

      {/* Property selector */}
      {properties.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {properties.map((p: any) => (
            <button key={p.id} onClick={() => { setSelectedProp(p.id); setShowForm(false); }}
              className={cn("rounded-lg border px-3 py-1.5 text-sm transition-colors",
                selectedProp === p.id ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted")}>
              {p.title}
            </button>
          ))}
        </div>
      )}

      {/* No property selected */}
      {!selectedProp && properties.length === 0 && (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <BedDouble className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm font-medium">No properties yet</p>
          <p className="text-xs text-muted-foreground mt-1">
            <a href="/dashboard/properties" className="text-primary hover:underline">Create a property first</a>, then add rooms.
          </p>
        </div>
      )}

      {/* Add / edit form */}
      <AnimatePresence>
        {showForm && selectedProp && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold mb-4">
              {editingRoom ? `Edit — ${editingRoom.name}` : `New room in ${selectedPropName}`}
            </h2>
            <RoomForm propertyId={selectedProp} room={editingRoom}
              onSave={() => { setShowForm(false); setEditingRoom(null); refetch(); }}
              onCancel={() => { setShowForm(false); setEditingRoom(null); }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Room list */}
      {selectedProp && (
        <div className="space-y-3">
          {rooms.length === 0 && !showForm && (
            <div className="rounded-xl border border-dashed border-border py-12 text-center">
              <BedDouble className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No rooms yet. Add your first room above.</p>
            </div>
          )}
          {rooms.map((room: any) => (
            <RoomCard key={room.id} room={room}
              onEdit={r => { setEditingRoom(r); setShowForm(true); }}
              onDelete={handleDelete}
              onRefetch={refetch} />
          ))}
        </div>
      )}
    </div>
  );
}
