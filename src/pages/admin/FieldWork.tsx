import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import BrandLoader from "../../components/admin/BrandLoader";
import SEO from "../../components/SEO";
import ProspectForm from "../../components/field/ProspectForm";
import VisitModal from "../../components/field/VisitModal";
import {
  CATEGORY_LABEL, OUTCOME_META, STAGES, STAGE_META, VERIFY_META, followBucket, mapsLink,
} from "../../components/field/fieldTypes";
import { fmtDateTime, fmtYmd, waLink } from "../../components/leads/leadTypes";
import { badge, card, ghostBtn, input, primaryBtn } from "../../components/partners/ui";
import { supabase } from "../../integrations/supabase/client";
import type { FieldVisitRow, ProspectRow } from "../../integrations/supabase/types";
import { useRequireRole } from "../../hooks/useRequireRole";

const modal = "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 sm:p-4";
const sheet = "w-full sm:max-w-xl max-h-[95vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-bg-light dark:bg-d-bg-light p-5 shadow-2xl";

// The field executive's day: follow-ups due, their prospects, and starting a visit.
export default function FieldWork() {
  const { role, email, ready } = useRequireRole(["field_executive"]);
  const [prospects, setProspects] = useState<ProspectRow[]>([]);
  const [visits, setVisits] = useState<FieldVisitRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("");
  const [visiting, setVisiting] = useState<ProspectRow | null>(null);
  const [editing, setEditing] = useState<ProspectRow | "new" | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [p, v] = await Promise.all([
      supabase.from("prospects").select("*").order("updated_at", { ascending: false }),
      supabase.from("field_visits").select("*").order("checked_in_at", { ascending: false }).limit(200),
    ]);
    setProspects((p.data ?? []) as unknown as ProspectRow[]);
    setVisits((v.data ?? []) as unknown as FieldVisitRow[]);
    setLoading(false);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (ready) load(); }, [ready, load]);

  const byId = useMemo(() => new Map(prospects.map((p) => [p.id, p])), [prospects]);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const visitsToday = visits.filter((v) => new Date(v.checked_in_at).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) === today);
  const open = prospects.filter((p) => p.stage !== "converted" && p.stage !== "not_interested");
  const due = open.filter((p) => ["overdue", "today"].includes(followBucket(p.next_followup_at)))
    .sort((a, b) => (a.next_followup_at ?? "").localeCompare(b.next_followup_at ?? ""));

  const shown = prospects.filter((p) => {
    const s = q.trim().toLowerCase();
    return (!stage || p.stage === stage) &&
      (!s || [p.business_name, p.contact_person, p.mobile, p.city].some((v) => v?.toLowerCase().includes(s)));
  });

  if (!ready) return <BrandLoader fullScreen />;

  const row = (p: ProspectRow) => (
    <div key={p.id} className={`${card} p-3 flex items-center gap-3`}>
      <button className="min-w-0 flex-1 text-left" onClick={() => setEditing(p)}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium truncate">{p.business_name}</span>
          <span className={`${badge} ${STAGE_META[p.stage].cls}`}>{STAGE_META[p.stage].label}</span>
        </div>
        <div className="text-xs text-text-muted dark:text-d-text-muted mt-0.5">
          {CATEGORY_LABEL[p.category]}{p.city && ` · ${p.city}`}
          {p.next_followup_at && <span className={followBucket(p.next_followup_at) === "overdue" ? "text-red-600" : ""}> · Follow-up {fmtYmd(p.next_followup_at)}</span>}
        </div>
      </button>
      {p.mobile && <a href={waLink(p.mobile)} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline hidden sm:inline">{p.mobile}</a>}
      {p.stage !== "converted" && <button className={primaryBtn} onClick={() => setVisiting(p)}>Visit</button>}
    </div>
  );

  return (
    <AdminLayout
      role={role} email={email} title="Field Work"
      actions={<>
        <button onClick={load} className={ghostBtn} aria-label="Refresh"><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /></button>
        <button onClick={() => setEditing("new")} className={primaryBtn}><Plus className="w-4 h-4" /><span className="hidden sm:inline">New prospect</span></button>
      </>}
    >
      <SEO title="Field Work - Neoplatron" noindex />
      {loading && prospects.length === 0 ? <BrandLoader text="Loading your prospects..." /> : (
        <div className="max-w-4xl space-y-8">
          <div className="grid grid-cols-3 gap-3">
            {[["Visits today", visitsToday.length], ["Follow-ups due", due.length], ["My prospects", prospects.length]].map(([k, v]) => (
              <div key={k} className={`${card} p-4`}>
                <div className="text-xs font-medium text-text-muted dark:text-d-text-muted">{k}</div>
                <div className="text-2xl font-bold tabular-nums mt-1">{v}</div>
              </div>
            ))}
          </div>

          {due.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-bold">Follow up today</h2>
              {due.map(row)}
            </section>
          )}

          <section className="space-y-2">
            <h2 className="font-bold">My prospects</h2>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input className={`${input} pl-9`} placeholder="Search name, city, mobile" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <select className={`${input} !w-auto`} value={stage} onChange={(e) => setStage(e.target.value)}>
                <option value="">All</option>
                {STAGES.map((s) => <option key={s} value={s}>{STAGE_META[s].label}</option>)}
              </select>
            </div>
            {shown.length === 0 ? <p className="text-sm text-text-muted dark:text-d-text-muted py-6 text-center">No prospects yet. Add the first one you find.</p> : shown.map(row)}
          </section>

          <section className="space-y-2">
            <h2 className="font-bold">Recent visits</h2>
            {visits.length === 0 ? <p className="text-sm text-text-muted dark:text-d-text-muted">No visits yet.</p> : visits.slice(0, 15).map((v) => (
              <div key={v.id} className={`${card} p-3 text-sm`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{byId.get(v.prospect_id)?.business_name ?? "Prospect"}</span>
                  <span className={`${badge} ${OUTCOME_META[v.outcome].cls}`}>{OUTCOME_META[v.outcome].label}</span>
                  <span className={`${badge} ${VERIFY_META[v.verification].cls}`}>{VERIFY_META[v.verification].label}</span>
                </div>
                <div className="text-xs text-text-muted dark:text-d-text-muted mt-1">
                  {fmtDateTime(v.checked_in_at)} · <a className="text-primary hover:underline" href={mapsLink(v.lat, v.lng)} target="_blank" rel="noreferrer">Map</a>
                  {v.verification === "rejected" && v.verify_note && <span className="text-red-600"> · {v.verify_note}</span>}
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      {visiting && <VisitModal prospect={visiting} onClose={() => setVisiting(null)} onSaved={() => { setVisiting(null); load(); }} />}
      {editing && (
        <div className={modal} onClick={() => setEditing(null)}>
          <div className={sheet} onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">{editing === "new" ? "New prospect" : editing.business_name}</h2>
            <ProspectForm prospect={editing === "new" ? null : editing} onSaved={(p) => { setEditing(null); load(); if (editing === "new") setVisiting(p); }} />
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
