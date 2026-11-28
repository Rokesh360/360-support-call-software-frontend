import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { Button } from "reactstrap";
import Sidebar from "@/components/layout/Sidebar";
import { useAuth } from "@/context/AuthContext";
import Loader from "@/components/ui/Loader";

export default function AdminShell({ children }) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { authError, refreshUser, status, user } = useAuth();
  const isLoginPage = pathname === "/admin/login";
  const isAuthenticated = status === "authenticated" && Boolean(user);

  useEffect(() => {
    if (isLoginPage) return;
    if (status === "idle") {
      refreshUser();
    } else if (status === "unauthenticated") {
      const params = new URLSearchParams({ next: `${pathname}${search}` });
      navigate(`/admin/login?${params}`, { replace: true });
    }
  }, [isLoginPage, navigate, pathname, refreshUser, search, status]);

  if (isLoginPage) return children;

  return (
    <>
      <div
        aria-hidden={!isAuthenticated}
        className="admin-shell"
        inert={!isAuthenticated}
      >
        <Sidebar user={user} />
        <div className="admin-main">
          <header className="admin-topbar">
            <div className="topbar-context"><span className="topbar-dot" />ADMIN WORKSPACE</div>
            <div className="topbar-user">
              <span className="user-avatar">
                {String(user?.name ?? user?.email ?? "A").charAt(0).toUpperCase()}
              </span>
              <span>{user?.name ?? user?.email ?? "Administrator"}</span>
            </div>
          </header>
          {children}
        </div>
      </div>

      {!isAuthenticated ? (
        <main className="auth-state auth-state-overlay">
          {status === "error" ? (
            <div className="auth-state-card">
              <h1>Could not verify your session</h1>
              <p role="alert">{authError}</p>
              <Button className="button button-primary" onClick={refreshUser} type="button">
                Try again
              </Button>
            </div>
          ) : (
            <Loader
              label={
                status === "unauthenticated"
                  ? "Redirecting to sign in…"
                  : "Loading…"
              }
              size="small"
            />
          )}
        </main>
      ) : null}
    </>
  );
}