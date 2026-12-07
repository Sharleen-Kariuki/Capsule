import { useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Compass, KeyRound, ShieldCheck, UserCheck } from "lucide-react";
import { TRIBES } from "../../services/mockApi";
import type { UserRole } from "../../types/capsule";
import { DEMO_ACCOUNTS, useAuth } from "./AuthContext";
import "./LoginPage.css";

export function LoginPage() {
  const { login, register, loginAsDemoRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialMode =
    searchParams.get("mode") === "signup" ? "signup" : "signin";
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);

  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [community, setCommunity] = useState<string>(TRIBES[0] ?? "Kikuyu");
  const [submitting, setSubmitting] = useState<boolean>(false);

  const redirectTo =
    (location.state as { from?: string } | null)?.from || "/chat";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim() || submitting) return;

    setSubmitting(true);
    try {
      if (mode === "signup") {
        await register({
          name: name.trim() || "Capsule Learner",
          email,
          password,
          community,
        });
      } else {
        await login(email, password);
      }
      navigate(redirectTo, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  function handleDemoSelect(targetRole: Exclude<UserRole, "guest">) {
    loginAsDemoRole(targetRole);
    const destination =
      targetRole === "admin" || targetRole === "contributor"
        ? "/admin"
        : redirectTo;
    navigate(destination, { replace: true });
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        {/* Left: Sign In / Create Account Form */}
        <section className="auth-card">
          <span className="auth-brand">
            <Compass size={18} />
            Capsule Heritage Portal
          </span>

          <h1>
            {mode === "signin" ? "Welcome back" : "Create your Capsule account"}
          </h1>
          <p className="auth-subtitle">
            {mode === "signin"
              ? "Sign in to unlock unlimited cultural Q&A, saved sessions, and community discussions."
              : "Join to preserve oral traditions, save conversations, and collaborate with cultural contributors."}
          </p>

          <div className="auth-mode-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              className={`auth-mode-btn ${mode === "signin" ? "active" : ""}`}
              onClick={() => setMode("signin")}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={`auth-mode-btn ${mode === "signup" ? "active" : ""}`}
              onClick={() => setMode("signup")}
            >
              Sign Up
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "signup" && (
              <>
                <div className="auth-field">
                  <label htmlFor="auth-name">Full Name</label>
                  <input
                    id="auth-name"
                    type="text"
                    className="auth-input"
                    placeholder="e.g. Amani Kariuki"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="auth-community">Primary Heritage Focus</label>
                  <select
                    id="auth-community"
                    className="auth-select"
                    value={community}
                    onChange={(e) => setCommunity(e.target.value)}
                  >
                    {TRIBES.map((tribe) => (
                      <option key={tribe} value={tribe}>
                        {tribe}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                className="auth-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                className="auth-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ marginTop: "0.5rem" }}
              disabled={submitting}
            >
              <KeyRound size={16} />
              {submitting
                ? "Authenticating..."
                : mode === "signin"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>
        </section>

        {/* Right: One-Click Role Switcher */}
        <aside className="demo-roles-card">
          <div className="demo-roles-header">
            <span className="badge badge-accent" style={{ width: "fit-content" }}>
              RBAC Preview
            </span>
            <h2>Instant Role Sign-In</h2>
            <p>
              Test how Capsule adapts navigation, chat limits, discussion
              badges, and admin route access across user roles.
            </p>
          </div>

          <div className="demo-role-list">
            <button
              type="button"
              className="demo-role-btn"
              onClick={() => handleDemoSelect("user")}
            >
              <div className="demo-role-top">
                <span>
                  <UserCheck
                    size={15}
                    style={{ marginRight: "6px", verticalAlign: "middle" }}
                  />
                  {DEMO_ACCOUNTS.user.name}
                </span>
                <span className="badge">Learner (User)</span>
              </div>
              <span className="demo-role-desc">
                Unlimited chat queries, discussion replies, and archive access.
                Blocked from /admin.
              </span>
            </button>

            <button
              type="button"
              className="demo-role-btn"
              onClick={() => handleDemoSelect("contributor")}
            >
              <div className="demo-role-top">
                <span>
                  <ShieldCheck
                    size={15}
                    style={{ marginRight: "6px", verticalAlign: "middle" }}
                  />
                  {DEMO_ACCOUNTS.contributor.name}
                </span>
                <span className="badge badge-accent">Contributor</span>
              </div>
              <span className="demo-role-desc">
                Verified badge in discussions plus access to draft records and
                triage accuracy reports in /admin.
              </span>
            </button>

            <button
              type="button"
              className="demo-role-btn"
              onClick={() => handleDemoSelect("admin")}
            >
              <div className="demo-role-top">
                <span>
                  <ShieldCheck
                    size={15}
                    style={{ marginRight: "6px", verticalAlign: "middle" }}
                  />
                  {DEMO_ACCOUNTS.admin.name}
                </span>
                <span className="badge badge-accent">Administrator</span>
              </div>
              <span className="demo-role-desc">
                Full access to publish/verify/delete archive entries, resolve
                reports, and manage tribes &amp; categories.
              </span>
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}