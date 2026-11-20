import { useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import { PARTNER_PERMISSIONS, TYPE_META, effectivePermission, type PartnerRow, type PartnerTypeSettingsRow } from "./partnerTypes";
import { errMsg, input, primaryBtn } from "./ui";

type Choice = "inherit" | "allow" | "deny";

// Per-partner overrides on top of the category defaults (edited under Partner Settings).
export default function PermissionsPanel({
  partner, settings, onSaved,
}: { partner: PartnerRow; settings: PartnerTypeSettingsRow | undefined; onSaved: (p: PartnerRow) => void }) {
  const [choices, setChoices] = useState<Record<string, Choice>>(() =>
    Object.fromEntries(PARTNER_PERMISSIONS.map(({ key }) => {
      const o = partner.permission_overrides[key];
      return [key, o === undefined ? "inherit" : o ? "allow" : "deny"] as [string, Choice];
    })),
  );
  const [saving, setSaving] = useState(false);

  const overridesOf = (c: Record<string, Choice>) => {
    const o: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(c)) if (v !== "inherit") o[k] = v === "allow";
    return o;
  };

  const save = async () => {
    setSaving(true);
    const { data, error } = await supabase
      .from("partners").update({ permission_overrides: overridesOf(choices) }).eq("id", partner.id).select("*").single();
    setSaving(false);
    if (error) return alert("Could not save permissions: " + errMsg(error));
    onSaved(data as unknown as PartnerRow);
  };

  return (
    <div className="space-y-4 max-w-xl">
      <p className="text-sm text-text-muted dark:text-d-text-muted">
        Starts from the <b>{TYPE_META[partner.type].label}</b> defaults. Choose Allow or Deny to change it for this partner only.
      </p>
      <div className="divide-y divide-border dark:divide-d-border rounded-xl border border-border dark:border-d-border">
        {PARTNER_PERMISSIONS.map(({ key, label }) => {
          const def = settings?.permissions[key] ?? false;
          const eff = effectivePermission(key, settings, overridesOf(choices));
          return (
            <div key={key} className="flex items-center gap-3 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">{label}</div>
                <div className={`text-xs ${eff ? "text-emerald-600" : "text-text-muted dark:text-d-text-muted"}`}>{eff ? "Allowed" : "Not allowed"}</div>
              </div>
              <select
                className={`${input} !w-44`}
                value={choices[key]}
                onChange={(e) => setChoices((c) => ({ ...c, [key]: e.target.value as Choice }))}
              >
                <option value="inherit">Default ({def ? "allow" : "deny"})</option>
                <option value="allow">Allow</option>
                <option value="deny">Deny</option>
              </select>
            </div>
          );
        })}
      </div>
      <button onClick={save} disabled={saving} className={primaryBtn}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save permissions"}
      </button>
    </div>
  );
}
