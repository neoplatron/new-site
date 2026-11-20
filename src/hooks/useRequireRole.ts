import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminRole, type StaffRole } from "./useAdminRole";

// Admin-area pages that only some roles may open. Others are sent to /admin/leads
// (the router then rewrites the prefix for telecallers). RLS is the real protection.
export function useRequireRole(allowed: StaffRole[]) {
  const navigate = useNavigate();
  const info = useAdminRole();
  const ok = !!info.role && allowed.includes(info.role);
  useEffect(() => {
    if (!info.loading && !ok) navigate("/admin/leads", { replace: true });
  }, [info.loading, ok, navigate]);
  return { ...info, ready: !info.loading && ok };
}
