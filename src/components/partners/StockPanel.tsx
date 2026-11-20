import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import type { StockKind, StockMovementRow } from "../../integrations/supabase/types";
import { useProducts } from "../../hooks/useProducts";
import BrandLoader from "../admin/BrandLoader";
import { fmtDateTime } from "../leads/leadTypes";
import { badge, errMsg, input, label, primaryBtn } from "./ui";

const KIND_LABEL: Record<StockKind, string> = {
  opening: "Opening stock", order_delivered: "Order delivered", sale: "Sale", adjustment: "Adjustment", return: "Return",
};

// canDeleteAny (master): remove any row, including those written by sales and delivered orders.
type Props = { partnerId: string; lowStock: number; admin?: boolean; canDeleteAny?: boolean };

// Current stock per kit (sum of movements) plus the movement history.
export default function StockPanel({ partnerId, lowStock, admin, canDeleteAny }: Props) {
  const { products, nameOf } = useProducts(true);
  const [moves, setMoves] = useState<StockMovementRow[] | null>(null);
  const [f, setF] = useState({ product_id: "", kind: "opening" as "opening" | "adjustment" | "return", qty: "", note: "", sign: "1" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("stock_movements").select("*").eq("partner_id", partnerId).order("created_at", { ascending: false }).limit(1000);
    if (error) { alert("Could not load stock: " + errMsg(error)); setMoves([]); return; }
    setMoves((data ?? []) as unknown as StockMovementRow[]);
  }, [partnerId]);
  useEffect(() => { load(); }, [load]);

  if (!moves) return <BrandLoader text="Loading stock..." />;

  const stock = new Map<string, number>();
  for (const m of moves) stock.set(m.product_id, (stock.get(m.product_id) ?? 0) + m.qty);
  const active = products.filter((p) => p.active || stock.has(p.id));

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(f.qty);
    if (!f.product_id || !(n > 0)) return alert("Choose a kit and enter a quantity above zero.");
    // Opening stock and returns add; adjustments can add or remove.
    const qty = f.kind === "adjustment" && f.sign === "-1" ? -n : n;
    setSaving(true);
    const { error } = await supabase.from("stock_movements").insert({ partner_id: partnerId, product_id: f.product_id, qty, kind: f.kind, note: f.note.trim() || null });
    setSaving(false);
    if (error) return alert("Could not save: " + errMsg(error));
    setF((x) => ({ ...x, qty: "", note: "" }));
    load();
  };

  const removeManual = async (m: StockMovementRow) => {
    if (!confirm(["opening", "adjustment", "return"].includes(m.kind) ? "Remove this entry?" : "This row came from a sale or a delivered order. Removing it changes the stock count but not the sale or order itself. Remove it?")) return;
    const { error } = await supabase.from("stock_movements").delete().eq("id", m.id);
    if (error) return alert("Could not remove: " + errMsg(error));
    load();
  };

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-3">
        {active.map((p) => {
          const q = stock.get(p.id) ?? 0;
          const low = q <= lowStock;
          return (
            <div key={p.id} className={`rounded-2xl border p-4 ${q < 0 ? "border-red-400/60 bg-red-500/5" : low ? "border-amber-400/60 bg-amber-500/5" : "border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light"}`}>
              <div className="text-xs font-medium text-text-muted dark:text-d-text-muted">{p.name}</div>
              <div className={`text-3xl font-bold tabular-nums mt-1 ${q < 0 ? "text-red-600" : ""}`}>{q}</div>
              {q < 0 ? <div className="text-xs text-red-600 mt-1">Negative: opening stock not recorded</div>
                : low ? <div className="text-xs text-amber-600 mt-1">Low stock (level {lowStock})</div>
                : <div className="text-xs text-text-muted dark:text-d-text-muted mt-1">kits in stock</div>}
            </div>
          );
        })}
      </div>

      {admin && (
        <form onSubmit={add} className="rounded-2xl border border-border dark:border-d-border p-4 space-y-3">
          <h3 className="font-semibold text-sm">Add opening stock or adjust</h3>
          <div className="grid sm:grid-cols-5 gap-2">
            <select className={input} value={f.product_id} onChange={(e) => setF({ ...f, product_id: e.target.value })}>
              <option value="">Kit</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select className={input} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as typeof f.kind })}>
              <option value="opening">Opening stock</option>
              <option value="adjustment">Adjustment</option>
              <option value="return">Return</option>
            </select>
            <select className={input} value={f.sign} disabled={f.kind !== "adjustment"} onChange={(e) => setF({ ...f, sign: e.target.value })}>
              <option value="1">Add</option>
              <option value="-1">Remove</option>
            </select>
            <input className={input} inputMode="numeric" placeholder="Qty" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value.replace(/\D/g, "") })} />
            <input className={input} placeholder="Note" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
          </div>
          <label className={`${label} !mb-0`}>Sales and delivered orders update stock automatically; use this only for stock that is not tracked otherwise.</label>
          <button className={primaryBtn} disabled={saving}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save entry"}</button>
        </form>
      )}

      <div>
        <h3 className="font-semibold text-sm mb-2">Stock movement</h3>
        {moves.length === 0 ? <p className="text-sm text-text-muted dark:text-d-text-muted">No stock movement yet.</p> : (
          <div className="overflow-x-auto rounded-xl border border-border dark:border-d-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-bg dark:bg-d-bg text-text-muted">
                <tr>{["Date", "Kit", "Type", "Qty", "Note", ""].map((h, i) => <th key={i} className="p-3 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border dark:divide-d-border">
                {moves.map((m) => (
                  <tr key={m.id}>
                    <td className="p-3 whitespace-nowrap">{fmtDateTime(m.created_at)}</td>
                    <td className="p-3">{nameOf(m.product_id)}</td>
                    <td className="p-3"><span className={`${badge} border-border dark:border-d-border`}>{KIND_LABEL[m.kind]}</span></td>
                    <td className={`p-3 tabular-nums font-medium ${m.qty < 0 ? "text-red-600" : "text-emerald-600"}`}>{m.qty > 0 ? "+" : ""}{m.qty}</td>
                    <td className="p-3 text-text-muted dark:text-d-text-muted">{m.note ?? ""}</td>
                    <td className="p-3">{((admin && ["opening", "adjustment", "return"].includes(m.kind)) || canDeleteAny) && <button onClick={() => removeManual(m)} className="text-xs text-red-500 hover:underline">Remove</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
