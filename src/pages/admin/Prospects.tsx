import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw, Search, X } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import BrandLoader from "../../components/admin/BrandLoader";
import SEO from "../../components/SEO";
import ProspectForm from "../../components/field/ProspectForm";
import VisitPhoto from "../../components/field/VisitPhoto";
import {
  CATEGORIES, CATEGORY_LABEL, OUTCOME_META, STAGES, STAGE_META, VERIFY_META, execLabel, followBucket, mapsLink, type Executive,
} from "../../components/field/fieldTypes";
import { fmtDateTime, fmtYmd } from "../../components/leads/leadTypes";
import PartnerForm from "../../components/partners/PartnerForm";
import type { PartnerRow } from "../../components/partners/partnerTypes";
import { badge, errMsg, ghostBtn, input, primaryBtn } from "../../components/partners/ui";
import { supabase } from "../../integrations/supabase/client";
import type { FieldVisitRow, ProspectRow } from "../../integrations/supabase/types";
import { useRequireRole } from "../../hooks/useRequireRole";
import { INDIAN_STATES } from "../../data/indianStates";

const overlay = "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4";
const sheet = "w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-bg-light dark:bg-d-bg-light p-5 sm:p-6 shadow-2xl";

// Every prospect the field team has found: assign, follow progress, convert to a dealer.
export default function Prospects() {
  const { role, email, ready } = useRequireRole(["master", "admin"]);
  const [prospects, setProspects] = useState<ProspectRow[]>([]);
  const [execs, setExecs] = useState<Executive[]>([]);
  const [distributors, setDistributors] = useState<PartnerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [f, setF] = useState({ stage: "", state: "", category: "", exec: "" });
  const [open, setOpen] = useState<ProspectRow | "new" | null>(null);
  const [converting, setConverting] = useState<ProspectRow | null>(null);
  const [visits, setVisits] = useState<FieldVisitRow[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    const [p, e, d] = await Promise.all([
      supabase.from("prospects").select("*").order("updated_at", { ascending: false }).limit(10000),
      supabase.rpc("list_field_executives"),
      supabase.from("partners").select("*").eq("type", "distributor"),
    ]);
    setProspects((p.data ?? []) as unknown as ProspectRow[]);
    setExecs((e.data ?? []) as Executive[]);
    setDistributors((d.data ?? []) as unknown as PartnerRow[]);
    setLoading(false);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (ready) load(); }, [ready, load]);

  // Visit history of the prospect being viewed.
  useEffect(() => {
    if (!open || open === "new") { setVisits([]); return; }
    supabase.from("field_visits").select("*").eq("prospect_id", open.id).order("checked_in_at", { ascending: false })
      .then(({ data }) => setVisits((data ?? []) as unknown as FieldVisitRow[]));
  }, [open]);

  const execOf = (id: string | null) => { const x = execs.find((e) => e.user_id === id); return x ? execLabel(x) : null; };
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return prospects.filter((p) =>
      (!f.stage || p.stage === f.stage) && (!f.state || p.state === f.state) && (!f.category || p.category === f.category) &&
      (!f.exec || (f.exec === "none" ? !p.assigned_to : p.assigned_to === f.exec)) &&
      (!s || [p.business_name, p.contact_person, p.mobile, p.city].some((v) => v?.toLowerCase().includes(s))));
  }, [prospects, q, f]);

  const removeProspect = async (p: ProspectRow) => {
    if (!confirm(`Permanently delete ${p.business_name} and all its visits? This cannot be undone.`)) return;
    const { data, error } = await supabase.from("prospects").delete().eq("id", p.id).select("id");
    if (error || !data?.length) return alert("Could not delete: " + (error ? errMsg(error) : "not permitted"));
    setOpen(null);
    load();
  };

  const removeVisit = async (v: FieldVisitRow) => {
    if (!confirm("Delete this visit record? This cannot be undone.")) return;
    const { data, error } = await supabase.from("field_visits").delete().eq("id", v.id).select("id");
    if (error || !data?.length) return alert("Could not delete: " + (error ? errMsg(error) : "not permitted"));
    if (v.photo_path) await supabase.storage.from("visit-photos").remove([v.photo_path]);
    setVisits((prev) => prev.filter((x) => x.id !== v.id));
    load();
  };

  const afterConvert = async (partner: PartnerRow) => {
    if (!converting) return;
    const { error } = await supabase.from("prospects").update({ converted_partner_id: partner.id, stage: "converted", next_followup_at: null }).eq("id", converting.id);
    if (error) alert("The partner was created but the prospect was not marked converted: " + errMsg(error));
    setConverting(null);
    setOpen(null);
    load();
  };

  if (!ready) return <BrandLoader fullScreen />;
  const setFilter = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  const current = open && open !== "new" ? open : null;

  return (
    <AdminLayout
      role={role} email={email} title="Prospects"
      actions={<>
        <button onClick={load} className={ghostBtn} aria-label="Refresh"><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /></button>
        <button onClick={() => setOpen("new")} className={primaryBtn}><Plus className="w-4 h-4" /><span className="hidden sm:inline">Add prospect</span></button>
      </>}
    >
      <SEO title="Prospects - Neoplatron Admin" noindex />
      <div className="max-w-6xl space-y-4">
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input className={`${input} pl-9`} placeholder="Search name, city, mobile" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className={`${input} !w-auto`} value={f.stage} onChange={(e) => setFilter("stage", e.target.value)}>
            <option value="">All stages</option>{STAGES.map((s) => <option key={s} value={s}>{STAGE_META[s].label}</option>)}
          </select>
          <select className={`${input} !w-auto`} value={f.category} onChange={(e) => setFilter("category", e.target.value)}>
            <option value="">All types</option>{CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
          <select className={`${input} !w-auto`} value={f.state} onChange={(e) => setFilter("state", e.target.value)}>
            <option value="">All states</option>{[...INDIAN_STATES].sort().map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className={`${input} !w-auto`} value={f.exec} onChange={(e) => setFilter("exec", e.target.value)}>
            <option value="">All executives</option><option value="none">Unassigned</option>
            {execs.map((x) => <option key={x.user_id} value={x.user_id}>{execLabel(x)}</option>)}
          </select>
        </div>

        {loading && prospects.length === 0 ? <BrandLoader text="Loading prospects..." /> : (
          <div className="rounded-2xl border border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-bg dark:bg-d-bg text-text-muted">
                  <tr>{["Prospect", "Type", "Location", "Stage", "Executive", "Follow-up", "Last visit"].map((h) => <th key={h} className="p-3 font-medium whitespace-nowrap">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border dark:divide-d-border">
                  {shown.map((p) => (
                    <tr key={p.id} onClick={() => setOpen(p)} className="cursor-pointer hover:bg-bg/60 dark:hover:bg-d-bg/60">
                      <td className="p-3"><div className="font-medium">{p.business_name}</div><div className="text-xs text-text-muted">{[p.contact_person, p.mobile].filter(Boolean).join(" · ")}</div></td>
                      <td className="p-3 whitespace-nowrap">{CATEGORY_LABEL[p.category]}</td>
                      <td className="p-3 whitespace-nowrap">{[p.city, p.state].filter(Boolean).join(", ") || "—"}</td>
                      <td className="p-3"><span className={`${badge} ${STAGE_META[p.stage].cls}`}>{STAGE_META[p.stage].label}</span></td>
                      <td className="p-3 whitespace-nowrap">{execOf(p.assigned_to) ?? <span className="text-text-muted">Unassigned</span>}</td>
                      <td className={`p-3 whitespace-nowrap ${followBucket(p.next_followup_at) === "overdue" ? "text-red-600" : ""}`}>{p.next_followup_at ? fmtYmd(p.next_followup_at) : "—"}</td>
                      <td className="p-3 whitespace-nowrap">{fmtDateTime(p.last_visited_at)}</td>
                    </tr>
                  ))}
                  {shown.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-text-muted">No prospects match.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {open && (
        <div className={overlay} onClick={() => setOpen(null)}>
          <div className={sheet} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center mb-4">
              <h2 className="text-lg font-bold flex-1">{current ? current.business_name : "Add prospect"}</h2>
              <button onClick={() => setOpen(null)} aria-label="Close"><X className="w-5 h-5" /></button>
            </div>
            <ProspectForm key={current?.updated_at ?? "new"} prospect={current} executives={execs} onSaved={() => { setOpen(null); load(); }} />

            {current && (
              <>
                <div className="mt-6 pt-4 border-t border-border dark:border-d-border">
                  {current.converted_partner_id ? (
                    <p className="text-sm text-emerald-600">Converted to a dealer. Find it under Dealers & Partners.</p>
                  ) : (
                    <button className={primaryBtn} onClick={() => setConverting(current)}>Convert to dealer / partner</button>
                  )}
                  {role === "master" && <button className="ml-3 text-sm text-red-500 hover:underline" onClick={() => removeProspect(current)}>Delete prospect</button>}
                </div>
                <h3 className="font-semibold mt-6 mb-2">Visits ({visits.length})</h3>
                <div className="space-y-3">
                  {visits.map((v) => (
                    <div key={v.id} className="flex gap-3 rounded-xl border border-border dark:border-d-border p-3">
                      <VisitPhoto path={v.photo_path} className="w-20 h-20 rounded-lg shrink-0" />
                      <div className="text-sm min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{fmtDateTime(v.checked_in_at)}</span>
                          <span className={`${badge} ${OUTCOME_META[v.outcome].cls}`}>{OUTCOME_META[v.outcome].label}</span>
                          <span className={`${badge} ${VERIFY_META[v.verification].cls}`}>{VERIFY_META[v.verification].label}</span>
                        </div>
                        <div className="text-xs text-text-muted dark:text-d-text-muted">
                          {v.executive_email} · <a className="text-primary hover:underline" href={mapsLink(v.lat, v.lng)} target="_blank" rel="noreferrer">Map</a>
                        </div>
                        {v.summary && <p className="text-xs">{v.summary}</p>}
                        {v.remarks && <p className="text-xs text-text-muted dark:text-d-text-muted">{v.remarks}</p>}
                        {role === "master" && <button className="text-xs text-red-500 hover:underline" onClick={() => removeVisit(v)}>Delete visit</button>}
                      </div>
                    </div>
                  ))}
                  {visits.length === 0 && <p className="text-sm text-text-muted dark:text-d-text-muted">No visits yet.</p>}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {converting && (
        <div className={`${overlay} !z-[60]`} onClick={() => setConverting(null)}>
          <div className={sheet} onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-1">Convert to partner</h2>
            <p className="text-sm text-text-muted dark:text-d-text-muted mb-4">Details are copied from the prospect. After saving, create the partner's login from Dealers & Partners.</p>
            <PartnerForm
              distributors={distributors}
              initial={{ type: "dealer", business_name: converting.business_name, contact_person: converting.contact_person, mobile: converting.mobile, address: converting.address, city: converting.city, state: converting.state }}
              submitLabel="Create partner and mark converted"
              onSaved={afterConvert}
            />
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
