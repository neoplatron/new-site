import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import BrandLoader from "../../components/admin/BrandLoader";
import SEO from "../../components/SEO";
import NewOrderModal from "../../components/partners/NewOrderModal";
import OrdersPanel from "../../components/partners/OrdersPanel";
import type { PartnerRow } from "../../components/partners/partnerTypes";
import { ghostBtn, input } from "../../components/partners/ui";
import { supabase } from "../../integrations/supabase/client";
import { useRequireRole } from "../../hooks/useRequireRole";

// Every partner's purchase orders in one queue; admins move them through the statuses.
export default function PartnerOrders() {
  const { role, email, ready } = useRequireRole(["master", "admin"]);
  const [partners, setPartners] = useState<PartnerRow[]>([]);
  const [onBehalf, setOnBehalf] = useState("");
  const [creating, setCreating] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!ready) return;
    supabase.from("partners").select("*").order("business_name").then(({ data }) => setPartners((data ?? []) as unknown as PartnerRow[]));
  }, [ready]);
  const names = useMemo(() => new Map(partners.map((p) => [p.id, p.business_name])), [partners]);

  if (!ready) return <BrandLoader fullScreen />;
  return (
    <AdminLayout
      role={role} email={email} title="Purchase Orders"
      actions={
        <div className="flex gap-2">
          <select className={`${input} !w-44 hidden sm:block`} value={onBehalf} onChange={(e) => setOnBehalf(e.target.value)}>
            <option value="">Order for a partner…</option>
            {partners.filter((p) => p.status === "active").map((p) => <option key={p.id} value={p.id}>{p.business_name}</option>)}
          </select>
          <button className={ghostBtn} disabled={!onBehalf} onClick={() => setCreating(true)}>Create</button>
        </div>
      }
    >
      <SEO title="Purchase Orders - Neoplatron Admin" noindex />
      <div className="max-w-4xl">
        <OrdersPanel key={version} admin canDelete={role === "master"} showStatusFilter partnerName={(id) => names.get(id)} />
      </div>
      {creating && onBehalf && (
        <NewOrderModal forPartner={onBehalf} onClose={() => setCreating(false)} onCreated={() => { setCreating(false); setVersion((v) => v + 1); }} />
      )}
    </AdminLayout>
  );
}
