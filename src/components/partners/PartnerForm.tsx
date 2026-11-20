import { useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import { INDIAN_STATES } from "../../data/indianStates";
import { PARTNER_TYPES, TYPE_META, type PartnerRow, type PartnerType } from "./partnerTypes";
import { errMsg, input, label, primaryBtn } from "./ui";

type Props = {
  partner?: PartnerRow | null;
  distributors: PartnerRow[];
  // Pre-filled values, e.g. when converting a prospect into a partner.
  initial?: Partial<PartnerRow>;
  onSaved: (p: PartnerRow) => void;
  submitLabel?: string;
};

const blank = (v?: string | null) => v ?? "";
const num = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.floor(Number(v))));

export default function PartnerForm({ partner, distributors, initial, onSaved, submitLabel }: Props) {
  const src = partner ?? (initial as PartnerRow | undefined);
  const [f, setF] = useState({
    type: (src?.type ?? "dealer") as PartnerType,
    business_name: blank(src?.business_name),
    contact_person: blank(src?.contact_person),
    mobile: blank(src?.mobile),
    email: blank(src?.email),
    address: blank(src?.address),
    city: blank(src?.city),
    state: blank(src?.state),
    gst_number: blank(src?.gst_number),
    parent_id: blank(src?.parent_id),
    status: (src?.status ?? "active") as "active" | "inactive",
    notes: blank(src?.notes),
    moq_override: src?.moq_override != null ? String(src.moq_override) : "",
    low_stock_threshold: src?.low_stock_threshold != null ? String(src.low_stock_threshold) : "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!f.business_name.trim()) return setError("Business name is required.");
    if (f.mobile.trim() && !/^(\+?91)?[6-9]\d{9}$/.test(f.mobile.replace(/[\s-]+/g, ""))) {
      return setError("Enter a valid 10-digit mobile number.");
    }
    setSaving(true);
    const row = {
      type: f.type,
      business_name: f.business_name.trim(),
      contact_person: f.contact_person.trim() || null,
      mobile: f.mobile.replace(/[\s-]+/g, "") || null,
      email: f.email.trim() || null,
      address: f.address.trim() || null,
      city: f.city.trim() || null,
      state: f.state || null,
      gst_number: f.gst_number.trim().toUpperCase() || null,
      parent_id: f.type === "distributor" ? null : f.parent_id || null,
      status: f.status,
      notes: f.notes.trim() || null,
      moq_override: num(f.moq_override),
      low_stock_threshold: num(f.low_stock_threshold),
    };
    const q = partner
      ? supabase.from("partners").update(row).eq("id", partner.id)
      : supabase.from("partners").insert(row);
    const { data, error: err } = await q.select("*").single();
    setSaving(false);
    if (err) return setError(errMsg(err));
    onSaved(data as unknown as PartnerRow);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={label}>Partner type</label>
          <select className={input} value={f.type} onChange={(e) => set("type", e.target.value as PartnerType)}>
            {PARTNER_TYPES.map((t) => <option key={t} value={t}>{TYPE_META[t].label}</option>)}
          </select>
        </div>
        <div>
          <label className={label}>Status</label>
          <select className={input} value={f.status} onChange={(e) => set("status", e.target.value as "active" | "inactive")}>
            <option value="active">Active</option>
            <option value="inactive">Inactive (login and seller code stop working)</option>
          </select>
        </div>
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
          <label className={label}>Email</label>
          <input className={input} type="email" value={f.email} onChange={(e) => set("email", e.target.value)} />
        </div>
        <div>
          <label className={label}>GST number</label>
          <input className={`${input} uppercase`} value={f.gst_number} onChange={(e) => set("gst_number", e.target.value)} maxLength={15} />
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
            {[...INDIAN_STATES].sort().map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        {f.type !== "distributor" && (
          <div className="sm:col-span-2">
            <label className={label}>Linked distributor (optional)</label>
            <select className={input} value={f.parent_id} onChange={(e) => set("parent_id", e.target.value)}>
              <option value="">None (works directly with Neoplatron)</option>
              {distributors.map((d) => <option key={d.id} value={d.id}>{d.business_name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className={label}>Monthly MOQ (blank = category default)</label>
          <input className={input} inputMode="numeric" value={f.moq_override} onChange={(e) => set("moq_override", e.target.value.replace(/\D/g, ""))} />
        </div>
        <div>
          <label className={label}>Low-stock level (blank = category default)</label>
          <input className={input} inputMode="numeric" value={f.low_stock_threshold} onChange={(e) => set("low_stock_threshold", e.target.value.replace(/\D/g, ""))} />
        </div>
        <div className="sm:col-span-2">
          <label className={label}>Internal notes</label>
          <textarea className={`${input} h-20 py-2`} value={f.notes} onChange={(e) => set("notes", e.target.value)} />
        </div>
      </div>
      {partner && (
        <p className="text-xs text-text-muted dark:text-d-text-muted">
          Seller code for the warranty form: <span className="font-mono font-semibold text-text dark:text-d-text">{partner.seller_code}</span>
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={saving} className={primaryBtn}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : submitLabel ?? (partner ? "Save changes" : "Add partner")}
      </button>
    </form>
  );
}
