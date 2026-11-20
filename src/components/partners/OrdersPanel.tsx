import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useProducts } from "../../hooks/useProducts";
import BrandLoader from "../admin/BrandLoader";
import NewOrderModal from "./NewOrderModal";
import OrderCard from "./OrderCard";
import { fetchOrders, type OrderFull } from "./orders";
import { ORDER_STATUSES, ORDER_STATUS_META } from "./partnerTypes";
import { errMsg, input, primaryBtn } from "./ui";

type Props = {
  partnerId?: string;
  // Show "New order" for this partner (partners: themselves; admins: the partner being viewed).
  createFor?: string;
  admin?: boolean;
  canDelete?: boolean;
  moqHint?: string;
  partnerName?: (id: string) => string | undefined;
  showStatusFilter?: boolean;
};

export default function OrdersPanel({ partnerId, createFor, admin, canDelete, moqHint, partnerName, showStatusFilter }: Props) {
  const [orders, setOrders] = useState<OrderFull[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [status, setStatus] = useState("");
  const { nameOf } = useProducts(true);

  const load = useCallback(async () => {
    try { setOrders(await fetchOrders(partnerId)); } catch (e) { alert("Could not load orders: " + errMsg(e)); setOrders([]); }
  }, [partnerId]);
  useEffect(() => { load(); }, [load]);

  if (!orders) return <BrandLoader text="Loading orders..." />;
  const shown = orders.filter((o) => !status || o.status === status);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {showStatusFilter && (
          <select className={`${input} !w-auto`} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>)}
          </select>
        )}
        <span className="text-sm text-text-muted dark:text-d-text-muted">{shown.length} order{shown.length === 1 ? "" : "s"}</span>
        {createFor && <button className={`${primaryBtn} ml-auto`} onClick={() => setAdding(true)}><Plus className="w-4 h-4" />New order</button>}
      </div>
      {shown.length === 0 ? <p className="text-sm text-text-muted dark:text-d-text-muted py-8 text-center">No orders yet.</p> : (
        <div className="space-y-2">
          {shown.map((o) => <OrderCard key={o.id} order={o} nameOf={nameOf} admin={admin} canDelete={canDelete} partnerName={!partnerId ? partnerName?.(o.partner_id) : undefined} onChanged={load} />)}
        </div>
      )}
      {adding && createFor && (
        <NewOrderModal forPartner={admin ? createFor : undefined} moqHint={moqHint} onClose={() => setAdding(false)} onCreated={() => { setAdding(false); load(); }} />
      )}
    </div>
  );
}
