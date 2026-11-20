import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import { useProducts } from "../../hooks/useProducts";
import { errMsg, input, label, primaryBtn } from "./ui";

// Local "now" in the format datetime-local inputs expect.
const nowLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

type Props = { partnerId: string; onClose: () => void; onSaved: () => void };

// Records a sale for a partner; stock goes down automatically (database trigger).
export default function SaleModal({ partnerId, onClose, onSaved }: Props) {
  const { products } = useProducts();
  const [f, setF] = useState({
    product_id: "", quantity: "1", sold_at: nowLocal(), invoice_number: "", invoice_date: "",
    customer_name: "", customer_mobile: "", vehicle_number: "", notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const qty = Number(f.quantity);
    if (!f.product_id) return setError("Choose the kit sold.");
    if (!(qty > 0)) return setError("Quantity must be at least 1.");
    if (!f.invoice_number.trim()) return setError("Enter the invoice number.");
    setSaving(true);
    const { error: err } = await supabase.from("partner_sales").insert({
      partner_id: partnerId,
      product_id: f.product_id,
      quantity: qty,
      sold_at: new Date(f.sold_at).toISOString(),
      invoice_number: f.invoice_number.trim(),
      invoice_date: f.invoice_date || f.sold_at.slice(0, 10),
      customer_name: f.customer_name.trim() || null,
      customer_mobile: f.customer_mobile.replace(/[\s-]+/g, "") || null,
      vehicle_number: f.vehicle_number.trim().toUpperCase() || null,
      notes: f.notes.trim() || null,
    });
    setSaving(false);
    if (err) return setError(errMsg(err));
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-bg-light dark:bg-d-bg-light p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center">
          <h2 className="text-lg font-bold flex-1">Record a sale</h2>
          <button type="button" onClick={onClose} aria-label="Close"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={label}>Kit sold *</label>
            <select className={input} value={f.product_id} onChange={(e) => set("product_id", e.target.value)}>
              <option value="">Select kit</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className={label}>Quantity *</label>
            <input className={input} inputMode="numeric" value={f.quantity} onChange={(e) => set("quantity", e.target.value.replace(/\D/g, ""))} />
          </div>
          <div>
            <label className={label}>Sale date and time *</label>
            <input className={input} type="datetime-local" value={f.sold_at} max={nowLocal()} onChange={(e) => set("sold_at", e.target.value)} required />
          </div>
          <div>
            <label className={label}>Invoice number *</label>
            <input className={input} value={f.invoice_number} onChange={(e) => set("invoice_number", e.target.value)} />
          </div>
          <div>
            <label className={label}>Invoice date</label>
            <input className={input} type="date" value={f.invoice_date} onChange={(e) => set("invoice_date", e.target.value)} />
          </div>
          <div>
            <label className={label}>Customer name</label>
            <input className={input} value={f.customer_name} onChange={(e) => set("customer_name", e.target.value)} />
          </div>
          <div>
            <label className={label}>Customer mobile</label>
            <input className={input} inputMode="tel" value={f.customer_mobile} onChange={(e) => set("customer_mobile", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Vehicle number</label>
            <input className={`${input} uppercase`} value={f.vehicle_number} onChange={(e) => set("vehicle_number", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Notes</label>
            <input className={input} value={f.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={saving} className={`${primaryBtn} w-full`}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save sale"}</button>
      </form>
    </div>
  );
}
