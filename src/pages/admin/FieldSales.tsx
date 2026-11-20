import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import BrandLoader from "../../components/admin/BrandLoader";
import SEO from "../../components/SEO";
import VisitPhoto from "../../components/field/VisitPhoto";
import { OUTCOME_META, STAGES, STAGE_META, VERIFY_META, mapsLink, todayIst, type Executive } from "../../components/field/fieldTypes";
import { fmtDateTime } from "../../components/leads/leadTypes";
import { badge, card, errMsg, ghostBtn, input, primaryBtn } from "../../components/partners/ui";
import { supabase } from "../../integrations/supabase/client";
import type { FieldVisitRow, ProspectRow, VisitVerification } from "../../integrations/supabase/types";
import { useRequireRole } from "../../hooks/useRequireRole";
import { downloadCsv } from "../../utils/csv";

const istDay = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); };

// Management view of the field team (proposal P2-M8 / P2-M9): visit proof review, performance, funnel.
export default function FieldSales() {
  const { role, email, ready } = useRequireRole(["master", "admin"]);
  const [from, setFrom] = useState(() => daysAgo(6));
  const [to, setTo] = useState(todayIst);
  const [visits, setVisits] = useState<FieldVisitRow[]>([]);
  const [pending, setPending] = useState<FieldVisitRow[]>([]);
  const [prospects, setProspects] = useState<ProspectRow[]>([]);
  const [execs, setExecs] = useState<Executive[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [v, pend, p, e] = await Promise.all([
      supabase.from("field_visits").select("*").gte("checked_in_at", `${from}T00:00:00+05:30`).lt("checked_in_at", `${to}T23:59:59.999+05:30`)
        .order("checked_in_at", { ascending: false }).limit(5000),
      supabase.from("field_visits").select("*").eq("verification", "pending").order("checked_in_at", { ascending: false }).limit(200),
      supabase.from("prospects").select("*").limit(10000),
      supabase.rpc("list_field_executives"),
    ]);
    setVisits((v.data ?? []) as unknown as FieldVisitRow[]);
    setPending((pend.data ?? []) as unknown as FieldVisitRow[]);
    setProspects((p.data ?? []) as unknown as ProspectRow[]);
    setExecs((e.data ?? []) as Executive[]);
    setLoading(false);
  }, [from, to]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (ready) load(); }, [ready, load]);

  const pById = useMemo(() => new Map(prospects.map((p) => [p.id, p])), [prospects]);
  const execName = useCallback((id: string, fallback?: string | null) => {
    const x = execs.find((e) => e.user_id === id);
    return x?.name || x?.email || fallback || "Unknown";
  }, [execs]);

  const review = async (v: FieldVisitRow, verification: VisitVerification) => {
    let note: string | null = null;
    if (verification === "rejected") {
      note = prompt("Why is this proof rejected? The executive will see this.");
      if (note === null) return;
    }
    setBusyId(v.id);
    const { data, error } = await supabase.from("field_visits").update({ verification, verify_note: note?.trim() || null }).eq("id", v.id).select("id");
    setBusyId(null);
    if (error || !data?.length) return alert("Could not save: " + (error ? errMsg(error) : "not permitted"));
    load();
  };

  const today = todayIst();
  const visitsToday = visits.filter((v) => istDay(v.checked_in_at) === today).length;
  const activeExecs = new Set(visits.map((v) => v.executive_id)).size;

  const perExec = useMemo(() => {
    const m = new Map<string, { visits: number; ok: number; places: Set<string>; approved: number; rejected: number; pending: number; email: string | null }>();
    for (const v of visits) {
      const r = m.get(v.executive_id) ?? { visits: 0, ok: 0, places: new Set(), approved: 0, rejected: 0, pending: 0, email: v.executive_email };
      r.visits++; r.places.add(v.prospect_id);
      if (v.outcome === "successful") r.ok++;
      r[v.verification === "approved" ? "approved" : v.verification === "rejected" ? "rejected" : "pending"]++;
      m.set(v.executive_id, r);
    }
    return [...m.entries()].sort((a, b) => b[1].visits - a[1].visits);
  }, [visits]);

  const byState = useMemo(() => {
    const m = new Map<string, { total: number; interested: number; converted: number }>();
    for (const p of prospects) {
      const k = p.state || "Unknown";
      const r = m.get(k) ?? { total: 0, interested: 0, converted: 0 };
      r.total++;
      if (p.stage === "interested" || p.stage === "onboarding") r.interested++;
      if (p.stage === "converted") r.converted++;
      m.set(k, r);
    }
    return [...m.entries()].sort((a, b) => b[1].total - a[1].total);
  }, [prospects]);

  const funnel = STAGES.map((s) => [s, prospects.filter((p) => p.stage === s).length] as const);
  const maxFunnel = Math.max(1, ...funnel.map(([, n]) => n));

  const exportCsv = () => downloadCsv(`field-visits-${from}-to-${to}.csv`, [
    ["Date and time", "Executive", "Prospect", "City", "State", "Outcome", "Verification", "Latitude", "Longitude", "Map", "Summary", "Remarks", "Follow-up"],
    ...visits.map((v) => {
      const p = pById.get(v.prospect_id);
      return [new Date(v.checked_in_at).toLocaleString("en-IN"), execName(v.executive_id, v.executive_email), p?.business_name, p?.city, p?.state,
        OUTCOME_META[v.outcome].label, VERIFY_META[v.verification].label, v.lat, v.lng, mapsLink(v.lat, v.lng), v.summary, v.remarks, v.followup_required ? v.next_followup_at : ""];
    }),
  ]);

  if (!ready) return <BrandLoader fullScreen />;

  const tile = (k: string, v: number | string) => (
    <div className={`${card} p-4`}><div className="text-xs font-medium text-text-muted dark:text-d-text-muted">{k}</div><div className="text-2xl font-bold tabular-nums mt-1">{v}</div></div>
  );

  return (
    <AdminLayout
      role={role} email={email} title="Field Sales"
      actions={<>
        <button onClick={load} className={ghostBtn} aria-label="Refresh"><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /></button>
        <button onClick={exportCsv} className={ghostBtn} aria-label="Export visits"><Download className="w-4 h-4" /></button>
      </>}
    >
      <SEO title="Field Sales - Neoplatron Admin" noindex />
      {loading && prospects.length === 0 ? <BrandLoader text="Loading field data..." /> : (
        <div className="max-w-6xl space-y-8">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-text-muted dark:text-d-text-muted">Period</span>
            <input type="date" className={`${input} !w-auto`} value={from} max={to} onChange={(e) => e.target.value && setFrom(e.target.value)} />
            <span>to</span>
            <input type="date" className={`${input} !w-auto`} value={to} min={from} max={todayIst()} onChange={(e) => e.target.value && setTo(e.target.value)} />
            {[["Today", 0], ["7 days", 6], ["30 days", 29]].map(([l, n]) => (
              <button key={l} className={ghostBtn} onClick={() => { setFrom(daysAgo(n as number)); setTo(todayIst()); }}>{l}</button>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {tile("Visits today", visitsToday)}
            {tile("Visits in period", visits.length)}
            {tile("Executives active", activeExecs)}
            {tile("Proofs to review", pending.length)}
            {tile("Prospects", prospects.length)}
            {tile("Interested", prospects.filter((p) => p.stage === "interested" || p.stage === "onboarding").length)}
            {tile("Converted to dealers", prospects.filter((p) => p.stage === "converted").length)}
            {tile("Follow-ups overdue", prospects.filter((p) => p.next_followup_at && p.next_followup_at < today && !["converted", "not_interested"].includes(p.stage)).length)}
          </div>

          <section>
            <h2 className="font-bold mb-3">Visit proof to review</h2>
            {pending.length === 0 ? <p className="text-sm text-text-muted dark:text-d-text-muted">Everything has been reviewed.</p> : (
              <div className="grid md:grid-cols-2 gap-3">
                {pending.map((v) => {
                  const p = pById.get(v.prospect_id);
                  return (
                    <div key={v.id} className={`${card} p-3 flex gap-3`}>
                      <VisitPhoto path={v.photo_path} className="w-28 h-28 rounded-xl shrink-0" />
                      <div className="min-w-0 flex-1 text-sm space-y-1">
                        <div className="font-medium truncate">{p?.business_name ?? "Prospect"}</div>
                        <div className="text-xs text-text-muted dark:text-d-text-muted">{execName(v.executive_id, v.executive_email)} · {fmtDateTime(v.checked_in_at)}</div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className={`${badge} ${OUTCOME_META[v.outcome].cls}`}>{OUTCOME_META[v.outcome].label}</span>
                          <a className="text-primary hover:underline" href={mapsLink(v.lat, v.lng)} target="_blank" rel="noreferrer">Map{v.accuracy_m ? ` (±${Math.round(v.accuracy_m)} m)` : ""}</a>
                        </div>
                        {v.summary && <p className="text-xs line-clamp-2">{v.summary}</p>}
                        <div className="flex gap-2 pt-1">
                          <button disabled={busyId === v.id} className={`${primaryBtn} !h-8 !px-3`} onClick={() => review(v, "approved")}>Approve</button>
                          <button disabled={busyId === v.id} className={`${ghostBtn} !h-8 !text-red-600`} onClick={() => review(v, "rejected")}>Reject</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section>
            <h2 className="font-bold mb-3">Executive performance</h2>
            <div className={`${card} overflow-x-auto`}>
              <table className="w-full text-sm text-left">
                <thead className="text-text-muted"><tr>{["Executive", "Visits", "Places", "Successful", "Verified", "Rejected", "To review"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-border dark:divide-d-border">
                  {perExec.map(([id, r]) => (
                    <tr key={id}><td className="p-3">{execName(id, r.email)}</td><td className="p-3 tabular-nums">{r.visits}</td><td className="p-3 tabular-nums">{r.places.size}</td><td className="p-3 tabular-nums">{r.ok}</td><td className="p-3 tabular-nums">{r.approved}</td><td className="p-3 tabular-nums">{r.rejected}</td><td className="p-3 tabular-nums">{r.pending}</td></tr>
                  ))}
                  {perExec.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-text-muted">No visits in this period.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid lg:grid-cols-2 gap-6">
            <section>
              <h2 className="font-bold mb-3">Dealer acquisition funnel</h2>
              <div className={`${card} p-4 space-y-2`}>
                {funnel.map(([s, n]) => (
                  <div key={s} className="flex items-center gap-3 text-sm">
                    <span className="w-36 shrink-0 text-text-muted dark:text-d-text-muted">{STAGE_META[s].label}</span>
                    <div className="flex-1 h-5 rounded bg-border/40 dark:bg-d-border overflow-hidden"><div className="h-full bg-primary/70" style={{ width: `${(n / maxFunnel) * 100}%` }} /></div>
                    <b className="w-8 text-right tabular-nums">{n}</b>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h2 className="font-bold mb-3">Location-wise outreach</h2>
              <div className={`${card} overflow-x-auto max-h-80`}>
                <table className="w-full text-sm text-left">
                  <thead className="text-text-muted sticky top-0 bg-bg-light dark:bg-d-bg-light"><tr>{["State", "Prospects", "Interested", "Converted"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-border dark:divide-d-border">
                    {byState.map(([s, r]) => <tr key={s}><td className="p-3">{s}</td><td className="p-3 tabular-nums">{r.total}</td><td className="p-3 tabular-nums">{r.interested}</td><td className="p-3 tabular-nums">{r.converted}</td></tr>)}
                    {byState.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-text-muted">No prospects yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
