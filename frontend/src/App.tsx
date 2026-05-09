import { useEffect, useMemo, useState } from "react";
import { LoginScreen } from "./features/auth/LoginScreen";
import { LeadDashboard } from "./features/leads/LeadDashboard";
import { apiRequest } from "./api/client";
import type { AuthUser } from "./types";

function getStoredToken() {
  return localStorage.getItem("leadflow_token");
}

function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem("leadflow_user");
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export default function App() {
  const [token, setToken] = useState<string | null>(getStoredToken());
  const [user, setUser] = useState<AuthUser | null>(getStoredUser());
  const [checkingToken, setCheckingToken] = useState(true);

  useEffect(() => {
    if (!token) {
      setCheckingToken(false);
      return;
    }

    apiRequest("/leads", { token })
      .then(() => setCheckingToken(false))
      .catch(() => {
        localStorage.removeItem("leadflow_token");
        localStorage.removeItem("leadflow_user");
        setToken(null);
        setUser(null);
        setCheckingToken(false);
      });
  }, [token]);

  const authValue = useMemo(
    () => ({
      token,
      user,
      onLogin: (nextToken: string, nextUser: AuthUser) => {
        localStorage.setItem("leadflow_token", nextToken);
        localStorage.setItem("leadflow_user", JSON.stringify(nextUser));
        setToken(nextToken);
        setUser(nextUser);
      },
      onLogout: () => {
        localStorage.removeItem("leadflow_token");
        localStorage.removeItem("leadflow_user");
        setToken(null);
        setUser(null);
      },
    }),
    [token, user],
  );

  if (checkingToken) {
    return <div className="loading-screen">Loading LeadFlow...</div>;
  }

  if (!authValue.token) {
    return <LoginScreen onLogin={authValue.onLogin} />;
  }

  return (
    <LeadDashboard
      token={authValue.token}
      user={authValue.user}
      onLogout={authValue.onLogout}
    />
  );
}
