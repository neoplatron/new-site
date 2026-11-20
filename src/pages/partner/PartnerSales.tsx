import PartnerPage from "../../components/partner/PartnerPage";
import SalesPanel from "../../components/partners/SalesPanel";
import type { PartnerType } from "../../components/partners/partnerTypes";

export default function PartnerSales({ portal }: { portal: PartnerType }) {
  return (
    <PartnerPage portal={portal} title="Sales" perm="sales.view">
      {({ me, can }) => (
        <div className="max-w-6xl">
          <SalesPanel partnerId={me.partner.id} recordFor={can("sales.create") ? me.partner.id : undefined} canExport={can("reports.export")} />
        </div>
      )}
    </PartnerPage>
  );
}
