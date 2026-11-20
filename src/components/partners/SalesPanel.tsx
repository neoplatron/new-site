import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Plus } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import type { PartnerSaleRow } from "../../integrations/supabase/types";
import { useProducts } from "../../hooks/useProducts";
import { downloadCsv } from "../../utils/csv";
import BrandLoader from "../admin/BrandLoader";
import { fmtDate, fmtDateTime } from "../leads/leadTypes";
import SaleModal from "./SaleModal";
import { errMsg, ghostBtn, primaryBtn } from "./ui";

type Props = {
  // Limit to one partner. Leave out to list everything the signed-in user can see.
  partnerId?: string;
  // Show "Record sale" for this partner.
  recordFor?: string;
  canExport?: boolean;
  canDelete?: boolean;
  partnerName?: (id: string) => string | undefined;
};

export default function SalesPanel({ partnerId, recordFor, canExport, canDelete, partnerName }: Props) {
  const [rows, setRows] = useState<PartnerSaleRow[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [month, setMonth] = useState("");
  const { nameOf } = useProducts(true);

  const load = useCallback(async () => {
    let q = supabase.from("partner_sales").select("*").order("sold_at", { ascending: false }).limit(2000);
    if (partnerId) q = q.eq("partner_id", partnerId);
    const { data, error } = await q;
    if (error) { alert("Could not load sales: " + errMsg(error)); setRows([]); return; }
    setRows((data ?? []) as unknown as PartnerSaleRow[]);
  }, [partnerId]);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => (rows ?? []).filter((r) => !month || r.sold_at.startsWith(month)), [rows, month]);
  const kitName = (r: PartnerSaleRow) => (r.product_id ? nameOf(r.product_id) : r.product_label || "Kit not specified");
  const total = shown.reduce((n, r) => n + r.quantity, 0);
  const showPartner = !partnerId && !!partnerName;

  const remove = async (r: PartnerSaleRow) => {
    if (!confirm(`Delete invoice ${r.invoice_number ?? ""}? Stock is restored.`)) return;
    const { error } = await supabase.from("partner_sales").delete().eq("id", r.id);
    if (error) return alert("Could not delete: " + errMsg(error));
    load();
  };

  const exportCsv = () => downloadCsv(`sales-${month || "all"}.csv`, [
    [...(showPartner ? ["Partner"] : []), "Date and time", "Invoice no.", "Invoice date", "Kit", "Qty", "Customer", "Mobile", "Vehicle", "Notes"],
    ...shown.map((r) => [
      ...(showPartner ? [partnerName?.(r.partner_id) ?? ""] : []),
      new Date(r.sold_at).toLocaleString("en-IN"), r.invoice_number, r.invoice_date, kitName(r), r.quantity,
      r.customer_name, r.customer_mobile, r.vehicle_number, r.notes,
    ]),
  ]);

  if (!rows) return <BrandLoader text="Loading sales..." />;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input type="month" className="h-10 px-3 rounded-lg border border-border dark:border-d-border bg-bg dark:bg-d-bg text-sm" value={month} onChange={(e) => setMonth(e.target.value)} />
        <span className="text-sm text-text-muted dark:text-d-text-muted">{shown.length} sales · <b className="text-text dark:text-d-text">{total}</b> kits</span>
        <div className="ml-auto flex gap-2">
          {canExport && <button className={ghostBtn} onClick={exportCsv}><Download className="w-4 h-4" />CSV</button>}
          {recordFor && <button className={primaryBtn} onClick={() => setAdding(true)}><Plus className="w-4 h-4" />Record sale</button>}
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="text-sm text-text-muted dark:text-d-text-muted py-8 text-center">No sales recorded.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border dark:border-d-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg dark:bg-d-bg text-text-muted">
              <tr>
                {[...(showPartner ? ["Partner"] : []), "Date", "Invoice", "Kit", "Qty", "Customer", ...(canDelete ? [""] : [])].map((h, i) => <th key={i} className="p-3 font-medium whitespace-nowrap">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-d-border">
              {shown.map((r) => (
                <tr key={r.id}>
                  {showPartner && <td className="p-3">{partnerName?.(r.partner_id) ?? "—"}</td>}
                  <td className="p-3 whitespace-nowrap">{fmtDateTime(r.sold_at)}{r.source === "warranty" && <div><span className="inline-block px-1.5 py-0.5 text-[10px] rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600">Warranty card</span></div>}</td>
                  <td className="p-3 whitespace-nowrap">{r.invoice_number ?? "—"}<div className="text-xs text-text-muted">{fmtDate(r.invoice_date)}</div></td>
                  <td className="p-3">{kitName(r)}{r.source === "warranty" && <div className="text-xs text-text-muted">{r.kit_serial_number}</div>}</td>
                  <td className="p-3 tabular-nums font-medium">{r.quantity}</td>
                  <td className="p-3">{r.customer_name ?? "—"}<div className="text-xs text-text-muted">{[r.customer_mobile, r.vehicle_number].filter(Boolean).join(" · ")}</div></td>
                  {canDelete && <td className="p-3"><button onClick={() => remove(r)} className="text-xs text-red-500 hover:underline">Delete</button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {adding && recordFor && <SaleModal partnerId={recordFor} onClose={() => setAdding(false)} onSaved={() => { setAdding(false); load(); }} />}
    </div>
  );
}
