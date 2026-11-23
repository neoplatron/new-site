import BrandLoader from "../../components/admin/BrandLoader";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BellRing, Calendar, Car, Clock, Download, MapPin, Phone, PhoneCall, Plus, RefreshCw, Search, SlidersHorizontal, Upload, X } from "lucide-react";
import WhatsAppIcon from "../../components/leads/WhatsAppIcon";
import AdminLayout from "../../components/admin/AdminLayout";
import SEO from "../../components/SEO";
import { useAdminRole } from "../../hooks/useAdminRole";
import { useLeads } from "../../hooks/useLeads";
import { INDIAN_STATES } from "../../data/indianStates";
import { downloadCsv } from "../../utils/csv";
import LeadDrawer from "../../components/leads/LeadDrawer";
import { BUCKET_TITLE } from "../../components/leads/RemindersPanel";
import BulkActionBar from "../../components/leads/BulkActionBar";
import AddLeadModal from "../../components/leads/AddLeadModal";
import ImportCsvModal from "../../components/leads/ImportCsvModal";
import {
  INQUIRY_META, INQUIRY_TYPES, STATUSES, STATUS_META, addDays, fmtDate, fmtDateTime, fmtYmd, startOfDay, waLink,
  type Bucket, type InquiryType, type Lead,
} from "../../components/leads/leadTypes";

const MOBILE_PAGE = 40;
const DESKTOP_PAGE = 100;
const sel =
  "h-10 px-3 rounded-lg border border-border dark:border-d-border bg-bg dark:bg-d-bg text-text dark:text-d-text text-sm shadow-sm transition focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

const ghostBtn =
  "inline-flex items-center justify-center gap-1.5 h-10 min-w-10 px-2.5 md:px-3.5 rounded-lg border border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light text-sm font-medium shadow-sm hover:border-primary/50 hover:text-primary active:scale-95 transition";

const initialsOf = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
// Some enquiries already carry the state inside the city text; don't print it twice.
const locationOf = (city?: string | null, state?: string | null) =>
  city && state && city.toLowerCase().includes(state.toLowerCase()) ? city : [city, state].filter(Boolean).join(", ");

const isPartner = (l: Lead) => l.inquiry_type === "franchise" || l.inquiry_type === "distribution";

const fsel = `${sel} w-full min-w-0`;

