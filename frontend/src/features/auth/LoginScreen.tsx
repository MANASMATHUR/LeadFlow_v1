import { type FormEvent, useState } from "react";
import { apiRequest } from "../../api/client";
import type { AuthUser } from "../../types";

type Props = {
  onLogin: (token: string, user: AuthUser) => void;
};

export function LoginScreen({ onLogin }: Props) {
  const [email, setEmail] = useState("admin@leadflow.local");
  const [password, setPassword] = useState("leadflow123");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const data = await apiRequest<{ token: string; user: AuthUser }>("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      onLogin(data.token, data.user);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Failed to login.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>LeadFlow</h1>
        <p>Sign in to manage your leads and follow-ups.</p>
        <label>
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error ? <p className="error-text">{error}</p> : null}
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
