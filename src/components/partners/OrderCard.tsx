import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import { fmtDateTime } from "../leads/leadTypes";
import { ORDER_STATUSES, ORDER_STATUS_META, type OrderStatus } from "./partnerTypes";
import { orderQty, type OrderFull } from "./orders";
import { badge, card, errMsg, input, primaryBtn } from "./ui";

type Props = {
  order: OrderFull;
  nameOf: (productId: string) => string;
  partnerName?: string;
  // Admins can change the status and add a note; partners only read.
  admin?: boolean;
  // Master only: permanently delete the order.
  canDelete?: boolean;
  onChanged?: () => void;
};

export default function OrderCard({ order, nameOf, partnerName, admin, canDelete, onChanged }: Props) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const meta = ORDER_STATUS_META[order.status];

  const update = async () => {
    if (status === order.status && !note.trim()) return;
    if (status === "delivered" && order.status !== "delivered" && !confirm("Mark as delivered? The kits will be added to this partner's stock.")) return;
    setSaving(true);
    const { error } = await supabase.rpc("set_order_status", { order_id: order.id, new_status: status, note: note.trim() || null });
    setSaving(false);
    if (error) return alert("Could not update: " + errMsg(error));
    setNote("");
    onChanged?.();
  };

  const remove = async () => {
    if (!confirm(`Permanently delete order ${order.order_number}? Stock it added is removed too. This cannot be undone.`)) return;
    const { data, error } = await supabase.from('purchase_orders').delete().eq('id', order.id).select('id');
    if (error || !data?.length) return alert('Could not delete: ' + (error ? errMsg(error) : 'not permitted'));
    onChanged?.();
  };

  return (
    <div className={card}>
      <button onClick={() => setOpen((o) => !o)} className="w-full flex items-center gap-3 p-4 text-left">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-semibold">{order.order_number}</span>
            <span className={`${badge} ${meta.cls}`}>{meta.label}</span>
          </div>
          <div className="text-xs text-text-muted dark:text-d-text-muted mt-1">
            {partnerName && <>{partnerName} · </>}{fmtDateTime(order.created_at)} · {orderQty(order)} kit{orderQty(order) === 1 ? "" : "s"}
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-border dark:border-d-border pt-3">
          <ul className="text-sm space-y-1">
            {order.purchase_order_items.map((i) => (
              <li key={i.product_id} className="flex justify-between"><span>{nameOf(i.product_id)}</span><span className="tabular-nums font-medium">× {i.quantity}</span></li>
            ))}
          </ul>
          {order.notes && <p className="text-sm text-text-muted dark:text-d-text-muted">Note: {order.notes}</p>}
          <ol className="text-xs space-y-1.5 border-l-2 border-border dark:border-d-border pl-3">
            {[...order.purchase_order_events].sort((a, b) => a.created_at.localeCompare(b.created_at)).map((e) => (
              <li key={e.id}>
                <span className="font-medium capitalize">{e.status ?? "Note"}</span> · {fmtDateTime(e.created_at)}
                {admin && e.created_by_email && <> · {e.created_by_email}</>}
                {e.note && <div className="text-text-muted dark:text-d-text-muted">{e.note}</div>}
              </li>
            ))}
          </ol>
          {admin && (
            <div className="flex flex-wrap gap-2 pt-1">
              <select className={`${input} !w-auto`} value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>)}
              </select>
              <input className={`${input} flex-1 min-w-[160px]`} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
              <button onClick={update} disabled={saving} className={primaryBtn}>Update</button>
              {canDelete && <button onClick={remove} className="h-10 px-3 text-sm text-red-500 hover:underline">Delete order</button>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