// Soft avatar tints, picked from the name so a lead keeps the same colour.
const AVATAR_TINTS = [
  "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  "bg-purple-500/15 text-purple-600 dark:text-purple-400",
  "bg-rose-500/15 text-rose-600 dark:text-rose-400",
  "bg-teal-500/15 text-teal-600 dark:text-teal-400",
  "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
];
const avatarCls = (name: string) => AVATAR_TINTS[[...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % AVATAR_TINTS.length];

export default function LeadsDashboard() {
  const { role, email, userId, loading: roleLoading } = useAdminRole();
  const navigate = useNavigate();
  useEffect(() => {
    if (role === "field_executive") navigate("/team/field-work", { replace: true });
  }, [role, navigate]);
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  // Phones render cards in pages so thousands of leads don't slow scrolling.
  const [mobileLimit, setMobileLimit] = useState(MOBILE_PAGE);
  // The desktop table does the same: drawing ~4,000 rows on every filter change made the page lag.
  const [desktopLimit, setDesktopLimit] = useState(DESKTOP_PAGE);
  // Leads ticked for a bulk action (master / admin only). Cleared whenever the filters change.
  const [selected, setSelected] = useState<Set<string>>(new Set());
  useEffect(() => { setMobileLimit(MOBILE_PAGE); setDesktopLimit(DESKTOP_PAGE); setSelected(new Set()); }, [params]);
  const { leads, loading, load, now, bucketMap } = useLeads();
  const [openId, setOpenId] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const get = (k: string) => params.get(k) ?? "";
  const setP = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  // The dropdown lists only real Indian states/UTs; junk values typed into old enquiries fall under "Other".
  const states = useMemo(() => [...INDIAN_STATES].sort(), []);
  const targets = useMemo(() => [...new Set(leads.map((l) => l.install_target).filter((s): s is string => !!s))].sort(), [leads]);

  const filtered = useMemo(() => {
    const q = get("q").trim().toLowerCase();
    const st = get("state");
    const status = get("status");
    const target = get("target");
    const cc = get("cc");
    const from = get("from");
    const to = get("to");
    const mine = get("mine") === "1";
    const follow = get("follow");
    const bucket = get("bucket") as Bucket | "";
    const sod = startOfDay(now).getTime();
    const weekEnd = addDays(startOfDay(now), 7).getTime();

    const type = get("type");

    const list = leads.filter((l) => {
      // Rows loaded before the inquiry_type migration is applied have no type: treat as installation.
      if (type && (l.inquiry_type ?? "installation") !== type) return false;
      if (q && ![l.full_name, l.mobile, l.vehicle, l.city, l.state, l.email, l.territory, l.occupation].some((v) => v?.toLowerCase().includes(q))) return false;
      if (st === "__none") { if (l.state) return false; }
      else if (st === "__other") { if (!l.state || (INDIAN_STATES as readonly string[]).includes(l.state)) return false; }
      else if (st && l.state !== st) return false;
      if (status && l.status !== status) return false;
      if (target && l.install_target !== target) return false;
      if (cc && l.engine_capacity !== cc) return false;
      if (from && l.created_at < new Date(from + "T00:00:00").toISOString()) return false;
      if (to && l.created_at > new Date(to + "T23:59:59").toISOString()) return false;
      if (mine && l.assigned_to !== userId) return false;
      if (follow) {
        const t = l.next_followup_at ? new Date(l.next_followup_at).getTime() : null;
        if (t === null) return false;
        if (follow === "overdue" && t >= now.getTime()) return false;
        if (follow === "today" && !(t >= sod && t < sod + 86_400_000)) return false;
        if (follow === "week" && !(t < weekEnd)) return false;
      }
      if (bucket && !bucketMap.get(l.id)?.includes(bucket)) return false;
      return true;
    });

    const sort = get("sort");
    // "Latest first" is the calling queue: a lead drops out of it once a call has been logged.
    if (sort === "latest") {
      return list.filter((l) => l.call_count === 0).sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    if (sort === "oldest") return list.sort((a, b) => a.created_at.localeCompare(b.created_at));
    // Default: follow-ups first (soonest), then newest enquiries.
    return list.sort((a, b) => {
      const ta = a.next_followup_at ? new Date(a.next_followup_at).getTime() : Infinity;
      const tb = b.next_followup_at ? new Date(b.next_followup_at).getTime() : Infinity;
      if (ta !== tb) return ta - tb;
      return b.created_at.localeCompare(a.created_at);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leads, params, now, userId, bucketMap]);

  const typeCounts = useMemo(() => {
    const c: Record<InquiryType, number> = { installation: 0, franchise: 0, distribution: 0 };
    leads.forEach((l) => c[l.inquiry_type ?? "installation"]++);
    return c;
  }, [leads]);

  const byState = useMemo(() => {
    const m = new Map<string, number>();
    const type = get("type");
    leads.filter((l) => !type || (l.inquiry_type ?? "installation") === type).forEach((l) => m.set(l.state || "Unknown", (m.get(l.state || "Unknown") ?? 0) + 1));
    return [...m].sort((a, b) => b[1] - a[1]).slice(0, 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leads, params]);

  // Counts for the quick status chips, scoped to the chosen enquiry type.
  const statusCounts = useMemo(() => {
    const c: Record<string, number> = {};
    const type = get("type");
    leads.forEach((l) => {
      if (type && (l.inquiry_type ?? "installation") !== type) return;
      c[l.status] = (c[l.status] ?? 0) + 1;
    });
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leads, params]);

  const exportCsv = (rows: Lead[]) => {
    downloadCsv(`neoplatron-leads-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Enquired", "Name", "Mobile", "City", "State", "Install on", "Vehicle", "Engine", "Status", "Calls", "Last called", "Next follow-up", "Visit date", "Remark"],
      ...rows.map((l) => [
        fmtDateTime(l.created_at), l.full_name, l.mobile, l.city, l.state, l.install_target, l.vehicle, l.engine_capacity,
        STATUS_META[l.status].label, l.call_count, fmtDateTime(l.last_called_at), fmtDateTime(l.next_followup_at), l.visit_date, l.interest_reason,
      ]),
    ]);
  };

  if (roleLoading) {
    return <BrandLoader fullScreen />;
  }
  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg dark:bg-d-bg text-text dark:text-d-text p-6 text-center">
        Your account has no role assigned yet. Ask the master admin to invite your email.
      </div>
    );
  }

  const openLead = leads.find((l) => l.id === openId) ?? null;
  const canBulk = role === "master" || role === "admin";
  const selectedLeads = filtered.filter((l) => selected.has(l.id));
  const allSelected = filtered.length > 0 && selectedLeads.length === filtered.length;
  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  // The header box covers every lead matching the filters, not only the rows drawn so far.
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(filtered.map((l) => l.id)));
  const tick = "w-4 h-4 accent-primary cursor-pointer";
  // Outline a filter that is currently narrowing the list.
  const on = (k: string) => (get(k) ? "ring-1 ring-primary/60" : "");
  const activeFilterCount = ["state", "target", "cc", "from", "to", "follow", "sort"].filter((k) => get(k)).length;
  const hasFilters =["sort", "type","q","state", "status", "target", "cc", "from", "to", "mine", "follow", "bucket"].some((k) => get(k));

  return (
    <AdminLayout
      role={role}
      email={email}
      title="Leads"
      actions={
        <>
          <button data-tour="lead-refresh" onClick={load} className={ghostBtn} aria-label="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          {/* Telecallers can view and call leads but not bulk-export them. */}
          {role !== "telecaller" && (
            <button data-tour="lead-export" onClick={() => exportCsv(filtered)} aria-label="Export" className={ghostBtn}>
              <Download className="w-4 h-4" /><span className="hidden md:inline">Export</span>
            </button>
          )}
          {role === "master" && (
            <button data-tour="lead-import" onClick={() => setShowImport(true)} aria-label="Import sheet" className={ghostBtn}>
              <Upload className="w-4 h-4" /><span className="hidden md:inline">Import sheet</span>
            </button>
          )}
          <button data-tour="lead-add" onClick={() => setShowAdd(true)} aria-label="Add enquiry" className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-md shadow-emerald-600/25 active:scale-95 transition">
            <Plus className="w-4 h-4" /><span className="hidden sm:inline">Add enquiry</span><span className="sm:hidden">Add</span>
          </button>
        </>
      }
    >
      <SEO title="Leads - Neoplatron" noindex />
      {/* Extra room at the bottom so the bulk bar never covers the last lead */}
      <div className={`space-y-4 md:space-y-6 ${selectedLeads.length ? "pb-28 md:pb-20" : ""}`}>
        {/* Set when arriving from a dashboard reminder card */}
        {get("bucket") && BUCKET_TITLE[get("bucket") as Bucket] && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-text-muted dark:text-d-text-muted">Showing reminder:</span>
            <span className="inline-flex items-center gap-1.5 max-w-full pl-3 pr-1 py-1 rounded-full bg-primary text-white font-medium shadow-sm shadow-primary/30">
              <BellRing className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{BUCKET_TITLE[get("bucket") as Bucket]}</span>
              <button onClick={() => setP("bucket", "")} className="shrink-0 p-1 rounded-full hover:bg-white/20 transition-colors" aria-label="Clear reminder filter" title="Show all leads">
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          </div>
        )}

        {/* One toolbar card: enquiry type + search, filters, then quick state chips */}
        <section className="rounded-2xl bg-bg-light dark:bg-d-bg-light border border-border dark:border-d-border shadow-sm">
          <div className="flex flex-col xl:flex-row xl:items-center gap-3 p-3 md:p-4">
            {/* Enquiry type: one tap, with counts */}
            <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-3 px-3 md:mx-0 md:px-0 xl:flex-1 py-0.5" role="tablist" aria-label="Enquiry type" data-tour="lead-types">
              {(["", ...INQUIRY_TYPES] as const).map((t) => {
                const active = get("type") === t;
                return (
                  <button
                    key={t || "all"}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setP("type", t)}
                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 h-10 pl-4 pr-2.5 rounded-full text-sm font-semibold border transition active:scale-95 ${active ? "bg-primary text-white border-primary shadow-md shadow-primary/25" : "bg-bg-light dark:bg-d-bg-light border-border dark:border-d-border text-text-muted dark:text-d-text-muted hover:border-primary/50"}`}
                  >
                    {t ? INQUIRY_META[t].label : "All enquiries"}
                    <span className={`min-w-6 px-1.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums text-center ${active ? "bg-white/20" : "bg-border/50 dark:bg-d-border"}`}>{(t ? typeCounts[t] : leads.length).toLocaleString("en-IN")}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 xl:ml-auto xl:w-80 2xl:w-96">
              <div className="relative flex-1 min-w-0" data-tour="lead-search">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input className={`${sel} w-full pl-9 pr-9`} placeholder="Search name, mobile, vehicle, city" value={get("q")} onChange={(e) => setP("q", e.target.value)} />
                {get("q") && (
                  <button onClick={() => setP("q", "")} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-text-muted dark:text-d-text-muted hover:bg-border/40 transition-colors" aria-label="Clear search">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                data-tour="lead-filters-btn"
                onClick={() => setShowFilters((v) => !v)}
                aria-expanded={showFilters}
                className={`md:hidden shrink-0 inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border text-sm font-medium shadow-sm ${showFilters || activeFilterCount ? "border-primary text-primary" : "border-border dark:border-d-border"}`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="min-w-5 h-5 px-1 rounded-full bg-primary text-white text-[11px] flex items-center justify-center">{activeFilterCount}</span>
                )}
              </button>
            </div>
          </div>

          {/* Status + follow-up quick filters: always visible, one tap */}
          <div className="px-3 md:px-4 pb-3" data-tour="lead-status">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted dark:text-d-text-muted mb-1.5">Show me</div>
            <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-3 px-3 md:mx-0 md:px-0 md:flex-wrap py-0.5">
              {(() => {
                const chip = (active: boolean) =>
                  `shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-[13px] font-medium border transition active:scale-95 ${active ? "bg-primary/10 border-primary text-primary" : "bg-bg-light dark:bg-d-bg-light border-border dark:border-d-border hover:border-primary/50"}`;
                return (
                  <>
                    <button onClick={() => setP("status", "")} className={chip(!get("status"))} aria-pressed={!get("status")}>Any status</button>
                    {STATUSES.map((st) => (
                      <button key={st} onClick={() => setP("status", get("status") === st ? "" : st)} className={chip(get("status") === st)} aria-pressed={get("status") === st}>
                        <span className={`w-2 h-2 rounded-full ${STATUS_META[st].cls.split(" ").find((c) => c.startsWith("text-")) ? "bg-current" : "bg-primary"} ${STATUS_META[st].cls.split(" ").find((c) => c.startsWith("text-")) ?? ""}`} />
                        {STATUS_META[st].label}
                        <span className="tabular-nums text-[11px] opacity-70">{(statusCounts[st] ?? 0).toLocaleString("en-IN")}</span>
                      </button>
                    ))}
                    <span className="shrink-0 w-px h-6 self-center bg-border dark:bg-d-border mx-0.5" />
                    <button onClick={() => setP("follow", get("follow") === "overdue" ? "" : "overdue")} className={chip(get("follow") === "overdue")} aria-pressed={get("follow") === "overdue"}>
                      <Clock className="w-3.5 h-3.5 text-red-500" />Overdue
                    </button>
                    <button onClick={() => setP("follow", get("follow") === "today" ? "" : "today")} className={chip(get("follow") === "today")} aria-pressed={get("follow") === "today"}>
                      <Clock className="w-3.5 h-3.5 text-amber-500" />Due today
                    </button>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Collapsible on phones, always shown on desktop */}
          <div data-tour="lead-filters" className={`${showFilters ? "grid" : "hidden"} md:grid grid-cols-2 lg:grid-cols-4 gap-2 px-3 md:px-4 pb-3 md:pb-4`}>
            <select className={`${fsel} ${on("state")}`} value={get("state")} onChange={(e) => setP("state", e.target.value)} aria-label="State">
              <option value="">All states</option>
              {states.map((s) => <option key={s} value={s}>{s}</option>)}
              <option value="__none">No state given</option>
              <option value="__other">Other / unrecognised</option>
            </select>
            <select className={`${fsel} ${on("target")}`} value={get("target")} onChange={(e) => setP("target", e.target.value)} aria-label="Vehicle type">
              <option value="">Any vehicle type</option>
              {targets.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className={`${fsel} ${on("cc")}`} value={get("cc")} onChange={(e) => setP("cc", e.target.value)} aria-label="Engine size">
              <option value="">Any engine size</option>
              <option value="Below 1800cc">Below 1800cc</option>
              <option value="Above 1800cc">Above 1800cc</option>
              <option value="I'm Not Sure of My Vehicle's Engine Capacity">Not sure</option>
            </select>
            <select className={`${fsel} ${on("follow")}`} value={get("follow")} onChange={(e) => setP("follow", e.target.value)} aria-label="Follow-up">
              <option value="">Any follow-up</option>
              <option value="overdue">Overdue</option>
              <option value="today">Today</option>
              <option value="week">Next 7 days</option>
            </select>
            <select className={`${fsel} ${on("sort")}`} value={get("sort")} onChange={(e) => setP("sort", e.target.value)} aria-label="Sort order">
              <option value="">Sort: Follow-ups first</option>
              <option value="latest">Sort: Latest first (not called yet)</option>
              <option value="oldest">Sort: Oldest first</option>
            </select>
            {/* Date inputs get a visible label; a bare "dd-mm-yyyy" box says nothing about what it filters */}
            {([["from", "Enquired from"], ["to", "Enquired to"]] as const).map(([k, label]) => (
              <label key={k} className={`${fsel} ${on(k)} flex items-center gap-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20`}>
                <span className="shrink-0 text-xs text-text-muted dark:text-d-text-muted">
                  <span className="hidden sm:inline">{label}</span>
                  <span className="sm:hidden capitalize">{k}</span>
                </span>
                <input type="date" className="flex-1 min-w-0 bg-transparent text-sm focus:outline-none" value={get(k)} onChange={(e) => setP(k, e.target.value)} aria-label={`${label} date`} />
              </label>
            ))}
          </div>

          <div data-tour="lead-states" className="flex items-center gap-3 px-3 md:px-4 py-3 border-t border-border dark:border-d-border bg-bg/60 dark:bg-d-bg/40 rounded-b-2xl">
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-text-muted dark:text-d-text-muted">Top states</span>
            <div className="flex gap-2 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap">
              {byState.map(([s, n]) => {
                const active = s === "Unknown" ? get("state") === "__none" : get("state") === s;
                return (
                  <button
                    key={s}
                    onClick={() => setP("state", active ? "" : s === "Unknown" ? "__none" : s)}
                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-full text-xs font-medium border transition ${active ? "bg-primary text-white border-primary shadow-sm shadow-primary/30" : "border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light hover:border-primary/50 hover:text-primary"}`}
                  >
                    {s}
                    <span className={`min-w-6 px-1.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${active ? "bg-white/20" : "bg-border/40 text-text-muted dark:text-d-text-muted"}`}>{n.toLocaleString("en-IN")}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between gap-3 min-h-8">
          <div className="text-xs md:text-sm text-text-muted dark:text-d-text-muted">
            Showing <b className="text-text dark:text-d-text tabular-nums">{filtered.length.toLocaleString("en-IN")}</b> of <span className="tabular-nums">{leads.length.toLocaleString("en-IN")}</span> leads
          </div>
          {hasFilters && (
            <button onClick={() => setParams({}, { replace: true })} className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs md:text-sm font-medium text-text-muted dark:text-d-text-muted hover:text-red-500 hover:bg-red-500/10 transition">
              <X className="w-4 h-4" />Reset filters
            </button>
          )}
        </div>

        {loading && leads.length === 0 ? (
          <BrandLoader text="Loading leads..." />
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-text-muted dark:text-d-text-muted">No leads match these filters.</div>
        ) : (
          <>
            {/* Desktop table */}
            <div data-tour="lead-list" className="hidden md:block overflow-x-auto rounded-2xl border border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-border/20 text-[11px] uppercase tracking-wider text-text-muted dark:text-d-text-muted">
                  <tr>
                    {canBulk && (
                      <th className="pl-3 py-3 w-8">
                        <input data-tour="lead-select" type="checkbox" className={tick} checked={allSelected} onChange={toggleAll} aria-label={`Select all ${filtered.length} leads`} title="Select all leads matching the filters" />
                      </th>
                    )}
                    {["Name", "Location", "Vehicle", "Status", "Last call", "Next follow-up"].map((h) => (
                      <th key={h} className={`px-3 py-3.5 font-semibold whitespace-nowrap ${h === "Last call" ? "hidden xl:table-cell" : ""}`}>{h}</th>
                    ))}
                    <th className="px-3 py-3" aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, desktopLimit).map((l) => {
                    const overdue = bucketMap.get(l.id)?.includes("overdue");
                    return (
                      <tr key={l.id} data-tour={filtered[0]?.id === l.id ? "lead-row" : undefined} onClick={() => setOpenId(l.id)} className={`group border-t border-border/70 dark:border-d-border/70 hover:bg-primary/5 cursor-pointer transition-colors ${selected.has(l.id) ? "bg-primary/5" : ""}`}>
                        {canBulk && (
                          <td className="pl-3 py-3 w-8" onClick={(e) => e.stopPropagation()}>
                            <input type="checkbox" className={tick} checked={selected.has(l.id)} onChange={() => toggleOne(l.id)} aria-label={`Select ${l.full_name}`} />
                          </td>
                        )}
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 shrink-0 rounded-full font-semibold text-xs flex items-center justify-center ${avatarCls(l.full_name)}`}>{initialsOf(l.full_name)}</div>
                            <div className="min-w-0">
                              <div className="font-semibold group-hover:text-primary transition-colors">{l.full_name}</div>
                              <div className="text-xs text-text-muted dark:text-d-text-muted tabular-nums whitespace-nowrap">{l.mobile} · {fmtDate(l.created_at)}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 max-w-[200px]">{locationOf(l.city, l.state) || <span className="text-text-muted dark:text-d-text-muted">-</span>}</td>
                        <td className="px-3 py-3 max-w-[180px]">
                          {isPartner(l) ? (
                            <>
                              <span className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded-full border ${INQUIRY_META[l.inquiry_type].cls}`}>{INQUIRY_META[l.inquiry_type].label}</span>
                              <div className="text-xs text-text-muted dark:text-d-text-muted mt-0.5">{[l.occupation, l.territory].filter(Boolean).join(" · ")}</div>
                            </>
                          ) : (
                            <><div>{l.vehicle || "-"}</div><div className="text-xs text-text-muted dark:text-d-text-muted">{l.install_target}</div></>
                          )}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 text-xs font-medium rounded-full border ${STATUS_META[l.status].cls}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                            {STATUS_META[l.status].label}
                          </span>
                        </td>
                        <td className="hidden xl:table-cell px-3 py-3 whitespace-nowrap tabular-nums">
                          {l.last_called_at ? fmtDateTime(l.last_called_at) : <span className="text-text-muted dark:text-d-text-muted">Not called</span>}
                          <div className="text-xs text-text-muted dark:text-d-text-muted">{l.call_count} call{l.call_count === 1 ? "" : "s"}</div>
                        </td>
                        <td className={`px-3 py-3 ${overdue ? "text-red-600 font-semibold" : ""}`}>
                          <div className="whitespace-nowrap tabular-nums">{l.next_followup_at ? fmtDateTime(l.next_followup_at) : <span className="text-text-muted dark:text-d-text-muted">-</span>}</div>
                          {overdue && <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded-md bg-red-500/10 text-[10px] font-bold uppercase tracking-wide">Overdue</span>}
                          {l.visit_date &&<div className="text-xs">Visit {fmtYmd(l.visit_date)}</div>}
                          {l.followup_note && <div title={l.followup_note} className="text-xs font-normal text-text-muted dark:text-d-text-muted max-w-[160px] truncate">{l.followup_note}</div>}
                        </td>
                        {/* Pinned to the right edge so Call / WhatsApp stay reachable on narrow screens */}
                        <td className="px-3 py-3 whitespace-nowrap text-right sticky right-0 bg-bg-light dark:bg-d-bg-light group-hover:bg-bg dark:group-hover:bg-d-bg transition-colors" onClick={(e) => e.stopPropagation()}>
                          <a data-tour={filtered[0]?.id === l.id ? "lead-call" : undefined} href={`tel:${l.mobile}`} className="inline-flex p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors mr-1.5" aria-label="Call" title="Call"><Phone className="w-4 h-4" /></a>
                          <a href={waLink(l.mobile)} target="_blank" rel="noreferrer" className="inline-flex p-2 rounded-lg bg-emerald-600/10 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-colors" aria-label="WhatsApp" title="WhatsApp"><WhatsAppIcon className="w-4 h-4" /></a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filtered.length > desktopLimit && (
                <button onClick={() => setDesktopLimit((n) => n + DESKTOP_PAGE)} className="w-full py-3 border-t border-border dark:border-d-border text-sm font-medium text-primary hover:bg-primary/5 transition-colors">
                  Show {Math.min(DESKTOP_PAGE, filtered.length - desktopLimit)} more ({(filtered.length - desktopLimit).toLocaleString("en-IN")} left)
                </button>
              )}
            </div>

            {/* Mobile cards */}
            <div data-tour="lead-list" className="md:hidden space-y-3">
              {canBulk && (
                <label className="flex items-center gap-3 min-h-11 px-3.5 rounded-xl bg-bg-light dark:bg-d-bg-light border border-border dark:border-d-border text-sm font-medium">
                  <input data-tour="lead-select" type="checkbox" className={tick} checked={allSelected} onChange={toggleAll} />
                  Select all {filtered.length.toLocaleString("en-IN")} leads
                </label>
              )}
              {filtered.slice(0, mobileLimit).map((l) => {
                const overdue = bucketMap.get(l.id)?.includes("overdue");
                const info = isPartner(l)
                  ? [INQUIRY_META[l.inquiry_type].label, l.occupation, l.territory].filter(Boolean).join(" · ")
                  : [l.vehicle, l.install_target].filter(Boolean).join(" · ");
                return (
                  <div
                    key={l.id}
                    data-tour={filtered[0]?.id === l.id ? "lead-row" : undefined}
                    onClick={() => setOpenId(l.id)}
                    className={`relative overflow-hidden rounded-2xl border bg-bg-light dark:bg-d-bg-light p-4 pl-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_26px_-16px_rgba(15,23,42,0.25)] active:scale-[0.99] transition space-y-3 ${selected.has(l.id) ? "border-primary ring-2 ring-primary/30" : "border-border dark:border-d-border"}`}
                  >
                    {/* Colour edge: red = overdue, amber = follow-up set, blue = nothing scheduled */}
                    <span className={`absolute inset-y-0 left-0 w-1.5 ${overdue ? "bg-red-500" : l.next_followup_at ? "bg-amber-400" : "bg-primary/30"}`} />
                    <div className="flex items-start gap-3">
                      {canBulk && (
                        <span className="self-center -m-2 p-2" onClick={(e) => e.stopPropagation()}>
                          <input type="checkbox" className={`${tick} block`} checked={selected.has(l.id)} onChange={() => toggleOne(l.id)} aria-label={`Select ${l.full_name}`} />
                        </span>
                      )}
                      <div className={`w-11 h-11 shrink-0 rounded-full font-bold text-sm flex items-center justify-center ${avatarCls(l.full_name)}`}>{initialsOf(l.full_name)}</div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-[15px] leading-snug break-words">{l.full_name}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className={`whitespace-nowrap px-2 py-0.5 text-[11px] font-semibold rounded-full border ${STATUS_META[l.status].cls}`}>{STATUS_META[l.status].label}</span>
                          <span className="inline-flex items-center gap-1 text-xs text-text-muted dark:text-d-text-muted min-w-0">
                            <MapPin className="w-3.5 h-3.5 shrink-0" /><span className="truncate">{locationOf(l.city, l.state) || "Location not given"}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5 text-xs text-text-muted dark:text-d-text-muted">
                      {info && <div className="flex items-center gap-2 min-w-0"><Car className="w-3.5 h-3.5 shrink-0" /><span className="truncate">{info}</span></div>}
                      <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-2"><Calendar className="w-3.5 h-3.5 shrink-0" />Enquired {fmtDate(l.created_at)}</span>
                        <span className="inline-flex items-center gap-2"><PhoneCall className="w-3.5 h-3.5 shrink-0" />{l.call_count === 0 ? "Not called yet" : `${l.call_count} call${l.call_count === 1 ? "" : "s"}`}</span>
                      </div>
                    </div>

                    {l.next_followup_at && (
                      <div className={`flex items-start gap-2.5 text-xs rounded-xl px-3 py-2.5 ${overdue ? "bg-red-500/10 text-red-600 dark:text-red-400" : "bg-amber-500/10 text-amber-700 dark:text-amber-500"}`}>
                        <Clock className="w-4 h-4 mt-px shrink-0" />
                        <span className="min-w-0">
                          <span className="block font-bold">{overdue ? "Overdue follow-up" : "Next follow-up"}</span>
                          <span className="block font-medium">{fmtDateTime(l.next_followup_at)}</span>
                          {l.followup_note && <span className="block opacity-90 break-words">{l.followup_note}</span>}
                        </span>
                      </div>
                    )}

                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <a data-tour={filtered[0]?.id === l.id ? "lead-call" : undefined} href={`tel:${l.mobile}`} className="flex-1 min-w-0 inline-flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-white text-[15px] font-semibold shadow-md shadow-primary/25 active:scale-[0.98] transition">
                        <Phone className="w-4 h-4 shrink-0" /><span className="truncate">Call {l.mobile}</span>
                      </a>
                      <a href={waLink(l.mobile)} target="_blank" rel="noreferrer" className="shrink-0 inline-flex items-center justify-center gap-2 h-12 px-4 rounded-xl bg-emerald-600 text-white text-sm font-semibold shadow-md shadow-emerald-600/25 active:scale-[0.98] transition">
                        <WhatsAppIcon className="w-5 h-5" /><span className="hidden min-[400px]:inline">WhatsApp</span>
                      </a>
                    </div>
                  </div>
                );
              })}
              {filtered.length > mobileLimit && (
                <button onClick={() => setMobileLimit((n) => n + MOBILE_PAGE)} className="w-full py-3 rounded-xl border border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light text-sm font-medium">
                  Show more ({(filtered.length - mobileLimit).toLocaleString("en-IN")} left)
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {openLead && (
        <LeadDrawer
          key={openLead.id}
          lead={openLead}
          userId={userId}
          userEmail={email}
          onClose={() => setOpenId(null)}
          onSaved={load}
          canDelete={role === "master" || role === "admin"}
        />
      )}
      {canBulk && selectedLeads.length > 0 && (
        <BulkActionBar selected={selectedLeads} onExport={exportCsv} onClear={() => setSelected(new Set())} onDone={load} />
      )}
      {showAdd && <AddLeadModal userId={userId} onClose={() => setShowAdd(false)} onDone={load} />}
      {showImport && <ImportCsvModal userId={userId} onClose={() => setShowImport(false)} onDone={load} />}
    </AdminLayout>
  );
}
