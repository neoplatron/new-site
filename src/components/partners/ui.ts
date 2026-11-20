export const input =
  "w-full h-10 px-3 rounded-lg border border-border dark:border-d-border bg-bg dark:bg-d-bg text-text dark:text-d-text text-sm shadow-sm transition focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
export const label = "block text-xs font-medium text-text-muted dark:text-d-text-muted mb-1";
export const primaryBtn =
  "inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 active:scale-95 transition disabled:opacity-50";
export const ghostBtn =
  "inline-flex items-center justify-center gap-1.5 h-10 min-w-10 px-3 rounded-lg border border-border dark:border-d-border bg-bg-light dark:bg-d-bg-light text-sm font-medium shadow-sm hover:border-primary/50 hover:text-primary active:scale-95 transition disabled:opacity-50";
export const card =
  "rounded-2xl bg-bg-light dark:bg-d-bg-light border border-border dark:border-d-border shadow-sm";
export const badge = "inline-block px-2 py-0.5 text-xs rounded-full border font-medium";

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : (e as { message?: string })?.message ?? "unknown error");
