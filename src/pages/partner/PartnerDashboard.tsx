import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PartnerPage from "../../components/partner/PartnerPage";
import { MoqBar, thisMonth, useMoq } from "../../components/partners/Moq";
import { ORDER_STATUS_META, OPEN_ORDER_STATUSES, portalBase, type PartnerType } from "../../components/partners/partnerTypes";
import { fetchOrders, orderQty, type OrderFull } from "../../components/partners/orders";
import { card, badge } from "../../components/partners/ui";
import { fmtDateTime } from "../../components/leads/leadTypes";
import { supabase } from "../../integrations/supabase/client";
import { useProducts } from "../../hooks/useProducts";
import type { PartnerCtx } from "../../components/partner/PartnerPage";

function Body({ me, can }: PartnerCtx) {
  const pid = me.partner.id;
  const base = portalBase(me.partner.type);
  const month = thisMonth();
  const moqRows = useMoq(month);
  const { products } = useProducts(true);
  const [stock, setStock] = useState<{ product_id: string; qty: number }[] | null>(null);
  const [orders, setOrders] = useState<OrderFull[] | null>(null);
  const [sold, setSold] = useState<number | null>(null);
  const [warranties, setWarranties] = useState<number | null>(null);

  useEffect(() => {
    if (can("stock.view")) supabase.from("partner_stock").select("product_id, qty").eq("partner_id", pid).then(({ data }) => setStock((data ?? []) as { product_id: string; qty: number }[]));
    if (can("orders.view")) fetchOrders(pid).then(setOrders).catch(() => setOrders([]));
    if (can("sales.view")) {
      supabase.from("partner_sales").select("quantity").eq("partner_id", pid).gte("sold_at", `${month}-01T00:00:00+05:30`)
        .then(({ data }) => setSold((data ?? []).reduce((n, r) => n + (r.quantity as number), 0)));
    }
    if (can("warranty.view")) supabase.rpc("partner_warranties", { for_partner: null }).then(({ data }) => setWarranties(Array.isArray(data) ? data.length : 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pid]);

  const stockOf = (id: string) => stock?.find((s) => s.product_id === id)?.qty ?? 0;
  const open = orders?.filter((o) => OPEN_ORDER_STATUSES.includes(o.status)).length;
  const tile = (label: string, value: number | null | undefined, to?: string) => (
    <Link to={to ?? "#"} className={`${card} p-4 hover:border-primary/40 transition`}>
      <div className="text-xs font-medium text-text-muted dark:text-d-text-muted">{label}</div>
      <div className="text-2xl font-bold tabular-nums mt-1">{value ?? "…"}</div>
    </Link>
  );

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <div className="text-lg font-bold">Welcome, {me.partner.contact_person || me.partner.business_name}</div>
        {me.parent_name && <div className="text-sm text-text-muted dark:text-d-text-muted">Linked distributor: {me.parent_name}</div>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {can("sales.view") && tile("Kits sold this month", sold, `${base}/sales`)}
        {can("orders.view") && tile("Open orders", open, `${base}/orders`)}
        {can("warranty.view") && tile("Warranty registrations", warranties, `${base}/warranty`)}
        {can("stock.view") && tile("Kits in stock", stock ? stock.reduce((n, s) => n + s.qty, 0) : null, `${base}/stock`)}
      </div>

      {can("moq.view") && (
        <section className={`${card} p-5 space-y-2`}>
          <h2 className="font-bold">Monthly minimum order ({month})</h2>
          {moqRows ? <MoqBar row={moqRows.find((r) => r.partner_id === pid)} month={month} /> : <p className="text-sm">Loading…</p>}
          {can("orders.create") && <Link to={`${base}/orders`} className="inline-block text-sm text-primary hover:underline">Place an order</Link>}
        </section>
      )}

      {can("stock.view") && stock && (
        <section>
          <h2 className="font-bold mb-2">Stock</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {products.filter((p) => p.active).map((p) => {
              const q = stockOf(p.id);
              return (
                <div key={p.id} className={`${card} p-4 ${q <= me.low_stock ? "border-amber-400/60" : ""}`}>
                  <div className="text-xs text-text-muted dark:text-d-text-muted">{p.name}</div>
                  <div className={`text-2xl font-bold tabular-nums ${q < 0 ? "text-red-600" : ""}`}>{q}</div>
                  {q <= me.low_stock && <div className="text-xs text-amber-600">Running low, consider ordering</div>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {can("orders.view") && orders && orders.length > 0 && (
        <section>
          <h2 className="font-bold mb-2">Recent orders</h2>
          <div className={`${card} divide-y divide-border dark:divide-d-border`}>
            {orders.slice(0, 5).map((o) => (
              <div key={o.id} className="flex items-center gap-3 p-3 text-sm">
                <span className="font-mono font-semibold">{o.order_number}</span>
                <span className={`${badge} ${ORDER_STATUS_META[o.status].cls}`}>{ORDER_STATUS_META[o.status].label}</span>
                <span className="ml-auto text-text-muted dark:text-d-text-muted">{orderQty(o)} kits · {fmtDateTime(o.created_at)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function PartnerDashboard({ portal }: { portal: PartnerType }) {
  return <PartnerPage portal={portal} title="Dashboard">{(ctx) => <Body {...ctx} />}</PartnerPage>;
}
