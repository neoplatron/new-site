import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import BrandLoader from "../../components/admin/BrandLoader";
import SEO from "../../components/SEO";
import { MoqBar, thisMonth, useMoq } from "../../components/partners/Moq";
import { OPEN_ORDER_STATUSES, PARTNER_TYPES, TYPE_META, inr, type PartnerRow } from "../../components/partners/partnerTypes";
import { fetchOrders, type OrderFull } from "../../components/partners/orders";
import { card, ghostBtn } from "../../components/partners/ui";
import { supabase } from "../../integrations/supabase/client";
import type { PartnerSaleRow } from "../../integrations/supabase/types";
import { useProducts } from "../../hooks/useProducts";
import { useRequireRole } from "../../hooks/useRequireRole";
import { downloadCsv } from "../../utils/csv";

type Stock = { partner_id: string; product_id: string; qty: number };

const monthRange = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  const next = mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`;
  return [`${m}-01T00:00:00+05:30`, `${next}-01T00:00:00+05:30`] as const;
};

// Management view of the whole partner network (proposal P1-M7 / P1-M9).
export default function NetworkDashboard() {
  const { role, email, ready } = useRequireRole(["master", "admin"]);
  const [month, setMonth] = useState(thisMonth);
  const [partners, setPartners] = useState<PartnerRow[]>([]);
  const [sales, setSales] = useState<PartnerSaleRow[]>([]);
  const [orders, setOrders] = useState<OrderFull[]>([]);
  const [stock, setStock] = useState<Stock[]>([]);
  const [levels, setLevels] = useState<Record<string, number>>({});
  const [warranties, setWarranties] = useState(0);
  const [loading, setLoading] = useState(true);
  const moq = useMoq(month);
  const { products, nameOf } = useProducts(true);

  useEffect(() => {
    if (!ready) return;
    supabase.from("partners").select("*").then(({ data }) => setPartners((data ?? []) as unknown as PartnerRow[]));
    supabase.from("partner_stock").select("*").then(({ data }) => setStock((data ?? []) as Stock[]));
    supabase.from("partner_type_settings").select("type, default_low_stock").then(({ data }) =>
      setLevels(Object.fromEntries((data ?? []).map((r) => [r.type as string, r.default_low_stock as number]))));
    fetchOrders().then(setOrders).catch(() => setOrders([]));
    supabase.rpc("partner_warranties", { for_partner: null }).then(({ data }) => setWarranties(Array.isArray(data) ? data.length : 0));
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    setLoading(true);
    const [from, to] = monthRange(month);
    supabase.from("partner_sales").select("*").gte("sold_at", from).lt("sold_at", to).limit(5000)
      .then(({ data }) => { setSales((data ?? []) as unknown as PartnerSaleRow[]); setLoading(false); });
  }, [ready, month]);

  const byId = useMemo(() => new Map(partners.map((p) => [p.id, p])), [partners]);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const soldToday = sales.filter((s) => new Date(s.sold_at).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) === today).reduce((n, s) => n + s.quantity, 0);
  const soldMonth = sales.reduce((n, s) => n + s.quantity, 0);
  const openOrders = orders.filter((o) => OPEN_ORDER_STATUSES.includes(o.status));

  const salesByPartner = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of sales) m.set(s.partner_id, (m.get(s.partner_id) ?? 0) + s.quantity);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [sales]);
  const salesByProduct = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of sales) { const k = s.product_id ?? "other"; m.set(k, (m.get(k) ?? 0) + s.quantity); }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [sales]);

  // Low stock: any partner/product at or below its low-stock level, or negative.
  const lowStock = useMemo(() => {
    const rows: { partner: PartnerRow; product_id: string; qty: number; level: number }[] = [];
    for (const s of stock) {
      const p = byId.get(s.partner_id);
      if (!p || p.status !== "active") continue;
      const level = p.low_stock_threshold ?? levels[p.type] ?? 5;
      if (s.qty <= level) rows.push({ partner: p, product_id: s.product_id, qty: s.qty, level });
    }
    return rows.sort((a, b) => a.qty - b.qty);
  }, [stock, byId, levels]);

  const moqRows = useMemo(() => (moq ?? []).filter((r) => r.moq != null && byId.get(r.partner_id)?.status === "active")
    .sort((a, b) => b.pending - a.pending), [moq, byId]);

  const tile = (label: string, value: string | number, to?: string) => {
    const inner = (<><div className="text-xs font-medium text-text-muted dark:text-d-text-muted">{label}</div><div className="text-2xl font-bold tabular-nums mt-1">{value}</div></>);
    return to ? <Link to={to} className={`${card} p-4 hover:border-primary/40 transition`}>{inner}</Link> : <div className={`${card} p-4`}>{inner}</div>;
  };

  const exportAll = () => downloadCsv(`network-report-${month}.csv`, [
    ["Partner", "Type", "State", "Kits sold", "Monthly MOQ", "Kits ordered", "MOQ pending", "Status"],
    ...partners.map((p) => {
      const m = moq?.find((r) => r.partner_id === p.id);
      return [p.business_name, TYPE_META[p.type].label, p.state, sales.filter((s) => s.partner_id === p.id).reduce((n, s) => n + s.quantity, 0), m?.moq ?? "", m?.ordered ?? 0, m?.pending ?? "", p.status];
    }),
  ]);

  if (!ready) return <BrandLoader fullScreen />;

  return (
    <AdminLayout
      role={role} email={email} title="Partner Network"
      actions={<>
        <input type="month" value={month} max={thisMonth()} onChange={(e) => e.target.value && setMonth(e.target.value)} className="h-10 px-3 rounded-lg border border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light text-sm" />
        <button onClick={exportAll} className={ghostBtn} aria-label="Export report"><Download className="w-4 h-4" /></button>
      </>}
    >
      <SEO title="Partner Network - Neoplatron Admin" noindex />
      {loading && partners.length === 0 ? <BrandLoader text="Loading network..." /> : (
        <div className="max-w-6xl space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {PARTNER_TYPES.map((t) => {
              const all = partners.filter((p) => p.type === t);
              return tile(TYPE_META[t].plural, `${all.filter((p) => p.status === "active").length} active / ${all.length}`, "/admin/partners");
            })}
            {tile("Warranty registrations (via partners)", inr(warranties), "/admin/warranty")}
            {tile("Kits sold today", inr(soldToday))}
            {tile(`Kits sold in ${month}`, inr(soldMonth))}
            {tile("Open orders", openOrders.length, "/admin/orders")}
            {tile("Low-stock alerts", lowStock.length)}
          </div>

          <section>
            <h2 className="font-bold mb-3">Monthly MOQ achievement ({month})</h2>
            {moqRows.length === 0 ? <p className="text-sm text-text-muted dark:text-d-text-muted">No partners with a monthly minimum.</p> : (
              <div className={`${card} divide-y divide-border dark:divide-d-border`}>
                {moqRows.map((r) => (
                  <div key={r.partner_id} className="grid sm:grid-cols-[220px_1fr] gap-2 sm:gap-4 p-3 items-center">
                    <div className="text-sm font-medium truncate">{byId.get(r.partner_id)?.business_name}<span className="text-xs text-text-muted ml-2">{TYPE_META[byId.get(r.partner_id)!.type].label}</span></div>
                    <MoqBar row={r} />
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="grid lg:grid-cols-2 gap-6">
            <section>
              <h2 className="font-bold mb-3">Sales by partner ({month})</h2>
              <div className={`${card} divide-y divide-border dark:divide-d-border`}>
                {salesByPartner.length === 0 && <p className="p-4 text-sm text-text-muted dark:text-d-text-muted">No sales recorded this month.</p>}
                {salesByPartner.map(([id, qty]) => (
                  <div key={id} className="flex p-3 text-sm"><span className="flex-1 truncate">{byId.get(id)?.business_name ?? "Unknown"}</span><b className="tabular-nums">{qty}</b></div>
                ))}
              </div>
            </section>
            <section>
              <h2 className="font-bold mb-3">Sales by product ({month})</h2>
              <div className={`${card} divide-y divide-border dark:divide-d-border`}>
                {products.length > 0 && salesByProduct.length === 0 && <p className="p-4 text-sm text-text-muted dark:text-d-text-muted">No sales recorded this month.</p>}
                {salesByProduct.map(([id, qty]) => (
                  <div key={id} className="flex p-3 text-sm"><span className="flex-1">{id === "other" ? "Other / not matched to a kit" : nameOf(id)}</span><b className="tabular-nums">{qty}</b></div>
                ))}
              </div>
            </section>
          </div>

          <section>
            <h2 className="font-bold mb-3">Low stock</h2>
            {lowStock.length === 0 ? <p className="text-sm text-text-muted dark:text-d-text-muted">No partner is running low.</p> : (
              <div className={`${card} divide-y divide-border dark:divide-d-border`}>
                {lowStock.slice(0, 30).map((r, i) => (
                  <div key={i} className="flex gap-3 p-3 text-sm">
                    <span className="flex-1 truncate">{r.partner.business_name}</span>
                    <span className="text-text-muted dark:text-d-text-muted">{nameOf(r.product_id)}</span>
                    <b className={`tabular-nums ${r.qty < 0 ? "text-red-600" : "text-amber-600"}`}>{r.qty}</b>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </AdminLayout>
  );
}
