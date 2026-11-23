import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Boxes, HelpCircle, Handshake, LayoutDashboard, LogOut, Menu, Network, Package, Receipt, ShieldCheck, UserCircle, X, type LucideIcon,
} from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import ChangePasswordGate from "../admin/ChangePasswordGate";
import Walkthrough, { OPEN_WALKTHROUGH, TOUR_MENU, useTourButton, pageSteps, type WalkStep } from "../Walkthrough";
import { PARTNER_GUIDE } from "../walkthroughContent";
import { TYPE_META, portalBase, type MyPartner } from "../partners/partnerTypes";

type Item = { path: string; label: string; icon: LucideIcon; perm?: string };

// Which sections a partner sees; each needs its permission. RLS enforces the same rules.
const MENU: Item[] = [
  { path: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "sales", label: "Sales", icon: Receipt, perm: "sales.view" },
  { path: "stock", label: "Stock", icon: Boxes, perm: "stock.view" },
  { path: "orders", label: "Orders", icon: Package, perm: "orders.view" },
  { path: "warranty", label: "Warranty", icon: ShieldCheck, perm: "warranty.view" },
  { path: "network", label: "My Dealers", icon: Network, perm: "network.view" },
  { path: "profile", label: "Profile", icon: UserCircle },
];

type Props = { me: MyPartner; email: string; title: string; actions?: ReactNode; children: ReactNode };

