import { useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import type { ProspectRow } from "../../integrations/supabase/types";
import { INDIAN_STATES } from "../../data/indianStates";
import { errMsg, input, label, primaryBtn } from "../partners/ui";
import { CATEGORIES, CATEGORY_LABEL, EXEC_STAGES, STAGES, STAGE_META, execLabel, type Executive } from "./fieldTypes";

type Props = {
  prospect?: ProspectRow | null;
  // Admins can assign an executive and mark prospects converted; executives cannot.
  executives?: Executive[];
  onSaved: (p: ProspectRow) => void;
};

const blank = (v?: string | null) => v ?? "";

export default function ProspectForm({ prospect, executives, onSaved }: Props) {
  const admin = !!executives;
  const [f, setF] = useState({
    business_name: blank(prospect?.business_name), contact_person: blank(prospect?.contact_person),
    mobile: blank(prospect?.mobile), address: blank(prospect?.address), city: blank(prospect?.city),
    state: blank(prospect?.state), category: prospect?.category ?? "garage", stage: prospect?.stage ?? "new",
    notes: blank(prospect?.notes), assigned_to: blank(prospect?.assigned_to),
    next_followup_at: blank(prospect?.next_followup_at),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!f.business_name.trim()) return setError("Business name is required.");
    const mobile = f.mobile.replace(/[\s-]+/g, "");
    if (mobile && !/^(\+?91)?[6-9]\d{9}$/.test(mobile)) return setError("Enter a valid 10-digit mobile number.");
    setSaving(true);
    const row = {
      business_name: f.business_name.trim(), contact_person: f.contact_person.trim() || null, mobile: mobile || null,
      address: f.address.trim() || null, city: f.city.trim() || null, state: f.state || null,
      category: f.category, stage: f.stage, notes: f.notes.trim() || null,
      next_followup_at: f.next_followup_at || null,
      ...(admin ? { assigned_to: f.assigned_to || null } : {}),
    };
    const q = prospect ? supabase.from("prospects").update(row).eq("id", prospect.id) : supabase.from("prospects").insert(row);
    const { data, error: err } = await q.select("*").single();
    setSaving(false);
    if (err) return setError(errMsg(err));
    onSaved(data as unknown as ProspectRow);
  };

  const stages = admin ? STAGES : EXEC_STAGES;

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className={label}>Business name *</label>
          <input className={input} value={f.business_name} onChange={(e) => set("business_name", e.target.value)} required />
        </div>
        <div>
          <label className={label}>Contact person</label>
          <input className={input} value={f.contact_person} onChange={(e) => set("contact_person", e.target.value)} />
        </div>
        <div>
          <label className={label}>Mobile</label>
          <input className={input} inputMode="tel" value={f.mobile} onChange={(e) => set("mobile", e.target.value)} />
        </div>
        <div>
          <label className={label}>Business type</label>
          <select className={input} value={f.category} onChange={(e) => set("category", e.target.value as typeof f.category)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
        </div>
        <div>
          <label className={label}>Interest status</label>
          <select className={input} value={f.stage} onChange={(e) => set("stage", e.target.value as typeof f.stage)} disabled={f.stage === "converted" && !admin}>
            {(f.stage === "converted" && !stages.includes("converted") ? [...stages, "converted" as const] : stages).map((s) => <option key={s} value={s}>{STAGE_META[s].label}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className={label}>Address</label>
          <input className={input} value={f.address} onChange={(e) => set("address", e.target.value)} />
        </div>
        <div>
          <label className={label}>City</label>
          <input className={input} value={f.city} onChange={(e) => set("city", e.target.value)} />
        </div>
        <div>
          <label className={label}>State</label>
          <select className={input} value={f.state} onChange={(e) => set("state", e.target.value)}>
            <option value="">Select state</option>
            {[...INDIAN_STATES].sort().map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className={label}>Next follow-up</label>
          <input className={input} type="date" value={f.next_followup_at} onChange={(e) => set("next_followup_at", e.target.value)} />
        </div>
        {admin && (
          <div>
            <label className={label}>Assigned executive</label>
            <select className={input} value={f.assigned_to} onChange={(e) => set("assigned_to", e.target.value)}>
              <option value="">Unassigned</option>
              {executives!.map((x) => <option key={x.user_id} value={x.user_id}>{execLabel(x)}</option>)}
            </select>
          </div>
        )}
        <div className="sm:col-span-2">
          <label className={label}>Discussion notes</label>
          <textarea className={`${input} h-20 py-2`} value={f.notes} onChange={(e) => set("notes", e.target.value)} />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className={primaryBtn} disabled={saving}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : prospect ? "Save changes" : "Add prospect"}</button>
    </form>
  );
}
