import { Navigate, Outlet, useLocation } from "react-router";
import { hasSession } from "@/lib/session";

// Replaces the old Next.js proxy.js: sends visitors without a stored session
// token to the matching login page, remembering where they were headed.
export default function RequireSession({ scope }) {
  const { pathname, search } = useLocation();

  if (hasSession(scope)) return <Outlet />;

  const params = new URLSearchParams({ next: `${pathname}${search}` });
  return <Navigate replace to={`/${scope}/login?${params}`} />;
}
