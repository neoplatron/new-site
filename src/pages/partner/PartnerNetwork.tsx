import { useEffect, useMemo, useState } from "react";
import PartnerPage from "../../components/partner/PartnerPage";
import { MoqBar, thisMonth, useMoq } from "../../components/partners/Moq";
import SalesPanel from "../../components/partners/SalesPanel";
import { TYPE_META, type PartnerRow, type PartnerType } from "../../components/partners/partnerTypes";
import { badge, card } from "../../components/partners/ui";
import { supabase } from "../../integrations/supabase/client";
import type { PartnerCtx } from "../../components/partner/PartnerPage";

// A distributor's linked dealers and franchises (needs network.view).
function Body({ me, can }: PartnerCtx) {
  const [kids, setKids] = useState<PartnerRow[] | null>(null);
  const month = thisMonth();
  const moq = useMoq(month);

  useEffect(() => {
    supabase.from("partners").select("*").eq("parent_id", me.partner.id).order("business_name")
      .then(({ data }) => setKids((data ?? []) as unknown as PartnerRow[]));
  }, [me.partner.id]);

  const names = useMemo(() => new Map((kids ?? []).map((k) => [k.id, k.business_name])), [kids]);

  return (
    <div className="max-w-5xl space-y-6">
      {!kids ? <p className="text-sm">Loading…</p> : kids.length === 0 ? (
        <p className="text-sm text-text-muted dark:text-d-text-muted">No dealers are linked to you yet.</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {kids.map((k) => (
            <div key={k.id} className={`${card} p-4 space-y-2`}>
              <div className="flex items-center gap-2">
                <span className="font-semibold flex-1 truncate">{k.business_name}</span>
                <span className={`${badge} ${TYPE_META[k.type].cls}`}>{TYPE_META[k.type].label}</span>
              </div>
              <div className="text-xs text-text-muted dark:text-d-text-muted">{[k.city, k.state].filter(Boolean).join(", ")} {k.mobile && `· ${k.mobile}`}</div>
              {can("moq.view") && <MoqBar row={moq?.find((r) => r.partner_id === k.id)} month={month} />}
            </div>
          ))}
        </div>
      )}
      {can("sales.view") && kids && kids.length > 0 && (
        <section>
          <h2 className="font-bold mb-2">Sales by your dealers</h2>
          <SalesPanel partnerName={(id) => names.get(id)} canExport={can("reports.export")} />
        </section>
      )}
    </div>
  );
}

export default function PartnerNetwork({ portal }: { portal: PartnerType }) {
  return <PartnerPage portal={portal} title="My Dealers" perm="network.view">{(ctx) => <Body {...ctx} />}</PartnerPage>;
}
