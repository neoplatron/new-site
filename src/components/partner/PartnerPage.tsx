import { useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import BrandLoader from "../admin/BrandLoader";
import SEO from "../SEO";
import { usePartner } from "../../hooks/usePartner";
import { portalBase, type MyPartner, type PartnerType } from "../partners/partnerTypes";
import PartnerLayout from "./PartnerLayout";

export type PartnerCtx = { me: MyPartner; email: string; can: (perm: string) => boolean; reload: () => void };

type Props = {
  portal: PartnerType;
  title: string;
  // Page is only for partners holding this permission (RLS enforces it as well).
  perm?: string;
  actions?: (ctx: PartnerCtx) => ReactNode;
  children: (ctx: PartnerCtx) => ReactNode;
};

// Shared shell for every partner page: sign-in check, permission check, layout.
export default function PartnerPage({ portal, title, perm, actions, children }: Props) {
  const navigate = useNavigate();
  const { me, email, loading, can, reload } = usePartner(portal);
  const denied = !!me && !!perm && !can(perm);

  useEffect(() => {
    if (denied) navigate(`${portalBase(portal)}/dashboard`, { replace: true });
  }, [denied, navigate, portal]);

  if (loading || !me || denied) return <BrandLoader fullScreen />;
  const ctx: PartnerCtx = { me, email, can, reload };
  return (
    <PartnerLayout me={me} email={email} title={title} actions={actions?.(ctx)}>
      <SEO title={`${title} - Neoplatron Partner`} noindex />
      {children(ctx)}
    </PartnerLayout>
  );
}
