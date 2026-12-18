import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeft, ArrowRight, Check, HelpCircle, Languages, LogOut, MoreHorizontal, MousePointerClick, Sparkles, UserCircle, X, type LucideIcon,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import { PARTNER_PAGES, STAFF_PAGES } from "./pageTours";
import { CONTROL_TEXT, LANGS, PAGE_STEPS, UI, pick, type Guide, type Lang, type TL } from "./walkthroughContent";

// One stop of the tour. `target` is the data-tour attribute of the element to highlight; when it
// is not on screen (e.g. a section tucked under "More" on a phone) `fallback` is highlighted instead.
// Steps without a target are shown in the middle of the screen.
export type WalkStep = {
  title: string | TL; summary: string | TL; points?: (string | TL)[]; tip?: string | TL; icon?: LucideIcon; target?: string; fallback?: string; page?: boolean; path?: string;
};

// Steps for the controls on one page (e.g. every filter and button on Leads).
export const pageSteps = (key: string, partner = false): WalkStep[] => (partner ? PARTNER_PAGES[key] ?? [] : PAGE_STEPS[key] ?? STAFF_PAGES[key] ?? []).map((s): WalkStep => ({ ...s, title: s.title ?? "", icon: MousePointerClick, page: true }));

const LANG_KEY = "tour-lang";
const readLang = (): Lang => {
  try { const v = localStorage.getItem(LANG_KEY); if (v === "en" || v === "te" || v === "hi") return v; } catch { /* ignore */ }
  return "en";
};

const RUN_KEY = "walkthrough:run";
const AUTO_OPEN_UNTIL = 1;   // opens by itself on the first login only
export const OPEN_WALKTHROUGH = "open-walkthrough";
// The tour asks the layout to open/close its phone menu (detail: boolean) so items inside it can be shown.
export const TOUR_MENU = "walkthrough-menu";
const setMenu = (open: boolean) => window.dispatchEvent(new CustomEvent(TOUR_MENU, { detail: open }));

type Saved = { count: number; hidden: boolean };
const read = (key: string): Saved => {
  try { return { count: 0, hidden: false, ...JSON.parse(localStorage.getItem(key) ?? "{}") }; } catch { return { count: 0, hidden: false }; }
};
const write = (key: string, v: Saved) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage blocked */ } };

// Login counting, shared by the tour and the layouts' "Guided tour" button. A login is counted
// once per browser session (refreshes and page changes do not count); signing out starts a new one.
type Login = { key: string; count: number; hidden: boolean; fresh: boolean };
const logins = new Map<string, Promise<Login | null>>();
supabase.auth.onAuthStateChange((event) => {
  if (event !== "SIGNED_OUT") return;
  logins.clear();
  try {
    Object.keys(sessionStorage).filter((k) => k.startsWith("walkthrough:")).forEach((k) => sessionStorage.removeItem(k));
  } catch { /* ignore */ }
});
function countLogin(portal: string): Promise<Login | null> {
  if (!logins.has(portal)) {
    logins.set(portal, supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user;
      if (!user || user.user_metadata?.must_change_password === true) return null; // password screen comes first
      const key = `walkthrough:${portal}:${user.id}`;
      const saved = read(key);
      let counted = false;
      try { counted = sessionStorage.getItem(key) === "1"; } catch { /* ignore */ }
      if (counted) return { key, count: Math.max(saved.count, 1), hidden: saved.hidden, fresh: false };
      try { sessionStorage.setItem(key, "1"); } catch { /* ignore */ }
      const count = saved.count + 1;
      write(key, { ...saved, count });
      return { key, count, hidden: saved.hidden, fresh: true };
    }));
  }
  return logins.get(portal)!;
}

// The "Guided tour" button stays in the menu for good.
export function useTourButton(portal: string) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let off = false;
    countLogin(portal).then((l) => !off && setShow(!!l && true));
    return () => { off = true; };
  }, [portal]);
  return show;
}

const visible = (key?: string) =>
  key
    ? Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${key}"]`)).find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      })
    : undefined;

