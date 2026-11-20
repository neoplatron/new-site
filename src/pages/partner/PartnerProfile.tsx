import { useState } from "react";
import { Loader2 } from "lucide-react";
import PartnerPage from "../../components/partner/PartnerPage";
import { INDIAN_STATES } from "../../data/indianStates";
import { supabase } from "../../integrations/supabase/client";
import { TYPE_META, type MyPartner, type PartnerType } from "../../components/partners/partnerTypes";
import { card, errMsg, input, label, primaryBtn } from "../../components/partners/ui";

function ProfileForm({ me, editable, onSaved }: { me: MyPartner; editable: boolean; onSaved: () => void }) {
  const p = me.partner;
  const [f, setF] = useState({
    contact_person: p.contact_person ?? "", mobile: p.mobile ?? "", email: p.email ?? "", address: p.address ?? "",
    city: p.city ?? "", state: p.state ?? "", gst_number: p.gst_number ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof f, v: string) => { setF((x) => ({ ...x, [k]: v })); setSaved(false); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.rpc("update_my_partner_profile", { profile: { ...f, gst_number: f.gst_number.toUpperCase() } });
    setSaving(false);
    if (error) return alert("Could not save: " + errMsg(error));
    setSaved(true);
    onSaved();
  };

  const field = (k: keyof typeof f, l: string, extra?: string) => (
    <div className={extra}>
      <label className={label}>{l}</label>
      <input className={input} value={f[k]} disabled={!editable} onChange={(e) => set(k, e.target.value)} />
    </div>
  );

  return (
    <form onSubmit={submit} className={`${card} p-5 space-y-4`}>
      <div className="grid sm:grid-cols-2 gap-4">
        {field("contact_person", "Contact person")}
        {field("mobile", "Mobile")}
        {field("email", "Email")}
        {field("gst_number", "GST number")}
        {field("address", "Address", "sm:col-span-2")}
        {field("city", "City")}
        <div>
          <label className={label}>State</label>
          <select className={input} value={f.state} disabled={!editable} onChange={(e) => set("state", e.target.value)}>
            <option value="">Select state</option>
            {[...INDIAN_STATES].sort().map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {editable ? (
        <div className="flex items-center gap-3">
          <button className={primaryBtn} disabled={saving}>{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save profile"}</button>
          {saved && <span className="text-sm text-emerald-600">Saved</span>}
        </div>
      ) : <p className="text-sm text-text-muted dark:text-d-text-muted">Contact Neoplatron to change these details.</p>}
    </form>
  );
}

export default function PartnerProfile({ portal }: { portal: PartnerType }) {
  return (
    <PartnerPage portal={portal} title="Profile">
      {({ me, can, reload }) => (
        <div className="max-w-3xl space-y-4">
          <div className={`${card} p-5`}>
            <div className="text-lg font-bold">{me.partner.business_name}</div>
            <div className="text-sm text-text-muted dark:text-d-text-muted mt-1">
              {TYPE_META[me.partner.type].label}
              {me.parent_name && <> · under {me.parent_name}</>}
              {" · "}Seller code <span className="font-mono text-text dark:text-d-text">{me.partner.seller_code}</span>
            </div>
            <p className="text-xs text-text-muted dark:text-d-text-muted mt-2">Give this seller code to customers or installers so warranty registrations are linked to you.</p>
          </div>
          <ProfileForm me={me} editable={can("profile.edit")} onSaved={reload} />
        </div>
      )}
    </PartnerPage>
  );
}
