"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import shared from "@/components/auth/AuthShell.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  return (
    <AuthShell>
      <div className={shared.card}>
        <div>
          <h1 className={shared.cardTitle}>Sign in to MET Executive OS</h1>
          <p className={shared.cardSubtitle}>Enter your credentials to access your dashboard.</p>
        </div>

        <form
          className={shared.form}
          onSubmit={(e) => {
            e.preventDefault();
            router.push("/");
          }}
        >
          <div className={shared.field}>
            <label className={shared.label} htmlFor="login-email">
              Work email
            </label>
            <div className={shared.inputRow}>
              <input
                id="login-email"
                type="email"
                className={shared.input}
                placeholder="you@metholiday.ph"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
          </div>

          <div className={shared.field}>
            <div className={shared.fieldLabelRow}>
              <label className={shared.label} htmlFor="login-password">
                Password
              </label>
              <button type="button" className={shared.inlineLink} title="Not implemented yet">
                Forgot password?
              </button>
            </div>
            <div className={shared.inputRow}>
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                className={`${shared.input} ${shared.inputWithToggle}`}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className={shared.toggleBtn}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <label className={shared.checkboxRow}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            Remember me on this device
          </label>

          <button type="submit" className={shared.submitBtn}>
            Sign In
          </button>

          <p className={shared.demoNote}>
            Front-end preview only — this takes you straight to the dashboard, no real
            authentication yet.
          </p>
        </form>

        <p className={shared.switchRow}>
          Don&apos;t have an account? <Link href="/signup">Sign up</Link>
        </p>
      </div>
    </AuthShell>
  );
}
