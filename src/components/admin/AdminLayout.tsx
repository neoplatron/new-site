import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { HelpCircle, ClipboardList, Handshake, MapPinned, Megaphone, LayoutDashboard, LogOut, Menu, Network, Package, PhoneCall, Receipt, Settings2, Shield, ShieldCheck, Users, X, type LucideIcon } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import type { StaffRole } from "../../hooks/useAdminRole";
import ChangePasswordGate from "./ChangePasswordGate";
import Walkthrough, { OPEN_WALKTHROUGH, TOUR_MENU, useTourButton, pageSteps, type WalkStep } from "../Walkthrough";
import { STAFF_GUIDE } from "../walkthroughContent";

type MenuItem = { to: string; label: string; short: string; icon: LucideIcon; roles: StaffRole[] };

// Single source of truth for who sees which admin section.
export const ADMIN_MENU: MenuItem[] = [
  { to: "/admin/dashboard", label: "Dashboard", short: "Home", icon: LayoutDashboard, roles: ["master", "admin", "telecaller"] },
  { to: "/admin/leads", label: "Leads", short: "Leads", icon: PhoneCall, roles: ["master", "admin", "telecaller"] },
  { to: "/admin/timesheet", label: "Timesheet", short: "Timesheet", icon: ClipboardList, roles: ["master", "admin", "telecaller", "field_executive"] },
  { to: "/admin/field-work", label: "Field Work", short: "Field", icon: MapPinned, roles: ["field_executive"] },
  { to: "/admin/field", label: "Field Sales", short: "Field", icon: MapPinned, roles: ["master", "admin"] },
  { to: "/admin/prospects", label: "Prospects", short: "Prospects", icon: Megaphone, roles: ["master", "admin"] },
  { to: "/admin/network", label: "Partner Network", short: "Network", icon: Network, roles: ["master", "admin"] },
  { to: "/admin/partners", label: "Dealers & Partners", short: "Partners", icon: Handshake, roles: ["master", "admin"] },
  { to: "/admin/sales", label: "Sales", short: "Sales", icon: Receipt, roles: ["master", "admin"] },
  { to: "/admin/orders", label: "Purchase Orders", short: "Orders", icon: Package, roles: ["master", "admin"] },
  { to: "/admin/partner-settings", label: "Partner Settings", short: "Settings", icon: Settings2, roles: ["master", "admin"] },
  { to: "/admin/warranty", label: "Warranty", short: "Warranty", icon: ShieldCheck, roles: ["master", "admin"] },
  { to: "/admin/team", label: "Team & Roles", short: "Team", icon: Users, roles: ["master"] },
];

// Telecallers live under /team, everyone else under /admin.
export const portalPath = (role: StaffRole | null, adminPath: string) =>
  role === "telecaller" || role === "field_executive" ? adminPath.replace(/^\/admin/, "/team") : adminPath;

type Props = {
  role: StaffRole | null;
  email: string;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
};

