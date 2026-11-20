import { useState } from "react";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import { useProducts } from "../../hooks/useProducts";
import { errMsg, ghostBtn, input, label, primaryBtn } from "./ui";

type Line = { product_id: string; quantity: string };

type Props = {
  // Admins can place an order for a partner; partners leave this out and order for themselves.
  forPartner?: string;
  // "Ordered 20 of 35 this month" style hint for the MOQ.
  moqHint?: string;
  onClose: () => void;
  onCreated: () => void;
};

export default function NewOrderModal({ forPartner, moqHint, onClose, onCreated }: Props) {
  const { products } = useProducts();
  const [lines, setLines] = useState<Line[]>([{ product_id: "", quantity: "" }]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setLine = (i: number, patch: Partial<Line>) => setLines((l) => l.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const total = lines.reduce((n, l) => n + (Number(l.quantity) || 0), 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const items = lines.filter((l) => l.product_id || l.quantity).map((l) => ({ product_id: l.product_id, quantity: Number(l.quantity) }));
    if (items.length === 0 || items.some((i) => !i.product_id || !(i.quantity > 0))) return setError("Choose a product and a quantity for every line.");
    setSaving(true);
    const { error: err } = await supabase.rpc("create_purchase_order", { items, notes: notes.trim() || null, for_partner: forPartner ?? null });
    setSaving(false);
    if (err) return setError(errMsg(err));
    onCreated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-bg-light dark:bg-d-bg-light p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center">
          <h2 className="text-lg font-bold flex-1">New purchase order</h2>
          <button type="button" onClick={onClose} aria-label="Close"><X className="w-5 h-5" /></button>
        </div>
        {moqHint && <p className="text-sm rounded-lg bg-primary/10 text-primary px-3 py-2">{moqHint}</p>}
        <div className="space-y-2">
          {lines.map((l, i) => (
            <div key={i} className="flex gap-2">
              <select className={input} value={l.product_id} onChange={(e) => setLine(i, { product_id: e.target.value })}>
                <option value="">Select kit</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input className={`${input} !w-24`} inputMode="numeric" placeholder="Qty" value={l.quantity} onChange={(e) => setLine(i, { quantity: e.target.value.replace(/\D/g, "") })} />
              {lines.length > 1 && (
                <button type="button" className={ghostBtn} onClick={() => setLines((x) => x.filter((_, j) => j !== i))} aria-label="Remove line"><Trash2 className="w-4 h-4" /></button>
              )}
            </div>
          ))}
          <button type="button" className={ghostBtn} onClick={() => setLines((l) => [...l, { product_id: "", quantity: "" }])}><Plus className="w-4 h-4" />Add another kit</button>
        </div>
        <div>
          <label className={label}>Note (optional, e.g. extra quantity above MOQ)</label>
          <textarea className={`${input} h-20 py-2`} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="text-sm text-text-muted dark:text-d-text-muted">Total: <b className="text-text dark:text-d-text">{total}</b> kits</div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={saving} className={`${primaryBtn} w-full`}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit order"}</button>
      </form>
    </div>
  );
}
