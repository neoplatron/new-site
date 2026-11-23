import { useState } from "react";
import { CheckCircle2, Search, ShieldAlert, XCircle } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import { fmtDate } from "../leads/leadTypes";
import { card, input, primaryBtn } from "./ui";

type Result = {
  verification_uid: string; valid_till: string; active: boolean; own: boolean
  details: Record<string, unknown> | null
};

// Field order and labels for the full record; anything else in the record is shown after these.
export const LABELS: Record<string, string> = {
  customer_name: "Customer", phone: "Phone", email: "Email", customer_address: "Address", city: "City", state: "State",
  pin_code: "PIN code", warranty_type: "Warranty type", product_type: "Product", install_product_type: "Kit type",
  kit_serial_number: "Kit serial no.", vehicle_number: "Vehicle number", vehicle_company: "Vehicle make",
  vehicle_model: "Vehicle model", fuel_type: "Fuel", kms_driven: "KMs driven", installation_date: "Installed on",
  installed_by: "Installed by", garage_name: "Garage", invoice_number: "Invoice no.", invoice_date: "Invoice date",
  seller_code_used: "Seller code", registration_date: "Registered on", created_at: "Created",
};
const DATE_KEYS = new Set(["installation_date", "invoice_date", "registration_date", "created_at"]);
export const show = (k: string, v: unknown) => (DATE_KEYS.has(k) && typeof v === "string" ? fmtDate(v) : String(v));
export const fields = (d: Record<string, unknown>) =>
  Object.entries(d)
    .filter(([k, v]) => !["verification_uid", "id", "valid_till", "active"].includes(k) && v !== null && v !== "" && typeof v !== "object")
    .sort(([a], [b]) => {
      const ia = Object.keys(LABELS).indexOf(a), ib = Object.keys(LABELS).indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });

// Check any warranty by UID or vehicle number. Installed with your seller code: basic details.
// Anyone else's: only whether it is active and the date it is valid till.
export default function WarrantyCheck() {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<Result[] | null>(null);

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim().length < 4) { setError("Enter a warranty UID or vehicle number."); return; }
    setBusy(true); setError(""); setResults(null);
    const { data, error: err } = await supabase.rpc("partner_check_warranty" as any, { q });
    setBusy(false);
    if (err) setError(err.message.includes("partner_check_warranty") ? "Warranty check is not available yet. Please try again later." : err.message);
    else setResults((data ?? []) as unknown as Result[]);
  };

  return (
    <section className={`${card} p-5 space-y-4`}>
      <div>
        <h2 className="font-bold">Check warranty</h2>
        <p className="text-sm text-text-muted dark:text-d-text-muted">
          Enter the warranty UID or vehicle number. Warranties installed with your seller code show all details; others show only whether they are active and the valid-till date.
        </p>
      </div>
      <form onSubmit={check} className="flex gap-2 max-w-xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input className={`${input} pl-9`} placeholder="Warranty UID or vehicle number" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button type="submit" disabled={busy} className={primaryBtn}>{busy ? "Checking…" : "Check"}</button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {results && results.length === 0 && <p className="text-sm text-text-muted dark:text-d-text-muted">No warranty found for that UID or vehicle number.</p>}
      <div className="space-y-3">
        {results?.map((r) => (
          <div key={r.verification_uid} className="rounded-xl border border-border dark:border-d-border p-4 flex flex-wrap items-start gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${r.active ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-600"}`}>
              {r.active ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            </div>
            <div className="flex-1 min-w-[200px]">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-semibold">{r.verification_uid}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.active ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-600"}`}>
                  {r.active ? "Active" : "Expired"}
                </span>
              </div>
              <div className="text-sm mt-1">Valid till <b>{fmtDate(r.valid_till)}</b></div>
              {r.own && r.details ? (
                <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  {fields(r.details).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-text-muted dark:text-d-text-muted">{LABELS[k] ?? k.replace(/_/g, " ")}</dt>
                      <dd className="break-words">{show(k, v)}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-2 text-xs text-text-muted dark:text-d-text-muted inline-flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" /> Not installed with your seller code, so only the status is shown.
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
