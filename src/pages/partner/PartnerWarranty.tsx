import PartnerPage from "../../components/partner/PartnerPage";
import WarrantyCheck from "../../components/partners/WarrantyCheck";
import WarrantyList from "../../components/partners/WarrantyList";
import type { PartnerType } from "../../components/partners/partnerTypes";

export default function PartnerWarranty({ portal }: { portal: PartnerType }) {
  return (
    <PartnerPage portal={portal} title="Warranty" perm="warranty.view">
      {() => (
        <div className="max-w-6xl space-y-6">
          <WarrantyCheck />
          <div>
            <h2 className="font-bold mb-2">Your installations</h2>
            <WarrantyList />
          </div>
        </div>
      )}
    </PartnerPage>
  );
}
