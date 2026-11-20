import PartnerPage from "../../components/partner/PartnerPage";
import WarrantyList from "../../components/partners/WarrantyList";
import type { PartnerType } from "../../components/partners/partnerTypes";

export default function PartnerWarranty({ portal }: { portal: PartnerType }) {
  return (
    <PartnerPage portal={portal} title="Warranty" perm="warranty.view">
      {() => <div className="max-w-6xl"><WarrantyList /></div>}
    </PartnerPage>
  );
}
