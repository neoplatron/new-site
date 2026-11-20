import { useState, type ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Boxes, Handshake, LayoutDashboard, LogOut, MoreHorizontal, Network, Package, Receipt, ShieldCheck, UserCircle, X, type LucideIcon,
} from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import ChangePasswordGate from "../admin/ChangePasswordGate";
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
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const base = portalBase(me.partner.type);
  const items = MENU.filter((i) => !i.perm || me.permissions[i.perm]).map((i) => ({ ...i, to: `${base}/${i.path}` }));
  const MAX_TABS = 5;
  const tabs = items.length > MAX_TABS ? items.slice(0, MAX_TABS - 1) : items;
  const overflow = items.length > MAX_TABS ? items.slice(MAX_TABS - 1) : [];

  const logout = async () => {
    await supabase.auth.signOut();
    navigate(base);
  };

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
      isActive ? "bg-primary text-white" : "text-text-muted dark:text-d-text-muted hover:bg-border/30 hover:text-text dark:hover:text-d-text"
    }`;

  return (
    <div className="min-h-screen bg-bg dark:bg-d-bg text-text dark:text-d-text font-body md:pl-60">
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
        <button onClick={logout} className="md:hidden ml-auto mr-3 w-9 h-9 flex items-center justify-center rounded-full bg-border/30 text-text-muted dark:text-d-text-muted" aria-label="Sign out">
          <LogOut className="w-4 h-4" />
        </button>
        <nav className="hidden md:flex w-full flex-col gap-1 px-3 flex-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkCls}><Icon className="w-4 h-4 shrink-0" />{label}</NavLink>
          ))}
        </nav>
        <div className="hidden md:block w-full p-3 border-t border-border dark:border-d-border">
          <div className="px-1 mb-2">
            <div className="text-sm font-medium truncate" title={me.partner.business_name}>{me.partner.business_name}</div>
            <div className="text-xs truncate text-text-muted dark:text-d-text-muted" title={email}>{email}</div>
          </div>
          <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-muted dark:text-d-text-muted hover:text-red-500 hover:bg-border/30 transition-colors">
            <LogOut className="w-4 h-4" />Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0 pb-20 md:pb-0">
        <header className="px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 flex items-center gap-3">
          <h1 className="text-xl md:text-2xl font-bold font-title min-w-0 truncate">{title}</h1>
          {actions && <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
        <main className="px-4 sm:px-6 lg:px-8 py-4 md:py-6">{children}</main>
      </div>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex bg-bg-light/90 dark:bg-d-bg-light/90 backdrop-blur-md border-t border-border dark:border-d-border pb-[env(safe-area-inset-bottom)]">
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `flex-1 flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? "text-primary" : "text-text-muted dark:text-d-text-muted"}`}>
            <Icon className="w-5 h-5" />{label}
          </NavLink>
        ))}
        {overflow.length > 0 && (
          <button onClick={() => setMoreOpen(true)} className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${overflow.some((o) => location.pathname.startsWith(o.to)) ? "text-primary" : "text-text-muted dark:text-d-text-muted"}`}>
            <MoreHorizontal className="w-5 h-5" />More
          </button>
        )}
      </nav>
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setMoreOpen(false)}>
          <div className="absolute bottom-0 inset-x-0 rounded-t-2xl bg-bg-light dark:bg-d-bg-light p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-1" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-1 pb-2">
              <span className="font-bold">More</span>
              <button onClick={() => setMoreOpen(false)} aria-label="Close"><X className="w-5 h-5" /></button>
            </div>
            {overflow.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} onClick={() => setMoreOpen(false)} className={linkCls}><Icon className="w-4 h-4" />{label}</NavLink>
            ))}
          </div>
        </div>
      )}
      <ChangePasswordGate />
    </div>
  );
}
