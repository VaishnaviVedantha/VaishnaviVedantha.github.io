"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { appPath, getSupabaseBrowserClient } from "@/lib/supabase/client";

const messages: Record<string, string> = {
  invalid: "The email or password was not accepted.",
  forbidden: "This account is not authorized for portfolio analytics.",
  setup: "Configure the public Supabase URL and publishable key in the GitHub Actions variables.",
};

export default function LoginPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const client = getSupabaseBrowserClient();

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error") || "";
    if (messages[code]) setError(messages[code]);
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || busy) { if (!client) setError(messages.setup); return; }
    setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    if (!email || email.length > 254 || !password || password.length > 1024) { setError(messages.invalid); setBusy(false); return; }
    const { data, error: authError } = await client.auth.signInWithPassword({ email, password });
    if (authError || !data.session) { setError(messages.invalid); setBusy(false); return; }
    const { error: accessError } = await client.functions.invoke("analytics-report", {
      body: { accessCheck: true },
      headers: { Authorization: `Bearer ${data.session.access_token}` },
    });
    const status = (accessError as { context?: Response } | null)?.context?.status;
    if (accessError) {
      await client.auth.signOut({ scope: "local" });
      setError(status === 403 ? messages.forbidden : status === 401 ? messages.invalid : "Analytics access could not be verified. Try again.");
      setBusy(false); return;
    }
    window.location.assign(appPath("/admin/analytics/"));
  }

  return <main className="admin-login"><div className="admin-login-card">
    <p className="admin-kicker">&gt;_ private workspace</p><h1>Portfolio analytics</h1>
    {!client ? <p className="admin-notice">{messages.setup}</p> : <>
      <p className="admin-subtle">Owner sign-in</p>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <form onSubmit={signIn} className="admin-login-form"><label>Email<input name="email" type="email" autoComplete="username" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label><button type="submit" disabled={busy}>{busy ? "Verifying…" : "Sign in"}</button></form>
    </>}
    <Link href="/">← Back to portfolio</Link>
  </div></main>;
}