export default function PartnerLayout({ me, email, title, actions, children }: Props) {
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);
  const base = portalBase(me.partner.type);
  // null = still checking; hide "My Dealers" until we know there is at least one linked dealer.
  const [hasDealers, setHasDealers] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    supabase.from("partners").select("id", { count: "exact", head: true }).eq("parent_id", me.partner.id)
      .then(({ count }) => { if (live) setHasDealers((count ?? 0) > 0); });
    return () => { live = false; };
  }, [me.partner.id]);
  const items = MENU.filter((i) => (!i.perm || me.permissions[i.perm]) && (i.path !== "network" || hasDealers)).map((i) => ({ ...i, to: `${base}/${i.path}` }));
  const showTour = useTourButton(me.partner.type);
  // For each menu item: explain it, open its page automatically, then explain what is on that page.
  const tour: WalkStep[] = items.flatMap((i): WalkStep[] => {
    const g = PARTNER_GUIDE[i.path];
    return [
      { title: g?.title ?? i.label, icon: i.icon, target: `nav-${i.path}`, fallback: "more", summary: g?.summary ?? `Open ${i.label} from the menu.`, points: g?.points, tip: g?.tip },
      ...pageSteps(i.path, true).map((s) => ({ ...s, path: i.to })),
    ];
  });


  useEffect(() => {
    const h = (e: Event) => setMoreOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener(TOUR_MENU, h);
    return () => window.removeEventListener(TOUR_MENU, h);
  }, []);
  const logout = async () => {
    await supabase.auth.signOut();
    navigate(base);
  };

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
      isActive ? "bg-primary text-white shadow-md shadow-primary/25" : "text-text-muted dark:text-d-text-muted hover:bg-border/30 hover:text-text dark:hover:text-d-text"
    }`;

  return (
    <div className="relative min-h-screen bg-bg dark:bg-d-bg text-text dark:text-d-text font-body md:pl-60">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-primary/[0.06] to-transparent" />
      <aside className="sticky top-0 z-40 flex items-center md:items-stretch md:fixed md:inset-y-0 md:left-0 md:w-60 md:flex-col md:overflow-y-auto bg-bg-light/85 dark:bg-d-bg-light/85 backdrop-blur-md md:bg-bg-light md:dark:bg-d-bg-light md:backdrop-blur-none border-b md:border-b-0 md:border-r border-border dark:border-d-border">
        <div className="flex items-center gap-2.5 px-4 py-2.5 md:py-5 min-w-0">
          <div className="w-9 h-9 md:w-8 md:h-8 bg-primary rounded-xl md:rounded-lg md:bg-primary/10 flex items-center justify-center shrink-0">
            <Handshake className="w-5 h-5 text-white md:text-primary" />
          </div>
          <div className="leading-tight min-w-0">
            <div className="font-title text-base md:text-lg font-bold truncate">{TYPE_META[me.partner.type].label} Portal</div>
            <div className="md:hidden text-[11px] text-text-muted dark:text-d-text-muted truncate max-w-[180px]">{me.partner.business_name}</div>
          </div>
        </div>
        <button data-tour="more" onClick={() => setMoreOpen(true)} className="md:hidden ml-auto mr-3 w-10 h-10 flex items-center justify-center rounded-xl bg-border/30 text-text dark:text-d-text" aria-label="Open menu">
          <Menu className="w-5 h-5" />
        </button>
        <nav className="hidden md:flex w-full flex-col gap-1 px-3 flex-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkCls} data-tour={`nav-${to.split("/").pop()}`}><Icon className="w-4 h-4 shrink-0" />{label}</NavLink>
          ))}
        </nav>
        <div className="hidden md:block w-full p-3 border-t border-border dark:border-d-border">
          <div className="px-1 mb-2" data-tour="account">
            <div className="text-sm font-medium truncate" title={me.partner.business_name}>{me.partner.business_name}</div>
            <div className="text-xs truncate text-text-muted dark:text-d-text-muted" title={email}>{email}</div>
          </div>
          {showTour && (
            <button data-tour="tour" onClick={() => window.dispatchEvent(new Event(OPEN_WALKTHROUGH))} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-muted dark:text-d-text-muted hover:text-primary hover:bg-border/30 transition-colors">
              <HelpCircle className="w-4 h-4" />Guided tour
            </button>
          )}
          <button data-tour="signout" onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-muted dark:text-d-text-muted hover:text-red-500 hover:bg-border/30 transition-colors">
            <LogOut className="w-4 h-4" />Sign out
          </button>
        </div>
      </aside>

      <div className="relative min-w-0 pb-6 md:pb-0">
        <header className="px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 flex items-center gap-3">
          <h1 className="text-xl md:text-2xl font-bold font-title min-w-0 truncate">{title}</h1>
          {actions && <div className="ml-auto flex shrink-0 items-center gap-2" data-tour="actions">{actions}</div>}
        </header>
        <main data-tour="page" className="px-4 sm:px-6 lg:px-8 py-4 md:py-6">{children}</main>
      </div>

      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setMoreOpen(false)}>
          <div data-tour-menu className="absolute top-0 inset-x-0 max-h-[85vh] max-h-[85dvh] overflow-y-auto overscroll-contain rounded-b-2xl bg-bg-light dark:bg-d-bg-light px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] space-y-1 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-1 pb-2">
              <span className="font-bold">Menu</span>
              <button onClick={() => setMoreOpen(false)} aria-label="Close"><X className="w-5 h-5" /></button>
            </div>
            {items.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} data-tour={`nav-${to.split("/").pop()}`} onClick={() => setMoreOpen(false)} className={linkCls}><Icon className="w-4 h-4" />{label}</NavLink>
            ))}
            {showTour && (
              <button data-tour="tour" onClick={() => { setMoreOpen(false); window.dispatchEvent(new Event(OPEN_WALKTHROUGH)); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-text-muted dark:text-d-text-muted hover:text-primary">
                <HelpCircle className="w-4 h-4" />Guided tour
              </button>
            )}
            <button data-tour="signout" onClick={logout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-text-muted dark:text-d-text-muted hover:text-red-500">
              <LogOut className="w-4 h-4" />Sign out
            </button>
          </div>
        </div>
      )}
      <Walkthrough portal={me.partner.type} steps={tour} />
      <ChangePasswordGate />
    </div>
  );
}
