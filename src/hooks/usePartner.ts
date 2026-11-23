import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import { PARTNER_PERMISSIONS, portalBase, type MyPartner, type PartnerType } from "../components/partners/partnerTypes";

// Only this login may open every partner portal (franchise, distributor, dealer) without being a partner.
// It is shown the first active partner of that type, or an empty sample when there is none.
// Data access still follows the database rules, where master/admin can already read partner data.
const PREVIEW_EMAIL = "akash.ch2003@gmail.com";

async function previewPartner(portal: PartnerType, userId: string, email: string | undefined): Promise<MyPartner | null> {
  if (email?.toLowerCase() !== PREVIEW_EMAIL) return null;
  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", userId).maybeSingle();
  if (role?.role !== "master" && role?.role !== "admin") return null;
  const [{ data: partner }, { data: settings }] = await Promise.all([
    supabase.from("partners").select("*").eq("type", portal).eq("status", "active").order("created_at").limit(1).maybeSingle(),
    supabase.from("partner_type_settings").select("*").eq("type", portal).maybeSingle(),
  ]);
  const label = portal.charAt(0).toUpperCase() + portal.slice(1);
  const base: any = partner ?? {
    id: "00000000-0000-0000-0000-000000000000", type: portal, business_name: `Sample ${label}`, contact_person: "Preview",
    status: "active", parent_id: null, email: PREVIEW_EMAIL,
  };
  const { permission_overrides: _o, notes: _n, created_by: _c, ...safe } = base;
  return {
    partner: safe,
    parent_name: null,
    permissions: Object.fromEntries(PARTNER_PERMISSIONS.map((x) => [x.key, true])),
    default_moq: (settings as any)?.default_moq ?? null,
    low_stock: (settings as any)?.default_low_stock ?? 5,
  };
}

let cached: MyPartner | null = null;
let cachedEmail = "";
supabase.auth.onAuthStateChange((event) => {
  if (event === "SIGNED_OUT") { cached = null; cachedEmail = ""; }
});

// Loads the signed-in partner (profile, effective permissions, MOQ default).
// Not signed in, not a partner, or inactive: signed out and sent to that portal's login page.
// Signed in at the wrong portal (e.g. a dealer opening /distributor): redirected to their own.
export function usePartner(portal: PartnerType) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [data, setData] = useState<MyPartner | null>(cached?.partner.type === portal ? cached : null);
  const [email, setEmail] = useState(cachedEmail);
  const [loading, setLoading] = useState(!(cached?.partner.type === portal));

  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      cached = null;
      navigate(portalBase(portal), { replace: true });
      return;
    }
    const { data: res, error } = await supabase.rpc("my_partner");
    const me = res as unknown as MyPartner | null;
    if (error || !me) {
      const preview = await previewPartner(portal, session.user.id, session.user.email);
      if (preview) {
        cached = preview;
        cachedEmail = session.user.email ?? "";
        setEmail(cachedEmail);
        setData(preview);
        setLoading(false);
        return;
      }
    }
    if (error || !me || me.partner.status !== "active") {
      cached = null;
      await supabase.auth.signOut();
      alert(me && me.partner.status !== "active"
        ? "Your partner account is inactive. Please contact Neoplatron."
        : "This login is not linked to a partner account.");
      navigate(portalBase(portal), { replace: true });
      return;
    }
    if (me.partner.type !== portal) {
      navigate(pathname.replace(/^\/[^/]+/, portalBase(me.partner.type)), { replace: true });
      return;
    }
    cached = me;
    cachedEmail = session.user.email ?? "";
    setEmail(cachedEmail);
    setData(me);
    setLoading(false);
  }, [navigate, portal, pathname]);

  useEffect(() => { load(); }, [load]);

  const can = useCallback((perm: string) => !!data?.permissions[perm], [data]);
  return { me: data, email, loading, can, reload: load };
}
