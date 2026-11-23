import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Loader2, Handshake, MapPinned, PhoneCall, Receipt, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import { OPEN_ORDER_STATUSES, TYPE_META, PARTNER_TYPES } from "../partners/partnerTypes";
import type { StaffRole } from "../../hooks/useAdminRole";
import DashHero, { heroTile, panel } from "./DashHero";

type Tile = { label: string; value: number | null; to: string };
type Section = { title: string; to: string; tiles: Tile[] };
// Per-section icon + accent so each block is recognisable at a glance.
const META: Record<string, { icon: LucideIcon; chip: string; bar: string }> = {
  "Leads": { icon: PhoneCall, chip: "bg-blue-500/10 text-blue-600 dark:text-blue-400", bar: "from-blue-500 to-blue-400" },
  "Field Sales & Prospects": { icon: MapPinned, chip: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", bar: "from-emerald-500 to-emerald-400" },
  "Dealers & Partners": { icon: Handshake, chip: "bg-purple-500/10 text-purple-600 dark:text-purple-400", bar: "from-purple-500 to-purple-400" },
  "Sales & Orders": { icon: Receipt, chip: "bg-amber-500/10 text-amber-600 dark:text-amber-400", bar: "from-amber-500 to-amber-400" },
  "Warranty": { icon: ShieldCheck, chip: "bg-rose-500/10 text-rose-600 dark:text-rose-400", bar: "from-rose-500 to-rose-400" },
  "Team": { icon: Users, chip: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400", bar: "from-cyan-500 to-cyan-400" },
};
const fmt = (v: number | null) => (v === null ? "–" : v.toLocaleString("en-IN"));

const IST_MONTH_START = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01T00:00:00+05:30`;
};

// Exact row count without downloading the rows.
const count = async (table: string, f?: (q: any) => any): Promise<number | null> => {
  let q: any = supabase.from(table as any).select("*", { count: "exact", head: true });
  if (f) q = f(q);
  const { count: n, error } = await q;
  return error ? null : n ?? 0;
};

// Single-request path (admin_overview migration). Same order as the fallback list below; null when unavailable.
const fromRpc = async (month: string): Promise<(number | null)[] | null> => {
  const { data, error } = await supabase.rpc("admin_overview" as any, { month_start: month });
  if (error || !data) return null;
  const r = data as Record<string, any>;
  return [
    r.leads_total, r.leads_new, r.leads_interested, r.leads_installed,
    r.prospects, r.visits_pending, r.visits_month,
    r.partners_active, r.partners_inactive,
    r.sales_month, r.orders_open, r.orders_total, r.warranty_total, r.warranty_month, r.claims_open, r.timesheet_month, r.team,
    ...PARTNER_TYPES.map((t) => r.partners_by_type?.[t] ?? 0),
  ];
};

// Started by the dashboard page right away so the request runs alongside the role check
// instead of after it. Non-admins just get null back.
let pending: Promise<(number | null)[] | null> | null = null;
export const prefetchOverview = () => {
  if (!pending) {
    pending = fromRpc(IST_MONTH_START()).catch(() => null);
    pending.finally(() => setTimeout(() => { pending = null; }, 2000));
  }
  return pending;
};

// Overview of every admin menu section the role can open (master/admin see all of them).
let cached: Section[] | null = null;

export default function AdminOverview({ role }: { role: StaffRole }) {
  const [sections, setSections] = useState<Section[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    let off = false;
    (async () => {
      const month = IST_MONTH_START();
      const [
        leadsTotal, leadsNew, leadsInterested, leadsInstalled,
        prospects, visitsPending, visitsMonth,
        partnersActive, partnersPending,
        salesMonth, ordersOpen, ordersTotal, warrantyTotal, warrantyMonth, claimsOpen, timesheetMonth, team,
        ...byType
      ] = (await prefetchOverview()) ?? (await Promise.all([
        count("leads"),
        count("leads", (q) => q.eq("status", "new")),
        count("leads", (q) => q.eq("status", "interested")),
        count("leads", (q) => q.eq("status", "installed")),
        count("prospects"),
        count("field_visits", (q) => q.eq("verification", "pending")),
        count("field_visits", (q) => q.gte("checked_in_at", month)),
        count("partners", (q) => q.eq("status", "active")),
        count("partners", (q) => q.neq("status", "active")),
        count("partner_sales", (q) => q.gte("sold_at", month)),
        count("purchase_orders", (q) => q.in("status", OPEN_ORDER_STATUSES)),
        count("purchase_orders"),
        count("warranty_registrations"),
        count("warranty_registrations", (q) => q.gte("created_at", month)),
        count("warranty_claims", (q) => q.neq("status", "resolved").neq("status", "closed")),
        count("timesheet_entries", (q) => q.gte("work_date", month.slice(0, 10))),
        count("admin_whitelist"),
        ...PARTNER_TYPES.map((t) => count("partners", (q) => q.eq("type", t).eq("status", "active"))),
      ]));
      if (off) return;
      const next: Section[] = [
        { title: "Leads", to: "/admin/leads", tiles: [
          { label: "Total leads", value: leadsTotal, to: "/admin/leads" },
          { label: "New", value: leadsNew, to: "/admin/leads?status=new" },
          { label: "Interested", value: leadsInterested, to: "/admin/leads?status=interested" },
          { label: "Installed", value: leadsInstalled, to: "/admin/leads?status=installed" },
        ]},
        { title: "Field Sales & Prospects", to: "/admin/field", tiles: [
          { label: "Prospects", value: prospects, to: "/admin/prospects" },
          { label: "Visits this month", value: visitsMonth, to: "/admin/field" },
          { label: "Visits to verify", value: visitsPending, to: "/admin/field" },
        ]},
        { title: "Dealers & Partners", to: "/admin/partners", tiles: [
          { label: "Active partners", value: partnersActive, to: "/admin/partners" },
          { label: "Inactive / pending", value: partnersPending, to: "/admin/partners" },
          ...PARTNER_TYPES.map((t, i) => ({ label: `Active ${TYPE_META[t].plural}`, value: byType[i], to: "/admin/network" })),
        ]},
        { title: "Sales & Orders", to: "/admin/sales", tiles: [
          { label: "Sales entries this month", value: salesMonth, to: "/admin/sales" },
          { label: "Open purchase orders", value: ordersOpen, to: "/admin/orders" },
          { label: "All purchase orders", value: ordersTotal, to: "/admin/orders" },
        ]},
        { title: "Warranty", to: "/admin/warranty", tiles: [
          { label: "Registrations", value: warrantyTotal, to: "/admin/warranty" },
          { label: "Registered this month", value: warrantyMonth, to: "/admin/warranty" },
          { label: "Open claims", value: claimsOpen, to: "/admin/warranty" },
        ]},
        { title: "Team", to: "/admin/timesheet", tiles: [
          { label: "Timesheet entries this month", value: timesheetMonth, to: "/admin/timesheet" },
          ...(role === "master" ? [{ label: "Team members", value: team, to: "/admin/team" }] : []),
        ]},
      ];
      cached = next;
      setSections(next);
      setLoading(false);
    })();
    return () => { off = true; };
  }, [role]);

  const headline = sections.map((s) => ({ s, t: s.tiles[0] }));

  return (
    <div className="space-y-6 md:space-y-8 max-w-6xl">
      {loading && <div className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-primary/20"><div className="h-full w-1/3 bg-primary animate-[overview-bar_1.1s_ease-in-out_infinite]" /></div>}
      <style>{"@keyframes overview-bar{0%{margin-left:-35%}100%{margin-left:100%}}"}</style>
      {/* Headline numbers: the first figure of every section */}
      <DashHero eyebrow="Business overview" title="Everything at a glance" subtitle={loading ? "Loading your overview…" : "Tap any figure to jump straight to that page."}>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {loading
            ? Array.from({ length: 6 }).map((_, k) => <div key={k} className="h-[78px] rounded-2xl bg-white/10 animate-pulse" />)
            : headline.map(({ s, t }, k) => (
                <Link key={s.title} to={t.to} className={`rise ${heroTile}`} style={{ animationDelay: `${k * 50}ms` }}>
                  <div className="text-[11px] font-medium text-white/75 truncate">{t.label}</div>
                  <div className="text-2xl md:text-[26px] font-bold tabular-nums leading-tight mt-0.5">{fmt(t.value)}</div>
                  <div className="text-[10px] uppercase tracking-wider text-white/55 truncate mt-0.5">{s.title}</div>
                </Link>
              ))}
        </div>
      </DashHero>

      {loading && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-full bg-primary text-white text-sm font-medium px-4 py-2 shadow-xl" role="status">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading overview…
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        {loading && sections.length === 0 && Array.from({ length: 6 }).map((_, k) => (
          <div key={k} className="rounded-3xl bg-bg-light dark:bg-d-bg-light border border-border dark:border-d-border shadow-sm overflow-hidden animate-pulse">
            <div className="h-1 bg-border dark:bg-d-border" />
            <div className="flex items-center gap-3 px-5 pt-5 pb-3">
              <div className="w-10 h-10 rounded-xl bg-border/70 dark:bg-d-border/70" />
              <div className="h-4 w-40 rounded bg-border/70 dark:bg-d-border/70" />
            </div>
            <div className="grid grid-cols-3 border-t border-border dark:border-d-border">
              {[0, 1, 2].map((j) => <div key={j} className="px-5 py-4"><div className="h-3 w-16 rounded bg-border/70 dark:bg-d-border/70" /><div className="h-8 w-12 rounded bg-border/70 dark:bg-d-border/70 mt-2" /></div>)}
            </div>
          </div>
        ))}
        {sections.map((s, idx) => {
          const m = META[s.title]; const Icon = m.icon;
          return (
            <section key={s.title} style={{ animationDelay: `${120 + idx * 70}ms` }} className={`rise group relative overflow-hidden ${panel} hover:shadow-[0_18px_44px_-16px_rgba(15,23,42,0.28)] hover:-translate-y-0.5 transition-all duration-300`}>
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${m.bar}`} />
              <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <div className="flex items-center gap-3">
                  <span className={`w-11 h-11 rounded-2xl flex items-center justify-center ${m.chip}`}><Icon className="w-5 h-5" /></span>
                  <h2 className="text-base md:text-lg font-bold font-title tracking-tight">{s.title}</h2>
                </div>
                <Link to={s.to} className="inline-flex items-center gap-1 text-sm font-medium text-primary rounded-full px-3 py-1.5 hover:bg-primary/10 transition-colors">
                  Open <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 overflow-hidden border-t border-border dark:border-d-border">
                {s.tiles.map((t) => (
                  <Link key={t.label} to={t.to} className="px-5 py-4 border-b border-r border-border/50 dark:border-d-border/60 hover:bg-primary/[0.04] transition-colors">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-text-muted dark:text-d-text-muted">{t.label}</div>
                    <div className="text-3xl font-bold tabular-nums mt-1 tracking-tight">{fmt(t.value)}</div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      {loading && (
        <div className="flex items-center justify-center gap-2 py-4 text-sm text-text-muted dark:text-d-text-muted">
          <Loader2 className="w-4 h-4 animate-spin" /> Fetching the latest numbers…
        </div>
      )}
    </div>
  );
}
