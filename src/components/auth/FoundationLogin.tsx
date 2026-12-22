"use client";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import styles from "@/components/auth/AuthShell.module.css";
import { PeoplePreview } from "./PeoplePreview";
import { MembershipPreview } from "./MembershipPreview";
import type { Identity } from "@/lib/auth-foundation/provider";

const endpoint = "/api/foundation/session";
const unavailable = "Authentication is unavailable. Contact the staging administrator.";
export function FoundationLogin() {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState<{ key: "email" | "password"; text: string } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    async function check() {
      try {
        const r = await fetch(endpoint, { cache: "no-store", signal: controller.signal });
        if (!active) return;
        if (r.ok) setIdentity(await r.json());
        else if (r.status !== 401) setMessage(r.status === 403 ? "No authorized active MET membership." : unavailable);
      } catch { if (active) setMessage(unavailable); }
      finally { if (active) setChecking(false); }
    }
    void check();
    return () => { active = false; controller.abort(); };
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || checking) return;
    setFieldError(null);
    if (!email.trim()) { setFieldError({ key: "email", text: "Work email is required." }); return; }
    if (!password) { setFieldError({ key: "password", text: "Password is required." }); return; }
    setBusy(true); setMessage("");
    try {
      const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email, password }), cache: "no-store" });
      if (r.ok) setIdentity(await r.json());
      else setMessage(r.status === 401 ? "Sign-in failed. Check your credentials." :
        r.status === 403 ? "No authorized active MET membership." : r.status === 409 ?
          "An existing session must be signed out first. Reload this page." : unavailable);
    } catch { setMessage(unavailable); }
    finally { setPassword(""); setShow(false); setBusy(false); }
  }
  async function logout() {
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }), cache: "no-store" });
      const data = await r.json();
      if (data.signedOut === true) {
        setIdentity(null); setEmail(""); setPassword("");
        if (data.revoked !== true) setMessage("Local session cleared. Provider revocation could not be confirmed; contact the staging administrator.");
      } else setMessage("Sign-out not confirmed. Retry.");
    } catch { setMessage("Sign-out not confirmed. Retry."); }
    finally { setBusy(false); }
  }
  return <div className={styles.card}>
    <div><h1 className={styles.cardTitle}>{identity ? "Verified workspace access" : "MET Company Portal · Staging"}</h1>
      <p className={styles.cardSubtitle}>Protected foundation test only. Use an authorized synthetic staging account.</p></div>
    {checking ? <p role="status">Checking session…</p> : identity ? <>
      <p>Signed in as <strong>{identity.email}</strong></p>
      <ul>{identity.workspaces.map(w => <li key={w.membership_id}>{w.display_name} ({w.code})</li>)}</ul>
      <p className={styles.demoNote}>Active membership verified. Operational modules, account editing, MFA administration and onboarding remain unavailable until their backend access controls are completed.</p>
      <MembershipPreview workspaces={identity.workspaces} />
      <PeoplePreview workspaces={identity.workspaces} />
      <button className={styles.submitBtn} type="button" onClick={logout} disabled={busy} aria-busy={busy}>{busy ? "Signing out…" : "Sign out"}</button>
    </> : <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.field}><label className={styles.label} htmlFor="staging-email">Work email</label>
        <input className={styles.input} id="staging-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e => { setEmail(e.target.value); setFieldError(null); }} aria-invalid={fieldError?.key === "email"} />
        {fieldError?.key === "email" && <p role="alert" className={styles.errorText}>{fieldError.text}</p>}</div>
      <div className={styles.field}><label className={styles.label} htmlFor="staging-password">Password</label>
        <div className={styles.inputRow}><input className={`${styles.input} ${styles.inputWithToggle}`} id="staging-password" type={show ? "text" : "password"} autoComplete="current-password" required maxLength={1024} value={password} onChange={e => { setPassword(e.target.value); setFieldError(null); }} aria-invalid={fieldError?.key === "password"} />
          <button className={styles.toggleBtn} type="button" onClick={() => setShow(v => !v)} aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
        {fieldError?.key === "password" && <p role="alert" className={styles.errorText}>{fieldError.text}</p>}</div>
      <button className={styles.submitBtn} disabled={busy} aria-busy={busy} type="submit">{busy ? "Signing in…" : "Sign in"}</button>
      <p className={styles.demoNote}>Invitation-only. No public registration, remembered login, or password recovery yet. Short-lived session; sign in again when expired.</p>
    </form>}
    {message && <p role="alert" className={styles.errorText}>{message}</p>}
  </div>;
}
