// Redirects unauthenticated guests to /login (preserving the destination path) and blocks authenticated users whose roles lack permission
import { Link, Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { ShieldAlert } from "lucide-react";
import type { UserRole } from "../../types/capsule";
import { useAuth } from "./AuthContext";

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const { isAuthenticated, role, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!allowedRoles.includes(role)) {
    return (
      <main className="page-shell">
        <div className="container" style={{ maxWidth: "560px" }}>
          <div
            className="card"
            style={{
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "999px",
                backgroundColor: "var(--color-danger-soft)",
                color: "var(--color-danger)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShieldAlert size={24} />
            </div>
            <h2>Restricted Area</h2>
            <p style={{ color: "var(--color-text-muted)" }}>
              Signed in as <strong>{user?.name}</strong> ({role}). This section
              requires{" "}
              <strong>{allowedRoles.join(" or ")}</strong> privileges.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link to="/chat" className="btn btn-outline">
                Return to Chat
              </Link>
              <Link
                to="/login"
                state={{ from: location.pathname }}
                className="btn btn-primary"
              >
                Switch Account Role
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}