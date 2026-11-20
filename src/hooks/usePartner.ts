import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import { portalBase, type MyPartner, type PartnerType } from "../components/partners/partnerTypes";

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
  const [data, setData] = useState<MyPartner | null>(cached);
  const [email, setEmail] = useState(cachedEmail);
  const [loading, setLoading] = useState(!cached);

  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      cached = null;
      navigate(portalBase(portal), { replace: true });
      return;
    }
    const { data: res, error } = await supabase.rpc("my_partner");
    const me = res as unknown as MyPartner | null;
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
