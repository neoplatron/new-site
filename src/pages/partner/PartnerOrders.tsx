import PartnerPage from "../../components/partner/PartnerPage";
import { MoqBar, thisMonth, useMoq } from "../../components/partners/Moq";
import OrdersPanel from "../../components/partners/OrdersPanel";
import type { PartnerType } from "../../components/partners/partnerTypes";
import { card } from "../../components/partners/ui";
import type { PartnerCtx } from "../../components/partner/PartnerPage";

function Body({ me, can }: PartnerCtx) {
  const month = thisMonth();
  const rows = useMoq(month);
  const row = rows?.find((r) => r.partner_id === me.partner.id);
  const hint = row?.moq != null ? `This month: ${row.ordered} of ${row.moq} kits ordered. ${row.pending > 0 ? `${row.pending} more to meet your minimum.` : "Minimum met; extra quantity is welcome."}` : undefined;
  return (
    <div className="max-w-4xl space-y-4">
      {can("moq.view") && (
        <section className={`${card} p-5`}>
          <h2 className="font-bold mb-2">Monthly minimum ({month})</h2>
          {rows ? <MoqBar row={row} month={month} /> : <p className="text-sm">Loading…</p>}
        </section>
      )}
      <OrdersPanel partnerId={me.partner.id} createFor={can("orders.create") ? me.partner.id : undefined} moqHint={hint} showStatusFilter />
    </div>
  );
}

export default function PartnerOrders({ portal }: { portal: PartnerType }) {
  return <PartnerPage portal={portal} title="Purchase Orders" perm="orders.view">{(ctx) => <Body {...ctx} />}</PartnerPage>;
}