// Controls every portal shares; each is only toured when it is actually on screen.
const ctl = (k: keyof typeof CONTROL_TEXT, icon: LucideIcon, target: string, fallback?: string): WalkStep => {
  const g: Guide = CONTROL_TEXT[k];
  return { title: g.title!, summary: g.summary, points: g.points, tip: g.tip, icon, target, fallback };
};
const CONTROLS: WalkStep[] = [
  ctl("actions", MousePointerClick, "actions"),
  ctl("more", MoreHorizontal, "more"),
  ctl("account", UserCircle, "account"),
  ctl("tour", HelpCircle, "tour", "more"),
  ctl("signout", LogOut, "signout", "more"),
];

// Spotlight tour. Each step dims the page, highlights one real menu item or button and explains it
// alongside. It opens by itself on the first 5 logins on this browser; "Don't show this again" is
// offered on logins 2 and 3 only; the "Guided tour" button reopens it during the first 10 logins.
export default function Walkthrough({ portal, steps }: { portal: string; steps: WalkStep[] }) {
  const navigate = useNavigate();
  const location = useLocation();
  const dir = useRef(1);
  const attempts = useRef(0);
  const lastStep = useRef<WalkStep | null>(null);
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [bye, setBye] = useState(false);
  const [tour, setTour] = useState<WalkStep[]>([]);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [viaFallback, setViaFallback] = useState(false);
  const [pos, setPos] = useState<CSSProperties>({ opacity: 0 });
  const tipRef = useRef<HTMLDivElement>(null);
  const menuOpen = useRef(false);
  const [tick, setTick] = useState(0);
  const [lang, setLangState] = useState<Lang>(readLang);
  const setLang = (l: Lang) => { setLangState(l); try { localStorage.setItem(LANG_KEY, l); } catch { /* ignore */ } };
  const T = (v: string | TL | undefined) => pick(v, lang);

  // The tour walks through every menu item and then its page, moving between pages by itself, so the
  // layout hands over the whole sequence. Progress is kept in sessionStorage because each page mounts
  // its own copy of this component.
  const build = useCallback((): WalkStep[] => [
    {
      title: { en: CONTROL_TEXT.welcome.title!.en.replace("{p}", portal), te: CONTROL_TEXT.welcome.title!.te.replace("{p}", portal), hi: CONTROL_TEXT.welcome.title!.hi.replace("{p}", portal) },
      icon: Sparkles, summary: CONTROL_TEXT.welcome.summary, points: CONTROL_TEXT.welcome.points,
    },
    ...steps,
    ...CONTROLS,
    { title: CONTROL_TEXT.done.title!, icon: Check, summary: CONTROL_TEXT.done.summary },
  ], [portal, steps]);
  const buildRef = useRef(build);
  buildRef.current = build;

  const start = useCallback(() => {
    setTour(build());
    setI(0);
    setBye(false);
    setOpen(true);
  }, [build]);

  // A page opened by the tour picks up where the previous page left off.
  useEffect(() => {
    let run: { portal: string; i: number } | null = null;
    try { run = JSON.parse(sessionStorage.getItem(RUN_KEY) ?? "null"); } catch { /* ignore */ }
    if (run && run.portal === portal) { setTour(buildRef.current()); setI(run.i); setOpen(true); }
  }, [portal]);

  // Skip: say where the guided tour can be found again, pointing at the menu bar and its button.
  const skip = useCallback(() => {
    try { sessionStorage.removeItem(RUN_KEY); } catch { /* ignore */ }
    dir.current = 1;
    setTour([{ title: UI.byeTitle, icon: HelpCircle, target: "tour", fallback: "more", summary: UI.byeSummary, points: [UI.byePoint1, UI.byePoint2] }]);
    setI(0);
    setBye(true);
  }, []);

  // Count this login; on the first one only, point out where the guided tour is (it does not open the tour itself).
  useEffect(() => {
    let off = false;
    countLogin(portal).then((l) => {
      if (off || !l) return;
      // Give the page a moment to lay out its menu before measuring it.
      if (l.fresh && !l.hidden && l.count <= AUTO_OPEN_UNTIL) setTimeout(() => !off && skip(), 400);
    });
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portal]);

  useEffect(() => {
    window.addEventListener(OPEN_WALKTHROUGH, start);
    return () => window.removeEventListener(OPEN_WALKTHROUGH, start);
  }, [start]);

  const step = tour[i];
  const samePath = (a: string, b: string) => a.replace(/\/$/, "") === b.replace(/\/$/, "");
  const onWrongPage = !!step?.path && !samePath(location.pathname, step.path);

  useEffect(() => {
    if (!open || bye) return;
    try { sessionStorage.setItem(RUN_KEY, JSON.stringify({ portal, i })); } catch { /* ignore */ }
  }, [open, i, portal, bye]);

  // Open the page this step belongs to.
  useEffect(() => {
    if (open && step?.path && onWrongPage) navigate(step.path);
  }, [open, step, onWrongPage, navigate]);

  // Find and follow the highlighted element.
  useLayoutEffect(() => {
    if (!open || !step) return;
    if (onWrongPage) { setRect(null); return; }
    if (lastStep.current !== step) { lastStep.current = step; attempts.current = 0; }
    let el = visible(step.target);
    // On a phone, items that live in the menu: open it so the real item can be highlighted.
    const needsMenu = el ? !!el.closest("[data-tour-menu]") : /^(nav-|tour$|signout$)/.test(step.target ?? "") && !!visible("more");
    if (needsMenu && !menuOpen.current) {
      menuOpen.current = true; setMenu(true);
      const t = setTimeout(() => setTick((n) => n + 1), 80);
      setRect(null);
      return () => clearTimeout(t);
    }
    if (!needsMenu && menuOpen.current) { menuOpen.current = false; setMenu(false); }
    if (!el && step.fallback) el = visible(step.fallback);
    setViaFallback(menuOpen.current && !!el);
    if (!el) {
      setRect(null);
      if (!step.target) return;
      // Page content may still be loading; wait a little, then skip a control this role does not have.
      if (step.page && attempts.current < 20) {
        attempts.current += 1;
        const t = setTimeout(() => setTick((n) => n + 1), 150);
        return () => clearTimeout(t);
      }
      setI((n) => Math.min(Math.max(0, n + dir.current), tour.length - 1));
      return;
    }
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
    const update = () => setRect(el!.getBoundingClientRect());
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, step, tick, onWrongPage]);

  // Place the explanation card next to the highlight, kept inside the screen.
  useLayoutEffect(() => {
    if (!open || !tipRef.current) return;
    const vw = window.innerWidth, vh = window.innerHeight, gap = 16, edge = 12;
    const w = Math.min(380, vw - edge * 2);
    const h = tipRef.current.offsetHeight;
    const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));
    if (!rect) { setPos({ width: w, left: (vw - w) / 2, top: clamp((vh - h) / 2, edge, vh - h - edge) }); return; }
    if (rect.left < vw * 0.35 && rect.right + gap + w <= vw - edge) {
      setPos({ width: w, left: rect.right + gap, top: clamp(rect.top + rect.height / 2 - h / 2, edge, vh - h - edge) });
    } else if (rect.bottom + gap + h <= vh - edge) {
      setPos({ width: w, top: rect.bottom + gap, left: clamp(rect.left + rect.width / 2 - w / 2, edge, vw - w - edge) });
    } else {
      setPos({ width: w, top: Math.max(edge, rect.top - gap - h), left: clamp(rect.left + rect.width / 2 - w / 2, edge, vw - w - edge) });
    }
  }, [open, rect, i, tour]);

  const close = useCallback(() => {
    if (menuOpen.current) { menuOpen.current = false; setMenu(false); }
    try { sessionStorage.removeItem(RUN_KEY); } catch { /* ignore */ }
    setOpen(false);
  }, []);

  const last = i === tour.length - 1;
  const next = useCallback(() => { dir.current = 1; if (last) close(); else setI((n) => n + 1); }, [last, close]);
  const back = useCallback(() => { dir.current = -1; setI((n) => Math.max(0, n - 1)); }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") (bye ? close() : skip());
      else if (bye) return;
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, bye, close, skip, next, back]);

  if (!open || !step) return null;
  const langBar = (
    <div className="mt-3 flex items-center gap-1.5" role="group" aria-label={T(UI.language)}>
      <Languages className="w-4 h-4 text-text-muted dark:text-d-text-muted shrink-0" />
      {LANGS.map((l) => (
        <button
          key={l.code}
          onClick={() => setLang(l.code)}
          aria-pressed={lang === l.code}
          className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${lang === l.code ? "bg-primary text-white border-primary" : "border-border dark:border-d-border text-text-muted dark:text-d-text-muted hover:border-primary/50"}`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
  const Icon = step.icon ?? Sparkles;
  const pad = 6;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Guided tour">
      {/* Blocks clicks on the page while the tour is open */}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />

      {rect ? (
        <div
          className="absolute rounded-xl ring-2 ring-primary pointer-events-none transition-all duration-300 ease-out"
          style={{
            top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2,
            boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.62), 0 0 0 6px rgba(59, 130, 246, 0.25), 0 0 24px 4px rgba(59, 130, 246, 0.45)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] transition-opacity" />
      )}

      <div
        ref={tipRef}
        style={pos}
        className="absolute flex flex-col max-h-[calc(100dvh-24px)] rounded-2xl bg-bg-light dark:bg-d-bg-light text-text dark:text-d-text shadow-2xl border border-border dark:border-d-border overflow-hidden transition-[top,left] duration-300 ease-out"
      >
        <div className="h-1 bg-border/60 dark:bg-d-border/60">
          <div className="h-full bg-primary transition-all duration-300" style={{ width: `${((i + 1) / tour.length) * 100}%` }} />
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto overscroll-contain">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted dark:text-d-text-muted">
                {bye ? "" : `${i + 1} ${T(UI.of)} ${tour.length}`}
              </div>
              <h2 className="text-base sm:text-lg font-bold leading-snug">{T(step.title)}</h2>
            </div>
          </div>

          {langBar}

          {viaFallback && (
            <p className="mt-3 text-xs font-medium rounded-lg bg-primary/10 text-primary px-2.5 py-1.5">
              {T(UI.inMenu).replace("{t}", T(step.title))}
            </p>
          )}
          <p className="mt-3 text-sm leading-relaxed">{T(step.summary)}</p>
          {step.points && step.points.length > 0 && (
            <ul className="mt-2.5 space-y-1.5 text-sm text-text-muted dark:text-d-text-muted">
              {step.points.map((p) => (
                <li key={T(p)} className="flex gap-2"><Check className="w-4 h-4 mt-0.5 text-primary shrink-0" /><span>{T(p)}</span></li>
              ))}
            </ul>
          )}

          {step.tip && (
            <p className="mt-3 text-sm rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 px-3 py-2">
              <span className="font-semibold">{T(UI.tip)}</span>{T(step.tip)}
            </p>
          )}

          {bye ? (
            <div className="mt-4 flex">
              <button onClick={close} className="ml-auto inline-flex items-center gap-1 px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold shadow-md shadow-primary/30 hover:opacity-90">
                <Check className="w-4 h-4" /> {T(UI.okay)}
              </button>
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2">
              <button onClick={skip} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium text-text-muted dark:text-d-text-muted hover:bg-border/30">
                <X className="w-4 h-4" /> {T(UI.skip)}
              </button>
              {i > 0 && (
                <button onClick={back} className="ml-auto inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-border dark:border-d-border text-sm font-medium hover:bg-border/30">
                  <ArrowLeft className="w-4 h-4" /> {T(UI.back)}
                </button>
              )}
              <button
                onClick={next}
                className={`${i > 0 ? "" : "ml-auto"} inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold shadow-md shadow-primary/30 hover:opacity-90`}
              >
                {last ? T(UI.finish) : T(UI.next)} {!last && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
