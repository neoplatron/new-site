import { useEffect, useState } from "react";
import { supabase } from "../../integrations/supabase/client";

export type MoqRow = { partner_id: string; moq: number | null; ordered: number; pending: number };

export const thisMonth = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).slice(0, 7);

// Monthly MOQ rows for every partner the user can see. month is "YYYY-MM".
export function useMoq(month: string) {
  const [rows, setRows] = useState<MoqRow[] | null>(null);
  useEffect(() => {
    let off = false;
    supabase.rpc("moq_status", { month: `${month}-01` }).then(({ data, error }) => {
      if (off) return;
      if (error) console.error("moq_status failed:", error);
      setRows((data ?? []) as MoqRow[]);
    });
    return () => { off = true; };
  }, [month]);
  return rows;
}

// Progress toward the monthly minimum, with extra orders above it shown separately.
export function MoqBar({ row, month }: { row: MoqRow | undefined; month?: string }) {
  if (!row) return <p className="text-sm text-text-muted dark:text-d-text-muted">No MOQ data.</p>;
  if (row.moq == null) {
    return <p className="text-sm text-text-muted dark:text-d-text-muted">No monthly minimum set. Ordered {row.ordered} kits{month ? ` in ${month}` : " this month"}.</p>;
  }
  const pct = row.moq === 0 ? 100 : Math.min(100, Math.round((row.ordered / row.moq) * 100));
  const extra = Math.max(row.ordered - row.moq, 0);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span><b className="tabular-nums">{row.ordered}</b> of <b className="tabular-nums">{row.moq}</b> kits ordered</span>
        <span className={row.pending === 0 ? "text-emerald-600 font-medium" : "text-amber-600 font-medium"}>
          {row.pending === 0 ? (extra ? `Met, +${extra} extra` : "Met") : `${row.pending} pending`}
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-border/60 dark:bg-d-border overflow-hidden">
        <div className={`h-full rounded-full ${row.pending === 0 ? "bg-emerald-500" : "bg-primary"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
