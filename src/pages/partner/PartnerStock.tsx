import PartnerPage from "../../components/partner/PartnerPage";
import StockPanel from "../../components/partners/StockPanel";
import type { PartnerType } from "../../components/partners/partnerTypes";

export default function PartnerStock({ portal }: { portal: PartnerType }) {
  return (
    <PartnerPage portal={portal} title="Stock" perm="stock.view">
      {({ me }) => <div className="max-w-5xl"><StockPanel partnerId={me.partner.id} lowStock={me.low_stock} /></div>}
    </PartnerPage>
  );
}
