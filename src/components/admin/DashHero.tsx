import type { ReactNode } from "react";

// Shared premium look for every dashboard: a gradient hero banner plus glass stat tiles.
export const heroTile =
  "rounded-2xl bg-white/[0.12] backdrop-blur-sm border border-white/15 px-3.5 py-3 transition-all duration-200 hover:bg-white/20 hover:-translate-y-0.5 active:scale-[0.98]";

export const panel =
  "rounded-3xl bg-bg-light dark:bg-d-bg-light border border-border/70 dark:border-d-border shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_30px_-14px_rgba(15,23,42,0.18)]";

export const sectionTitle = "text-base md:text-lg font-bold font-title tracking-tight mb-3";

export const today = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

type Props = { eyebrow: string; title: string; subtitle?: ReactNode; children?: ReactNode };

export default function DashHero({ eyebrow, title, subtitle, children }: Props) {
  return (
    <div className="rise relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-secondary/60 text-white p-5 md:p-8 shadow-[0_24px_60px_-24px_rgba(30,58,138,0.6)] ring-1 ring-white/10">
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "22px 22px" }}
      />
      <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-secondary/30 blur-3xl" />
      <div className="absolute -left-12 -bottom-24 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
      <div className="relative">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">{eyebrow}</span>
          <span className="hidden sm:inline-block h-1 w-1 rounded-full bg-white/40" />
          <span className="text-xs text-white/70">{today()}</span>
        </div>
        <h2 className="mt-2 text-2xl md:text-3xl font-bold font-title tracking-tight leading-tight">{title}</h2>
        {subtitle && <div className="mt-1.5 text-sm text-white/80 max-w-xl">{subtitle}</div>}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </div>
  );
}
