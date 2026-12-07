// Stores the active user session in localStorage and exposes login,register,loginAsDemoRole and logout
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { UserProfile, UserRole } from "../../types/capsule";

interface AuthContextValue {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    community?: string;
  }) => Promise<void>;
  loginAsDemoRole: (role: Exclude<UserRole, "guest">) => void;
  logout: () => void;
}

const STORAGE_KEY = "capsule_auth_user";

export const DEMO_ACCOUNTS: Record<Exclude<UserRole, "guest">, UserProfile> = {
  user: {
    id: "usr-learner-01",
    name: "Amani K.",
    email: "amani@students.ku.ac.ke",
    role: "user",
    community: "Kikuyu",
  },
  contributor: {
    id: "usr-contrib-01",
    name: "Wanjiku M.",
    email: "wanjiku.elder@capsule.ke",
    role: "contributor",
    community: "Kikuyu",
  },
  admin: {
    id: "usr-admin-01",
    name: "Sharleen Kariuki",
    email: "admin@capsule.ke",
    role: "admin",
    community: "Kikuyu",
  },
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(readStoredUser);

  function persistUser(next: UserProfile | null) {
    setUser(next);
    if (next) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  async function login(email: string, _password: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const normalized = email.trim().toLowerCase();

    const matchedDemo = Object.values(DEMO_ACCOUNTS).find(
      (acc) => acc.email.toLowerCase() === normalized
    );

    if (matchedDemo) {
      persistUser(matchedDemo);
      return;
    }

    const inferredRole: UserRole = normalized.includes("admin")
      ? "admin"
      : normalized.includes("elder") || normalized.includes("contrib")
        ? "contributor"
        : "user";

    const displayName = normalized
      .split("@")[0]
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    persistUser({
      id: `usr-${Date.now()}`,
      name: displayName || "Capsule Learner",
      email: normalized,
      role: inferredRole,
    });
  }

  async function register(payload: {
    name: string;
    email: string;
    password: string;
    community?: string;
  }): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 250));
    persistUser({
      id: `usr-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      role: "user",
      community: payload.community,
    });
  }

  function loginAsDemoRole(targetRole: Exclude<UserRole, "guest">) {
    persistUser(DEMO_ACCOUNTS[targetRole]);
  }

  function logout() {
    persistUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? "guest",
        isAuthenticated: user !== null,
        login,
        register,
        loginAsDemoRole,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}