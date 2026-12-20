"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";

function safeRedirect(raw) {
  if (!raw) return "/x7-management";
  if (raw.startsWith("/x7-management") && !raw.startsWith("//")) return raw;
  return "/x7-management";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirect(
    searchParams.get("next") || searchParams.get("redirect"),
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  // Already signed in? Skip the login form.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        if (res.ok && !cancelled) {
          router.replace(redirectTo);
          return;
        }
      } catch {
        // Not signed in — show the form.
      }
      if (!cancelled) setCheckingSession(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [redirectTo, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "Login failed. Please try again.");
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="adm-login-page">
        <p className="adm-login-sub">Checking your session…</p>
      </div>
    );
  }

  return (
    <div className="adm-login-page">
      <div className="adm-login-card">
        <div className="adm-login-brand">
          <Image
            src="/jaanify-logo.png"
            width={44}
            height={44}
            alt="Jaanify"
            unoptimized
          />
          <div>
            <strong>Jaanify</strong>
            <span>Admin Panel</span>
          </div>
        </div>

        <h1>Welcome back</h1>
        <p className="adm-login-sub">Sign in to manage your Jaanify website.</p>

        {error && (
          <div className="adm-alert error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="adm-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              className="adm-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@jaanify.com"
              required
              autoComplete="email"
              disabled={loading}
            />
          </div>

          <div className="adm-field" style={{ marginTop: 16 }}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="adm-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="adm-btn pri"
            style={{ width: "100%", marginTop: 24 }}
            disabled={loading}
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p
          className="adm-login-sub"
          style={{ marginTop: 20, textAlign: "center" }}
        >
          <a href="/" target="_blank" rel="noopener noreferrer">
            ← Back to website
          </a>
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="adm-login-page">
          <p className="adm-login-sub">Loading…</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
