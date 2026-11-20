import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import BrandLoader from "../../components/admin/BrandLoader";
import SEO from "../../components/SEO";
import SalesPanel from "../../components/partners/SalesPanel";
import { TYPE_META, type PartnerRow } from "../../components/partners/partnerTypes";
import { input } from "../../components/partners/ui";
import { supabase } from "../../integrations/supabase/client";
import { useRequireRole } from "../../hooks/useRequireRole";

// Every partner's sales in one list: manual entries and customers who registered a warranty.
export default function AllSales() {
  const { role, email, ready } = useRequireRole(["master", "admin"]);
  const [partners, setPartners] = useState<PartnerRow[]>([]);
  const [partnerId, setPartnerId] = useState("");

  useEffect(() => {
    if (!ready) return;
    supabase.from("partners").select("*").order("business_name")
      .then(({ data }) => setPartners((data ?? []) as unknown as PartnerRow[]));
  }, [ready]);
  const names = useMemo(() => new Map(partners.map((p) => [p.id, p.business_name])), [partners]);

  if (!ready) return <BrandLoader fullScreen />;
  return (
    <AdminLayout
      role={role} email={email} title="Sales"
      actions={
        <select className={`${input} !w-52`} value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>
          <option value="">All partners</option>
          {partners.map((p) => <option key={p.id} value={p.id}>{p.business_name} ({TYPE_META[p.type].label})</option>)}
        </select>
      }
    >
      <SEO title="Sales - Neoplatron Admin" noindex />
      <div className="max-w-6xl">
        {/* Remount when the partner changes so the list reloads. Record sale appears once one partner is chosen. */}
        <SalesPanel key={partnerId || "all"} partnerId={partnerId || undefined} recordFor={partnerId || undefined}
          partnerName={(id) => names.get(id)} canExport canDelete />
      </div>
    </AdminLayout>
  );
}
