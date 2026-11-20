import { useState, type ReactNode } from "react";
import { Trash2, X } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import PartnerForm from "./PartnerForm";
import PartnerLoginPanel from "./PartnerLoginPanel";
import PermissionsPanel from "./PermissionsPanel";
import WarrantyList from "./WarrantyList";
import { TYPE_META, type PartnerRow, type PartnerTypeSettingsRow } from "./partnerTypes";
import { badge, errMsg } from "./ui";

export type DrawerTab = { id: string; label: string; render: (p: PartnerRow) => ReactNode };

type Props = {
  partner: PartnerRow;
  partners: PartnerRow[];
  settings: PartnerTypeSettingsRow[];
  canDelete: boolean;
  extraTabs?: DrawerTab[];
  onChanged: (p: PartnerRow) => void;
  onDeleted: (id: string) => void;
  onClose: () => void;
};

export default function PartnerDrawer({ partner, partners, settings, canDelete, extraTabs = [], onChanged, onDeleted, onClose }: Props) {
  const [tab, setTab] = useState("profile");
  const tabs: DrawerTab[] = [
    {
      id: "profile", label: "Profile",
      render: (p) => <PartnerForm key={p.updated_at} partner={p} distributors={partners.filter((d) => d.type === "distributor" && d.id !== p.id)} onSaved={onChanged} />,
    },
    { id: "login", label: "Login", render: (p) => <PartnerLoginPanel key={p.user_id ?? "none"} partner={p} onChanged={() => reload(p.id)} /> },
    {
      id: "permissions", label: "Permissions",
      render: (p) => <PermissionsPanel key={p.updated_at} partner={p} settings={settings.find((s) => s.type === p.type)} onSaved={onChanged} />,
    },
    ...extraTabs,
    { id: "warranty", label: "Warranty", render: (p) => <WarrantyList partnerId={p.id} /> },
  ];

  const reload = async (id: string) => {
    const { data } = await supabase.from("partners").select("*").eq("id", id).single();
    if (data) onChanged(data as unknown as PartnerRow);
  };

  const remove = async () => {
    if (!confirm(`Delete ${partner.business_name}? This also permanently deletes its sales, orders and stock history, and removes its login access. Consider setting it to Inactive instead. This cannot be undone.`)) return;
    const { data, error } = await supabase.from("partners").delete().eq("id", partner.id).select("id");
    if (error) return alert("Could not delete: " + errMsg(error));
    if (!data?.length) return alert("Not permitted to delete this partner.");
    onDeleted(partner.id);
  };

  const parent = partners.find((p) => p.id === partner.parent_id);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose}>
      <aside
        className="w-full max-w-3xl h-full overflow-y-auto bg-bg dark:bg-d-bg text-text dark:text-d-text shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-bg-light dark:bg-d-bg-light border-b border-border dark:border-d-border px-4 sm:px-6 pt-4">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold truncate">{partner.business_name}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs">
                <span className={`${badge} ${TYPE_META[partner.type].cls}`}>{TYPE_META[partner.type].label}</span>
                <span className={`${badge} ${partner.status === "active" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" : "bg-zinc-500/10 text-zinc-500 border-zinc-500/30"}`}>{partner.status}</span>
                <span className="font-mono text-text-muted dark:text-d-text-muted">Code {partner.seller_code}</span>
                {parent && <span className="text-text-muted dark:text-d-text-muted">Under {parent.business_name}</span>}
              </div>
            </div>
            {canDelete && <button onClick={remove} className="p-2 rounded-lg text-text-muted hover:text-red-500" aria-label="Delete partner" title="Delete"><Trash2 className="w-4 h-4" /></button>}
            <button onClick={onClose} className="p-2 rounded-lg text-text-muted" aria-label="Close"><X className="w-5 h-5" /></button>
          </div>
          <div className="flex gap-1 overflow-x-auto mt-3 -mb-px">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${tab === t.id ? "border-primary text-primary" : "border-transparent text-text-muted dark:text-d-text-muted hover:text-text dark:hover:text-d-text"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="p-4 sm:p-6">{tabs.find((t) => t.id === tab)?.render(partner)}</div>
      </aside>
    </div>
  );
}
