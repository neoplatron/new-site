import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Plus, RefreshCw, Search } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import BrandLoader from "../../components/admin/BrandLoader";
import SEO from "../../components/SEO";
import PartnerDrawer, { type DrawerTab } from "../../components/partners/PartnerDrawer";
import { MoqBar, thisMonth, useMoq } from "../../components/partners/Moq";
import OrdersPanel from "../../components/partners/OrdersPanel";
import SalesPanel from "../../components/partners/SalesPanel";
import StockPanel from "../../components/partners/StockPanel";
import PartnerForm from "../../components/partners/PartnerForm";
import { PARTNER_TYPES, TYPE_META, type PartnerRow, type PartnerTypeSettingsRow } from "../../components/partners/partnerTypes";
import { badge, ghostBtn, input, primaryBtn } from "../../components/partners/ui";
import { supabase } from "../../integrations/supabase/client";
import { useRequireRole } from "../../hooks/useRequireRole";
import { INDIAN_STATES } from "../../data/indianStates";
import { downloadCsv } from "../../utils/csv";
import { waLink } from "../../components/leads/leadTypes";

function MoqTab({ partner }: { partner: PartnerRow }) {
  const [month, setMonth] = useState(thisMonth);
  const rows = useMoq(month);
  return (
    <div className="space-y-3 max-w-lg">
      <input type="month" value={month} max={thisMonth()} onChange={(e) => e.target.value && setMonth(e.target.value)} className="h-10 px-3 rounded-lg border border-border dark:border-d-border bg-bg dark:bg-d-bg text-sm" />
      {rows ? <MoqBar row={rows.find((r) => r.partner_id === partner.id)} month={month} /> : <p className="text-sm">Loading…</p>}
      <p className="text-xs text-text-muted dark:text-d-text-muted">Counts kits on purchase orders created in the month, excluding cancelled orders.</p>
    </div>
  );
}