export default function AdminLayout({ role, email, title, actions, children }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const isTeam = role === "telecaller" || role === "field_executive";
  const [moreOpen, setMoreOpen] = useState(false);
  const items = ADMIN_MENU.filter((i) => role && i.roles.includes(role)).map((i) => ({ ...i, to: portalPath(role, i.to) }));

  const showTour = useTourButton(isTeam ? "team" : "admin");
  // For each menu item: explain it, open its page automatically, then explain what is on that page.
  const tour: WalkStep[] = items.flatMap((i): WalkStep[] => {
    const key = i.to.split("/").pop() ?? "";
    const g = STAFF_GUIDE[key];
    return [
      { title: g?.title ?? i.label, icon: i.icon, target: `nav-${key}`, fallback: "more", summary: g?.summary ?? `Open ${i.label} from the menu.`, points: g?.points, tip: g?.tip },
      ...pageSteps(key).map((s) => ({ ...s, path: i.to })),
    ];
  });

  // Keep the URL prefix in line with the role (e.g. a telecaller opening an /admin/... link).
  useEffect(() => {
    if (!role) return;
    const want = isTeam
      ? location.pathname.replace(/^\/admin(?=\/)/, "/team")
      : location.pathname.replace(/^\/team(?=\/)/, "/admin");
    if (want !== location.pathname) navigate(want + location.search, { replace: true });
  }, [role, isTeam, location.pathname, location.search, navigate]);

  // On phones every section lives behind the menu button in the top bar.
  useEffect(() => {
    const h = (e: Event) => setMoreOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener(TOUR_MENU, h);
    return () => window.removeEventListener(TOUR_MENU, h);
  }, []);
  useEffect(() => setMoreOpen(false), [location.pathname]);

  const logout = async () => {
    await supabase.auth.signOut();
    navigate(isTeam ? "/team" : "/admin");
  };

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
      isActive
        ? "bg-primary text-white shadow-md shadow-primary/25"
        : "text-text-muted dark:text-d-text-muted hover:bg-border/30 hover:text-text dark:hover:text-d-text"
    }`;

  return (
    <div className="relative min-h-screen bg-bg dark:bg-d-bg text-text dark:text-d-text font-body md:pl-60">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-primary/[0.06] to-transparent" />
      {/* Fixed on desktop so it stays put while the page scrolls; sticky top bar on mobile. */}
      <aside className="sticky top-0 z-40 flex items-center md:items-stretch md:fixed md:inset-y-0 md:left-0 md:w-60 md:flex-col md:overflow-y-auto bg-bg-light/85 dark:bg-d-bg-light/85 backdrop-blur-md md:bg-bg-light md:dark:bg-d-bg-light md:backdrop-blur-none border-b md:border-b-0 md:border-r border-border dark:border-d-border">
        <div className="flex items-center gap-2.5 px-4 py-2.5 md:py-5">
          <div className="w-9 h-9 md:w-8 md:h-8 bg-primary rounded-xl md:rounded-lg md:bg-primary/10 flex items-center justify-center shadow-sm md:shadow-none">
            <Shield className="w-5 h-5 text-white md:text-primary" />
          </div>
          <div className="leading-tight">
            <div className="font-title text-base md:text-lg font-bold">{role === "telecaller" || role === "field_executive" ? "Team Portal" : "Admin Portal"}</div>
            <div className="md:hidden text-[11px] text-text-muted dark:text-d-text-muted truncate max-w-[180px]">{email}</div>
          </div>
        </div>
        <button
          data-tour="more"
          onClick={() => setMoreOpen(true)}
          className="md:hidden ml-auto mr-3 w-10 h-10 flex items-center justify-center rounded-xl bg-border/30 text-text dark:text-d-text"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav className="hidden md:flex w-full flex-col gap-1 px-3 flex-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkCls} data-tour={`nav-${to.split("/").pop()}`}>
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:block w-full p-3 border-t border-border dark:border-d-border">
          <div className="px-1 mb-2" data-tour="account">
            <div className="text-xs truncate" title={email}>{email}</div>
            {role && (
              <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-full bg-primary/10 text-primary">
                {role}
              </span>
            )}
          </div>
          {showTour && (
            <button
              data-tour="tour"
              onClick={() => window.dispatchEvent(new Event(OPEN_WALKTHROUGH))}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-muted dark:text-d-text-muted hover:text-primary hover:bg-border/30 transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              Guided tour
            </button>
          )}
          <button
            data-tour="signout"
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-muted dark:text-d-text-muted hover:text-red-500 hover:bg-border/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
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
          <div
            data-tour-menu
            className="absolute top-0 inset-x-0 max-h-[85vh] max-h-[85dvh] overflow-y-auto overscroll-contain rounded-b-2xl bg-bg-light dark:bg-d-bg-light px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] space-y-1 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-1 pb-2">
              <span className="font-bold">Menu</span>
              <button onClick={() => setMoreOpen(false)} aria-label="Close"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-4 gap-2 pb-2">
              {items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  data-tour={`nav-${to.split("/").pop()}`}
                  className={({ isActive }) =>
                    `flex flex-col items-center gap-2 rounded-2xl border p-3 text-center text-xs break-words min-w-0 font-medium transition-colors ${
                      isActive ? "border-primary bg-primary/10 text-primary" : "border-border dark:border-d-border hover:bg-border/30"
                    }`
                  }
                >
                  <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><Icon className="w-5 h-5" /></span>
                  <span className="leading-tight">{label}</span>
                </NavLink>
              ))}
            </div>
            {showTour && (
              <button data-tour="tour" onClick={() => { setMoreOpen(false); window.dispatchEvent(new Event(OPEN_WALKTHROUGH)); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-text-muted dark:text-d-text-muted hover:text-primary">
                <HelpCircle className="w-4 h-4" /> Guided tour
              </button>
            )}
            <button data-tour="signout" onClick={logout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-text-muted dark:text-d-text-muted hover:text-red-500">
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
        </div>
      )}
      <Walkthrough portal={isTeam ? "team" : "admin"} steps={tour} />
      <ChangePasswordGate />
    </div>
  );
}
