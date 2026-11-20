import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import BrandLoader from "../admin/BrandLoader";
import { fmtDate } from "../leads/leadTypes";
import { input } from "./ui";

type Row = {
  id: string; verification_uid: string; warranty_type: string; customer_name: string; phone: string | null
  city: string; state: string; product_type: string; vehicle_number: string | null
  installation_date: string; invoice_number: string; seller_code_used: string | null; created_at: string
};

// Warranty registrations made with a partner's seller code. `partnerId` is for admins viewing one
// partner; partners call it without an id and get their own (plus linked partners with network.view).
export default function WarrantyList({ partnerId }: { partnerId?: string }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let off = false;
    supabase.rpc("partner_warranties", { for_partner: partnerId ?? null }).then(({ data, error: err }) => {
      if (off) return;
      if (err) setError(err.message);
      else setRows((data ?? []) as unknown as Row[]);
    });
    return () => { off = true; };
  }, [partnerId]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (rows ?? []).filter((r) =>
      !s || [r.verification_uid, r.customer_name, r.phone, r.vehicle_number, r.invoice_number].some((v) => v?.toLowerCase().includes(s)));
  }, [rows, q]);

  if (error) return <p className="text-sm text-red-600">Could not load warranty records: {error}</p>;
  if (!rows) return <BrandLoader text="Loading warranty records..." />;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input className={`${input} pl-9`} placeholder="Search customer, UID, vehicle, invoice" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <span className="text-sm text-text-muted dark:text-d-text-muted">{shown.length} of {rows.length}</span>
      </div>
      {shown.length === 0 ? (
        <p className="text-sm text-text-muted dark:text-d-text-muted py-8 text-center">No warranty registrations yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border dark:border-d-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg dark:bg-d-bg text-text-muted">
              <tr>
                {["UID", "Customer", "Product", "Vehicle", "Installed", "Invoice"].map((h) => <th key={h} className="p-3 font-medium whitespace-nowrap">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-d-border">
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-mono text-xs">{r.verification_uid}</td>
                  <td className="p-3"><div className="font-medium">{r.customer_name}</div><div className="text-xs text-text-muted">{r.phone} · {r.city}</div></td>
                  <td className="p-3">{r.product_type}<div className="text-xs text-text-muted capitalize">{r.warranty_type}</div></td>
                  <td className="p-3 whitespace-nowrap">{r.vehicle_number ?? "—"}</td>
                  <td className="p-3 whitespace-nowrap">{fmtDate(r.installation_date)}</td>
                  <td className="p-3 whitespace-nowrap">{r.invoice_number}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