export default function Partners() {
  const { role, email, ready } = useRequireRole(["master", "admin"]);
  const [partners, setPartners] = useState<PartnerRow[]>([]);
  const [settings, setSettings] = useState<PartnerTypeSettingsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [state, setState] = useState("");
  const [status, setStatus] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [p, s] = await Promise.all([
      supabase.from("partners").select("*").order("created_at", { ascending: false }),
      supabase.from("partner_type_settings").select("*"),
    ]);
    if (p.error) alert("Could not load partners: " + p.error.message);
    setPartners((p.data ?? []) as unknown as PartnerRow[]);
    setSettings((s.data ?? []) as unknown as PartnerTypeSettingsRow[]);
    setLoading(false);
  }, []);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return partners.filter((p) =>
      (!type || p.type === type) && (!state || p.state === state) && (!status || p.status === status) &&
      (!s || [p.business_name, p.contact_person, p.mobile, p.email, p.city, p.seller_code].some((v) => v?.toLowerCase().includes(s))));
  }, [partners, q, type, state, status]);

  const counts = useMemo(() => PARTNER_TYPES.map((t) => ({
    t, active: partners.filter((p) => p.type === t && p.status === "active").length, total: partners.filter((p) => p.type === t).length,
  })), [partners]);

  const upsert = (p: PartnerRow) => setPartners((prev) => prev.some((x) => x.id === p.id) ? prev.map((x) => (x.id === p.id ? p : x)) : [p, ...prev]);
  const open = partners.find((p) => p.id === openId) ?? null;
  const parentName = (id: string | null) => partners.find((p) => p.id === id)?.business_name;

  const exportCsv = () => downloadCsv(`partners-${new Date().toISOString().slice(0, 10)}.csv`, [
    ["Type", "Business", "Contact", "Mobile", "Email", "City", "State", "GST", "Seller code", "Distributor", "Status", "Has login"],
    ...shown.map((p) => [TYPE_META[p.type].label, p.business_name, p.contact_person, p.mobile, p.email, p.city, p.state, p.gst_number, p.seller_code, parentName(p.parent_id), p.status, p.user_id ? "Yes" : "No"]),
  ]);

  const extraTabs = (st: PartnerTypeSettingsRow[]): DrawerTab[] => [
    { id: "stock", label: "Stock", render: (p) => <StockPanel key={p.id} partnerId={p.id} lowStock={p.low_stock_threshold ?? st.find((x) => x.type === p.type)?.default_low_stock ?? 5} admin canDeleteAny={role === "master"} /> },
    { id: "sales", label: "Sales", render: (p) => <SalesPanel key={p.id} partnerId={p.id} recordFor={p.id} canExport canDelete /> },
    { id: "orders", label: "Orders", render: (p) => <OrdersPanel key={p.id} partnerId={p.id} createFor={p.status === "active" ? p.id : undefined} admin canDelete={role === "master"} showStatusFilter /> },
    { id: "moq", label: "MOQ", render: (p) => <MoqTab key={p.id} partner={p} /> },
  ];

  if (!ready) return <BrandLoader fullScreen />;

  return (
    <AdminLayout
      role={role} email={email} title="Dealers & Partners"
      actions={
        <>
          <button onClick={load} className={ghostBtn} aria-label="Refresh"><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /></button>
          <button onClick={exportCsv} className={ghostBtn} aria-label="Export CSV"><Download className="w-4 h-4" /></button>
          <button onClick={() => setAdding(true)} className={primaryBtn}><Plus className="w-4 h-4" /><span className="hidden sm:inline">Add partner</span></button>
        </>
      }
    >
      <SEO title="Partners - Neoplatron Admin" noindex />
      <div className="max-w-6xl space-y-5">
        <div className="grid grid-cols-3 gap-3">
          {counts.map(({ t, active, total }) => (
            <button key={t} onClick={() => setType(type === t ? "" : t)}
              className={`text-left rounded-2xl border p-4 shadow-sm transition ${type === t ? "border-primary bg-primary/5" : "border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light hover:border-primary/40"}`}>
              <div className="text-xs font-medium text-text-muted dark:text-d-text-muted">{TYPE_META[t].plural}</div>
              <div className="text-2xl font-bold tabular-nums mt-1">{total}</div>
              <div className="text-xs text-text-muted dark:text-d-text-muted">{active} active</div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input className={`${input} pl-9`} placeholder="Search name, mobile, city, seller code" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className={`${input} !w-auto`} value={state} onChange={(e) => setState(e.target.value)}>
            <option value="">All states</option>
            {[...INDIAN_STATES].sort().map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className={`${input} !w-auto`} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading && partners.length === 0 ? <BrandLoader text="Loading partners..." /> : (
          <div className="rounded-2xl border border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-bg dark:bg-d-bg text-text-muted">
                  <tr>{["Partner", "Type", "Location", "Contact", "Seller code", "Login", "Status"].map((h) => <th key={h} className="p-3 font-medium whitespace-nowrap">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border dark:divide-d-border">
                  {shown.map((p) => (
                    <tr key={p.id} onClick={() => setOpenId(p.id)} className="cursor-pointer hover:bg-bg/60 dark:hover:bg-d-bg/60">
                      <td className="p-3"><div className="font-medium">{p.business_name}</div>{p.parent_id && <div className="text-xs text-text-muted">Under {parentName(p.parent_id)}</div>}</td>
                      <td className="p-3"><span className={`${badge} ${TYPE_META[p.type].cls}`}>{TYPE_META[p.type].label}</span></td>
                      <td className="p-3 whitespace-nowrap">{[p.city, p.state].filter(Boolean).join(", ") || "—"}</td>
                      <td className="p-3 whitespace-nowrap">
                        {p.mobile ? <a href={waLink(p.mobile)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-primary">{p.mobile}</a> : "—"}
                        {p.contact_person && <div className="text-xs text-text-muted">{p.contact_person}</div>}
                      </td>
                      <td className="p-3 font-mono text-xs">{p.seller_code}</td>
                      <td className="p-3">{p.user_id ? <span className="text-emerald-600">Yes</span> : <span className="text-text-muted">No</span>}</td>
                      <td className="p-3 capitalize">{p.status}</td>
                    </tr>
                  ))}
                  {shown.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-text-muted">No partners match.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {open && (
        <PartnerDrawer
          partner={open} partners={partners} settings={settings} canDelete={role === "master"}
          extraTabs={extraTabs(settings)}
          onChanged={upsert} onClose={() => setOpenId(null)}
          onDeleted={(id) => { setPartners((prev) => prev.filter((p) => p.id !== id)); setOpenId(null); }}
        />
      )}

      {adding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setAdding(false)}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-bg-light dark:bg-d-bg-light p-5 sm:p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">Add partner</h2>
            <PartnerForm distributors={partners.filter((p) => p.type === "distributor")} onSaved={(p) => { upsert(p); setAdding(false); setOpenId(p.id); }} />
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
