import { NavLink, Link, useNavigate } from "react-router-dom";
import { Compass, LogIn, LogOut, Shield } from "lucide-react";
import { useAuth } from "../features/auth/AuthContext";
import {useScrollMetrics} from "../../hooks/useMotionPrimitives"
import "./Navbar.css";

export function Navbar() {
  const { user, role, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const { progress } = useScrollMetrics();

  const canAccessAdmin = role === "admin" || role === "contributor";

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <Compass size={22} />
          <span>Capsule</span>
        </Link>

        <nav aria-label="Main navigation">
          <ul className="navbar-links">
            <li>
              <NavLink to="/chat" className="navbar-link">
                Ask Capsule
              </NavLink>
            </li>
            <li>
              <NavLink to="/explore" className="navbar-link">
                Explore Archive
              </NavLink>
            </li>
            <li>
              <NavLink to="/discussions" className="navbar-link">
                Discussions
              </NavLink>
            </li>
            {canAccessAdmin && (
              <li>
                <NavLink to="/admin" className="navbar-link">
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <Shield size={15} /> Admin
                  </span>
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        <div className="navbar-actions">
          {isAuthenticated && user ? (
            <>
              <span className="navbar-user-pill">
                <span>{user.name}</span>
                <span className="navbar-role-tag">{role}</span>
              </span>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLogout}
                title="Sign out"
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <span className="badge badge-accent">Guest Trial</span>
              <Link to="/login" className="btn btn-primary">
                <LogIn size={15} />
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="scroll-progress-track" aria-hidden="true">
        <div className="scroll-progress-fill" style={{ transform: `scaleX(${progress})`}}/>
      </div>
    </header>
  );
}