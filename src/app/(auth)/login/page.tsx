"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import shared from "@/components/auth/AuthShell.module.css";

import { protectedStaging } from "@/lib/auth-foundation/mode";
import { FoundationLogin } from "@/components/auth/FoundationLogin";

export default function LoginPage() {
  return protectedStaging ? <FoundationLogin /> : <DemoLogin />;
}

function DemoLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  return (
    <div className={shared.card}>
      <div>
        <h1 className={shared.cardTitle}>Sign in to MET Company Portal</h1>
        <p className={shared.cardSubtitle}>Enter your credentials to access your dashboard.</p>
      </div>

      <form
        className={shared.form}
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem("email") as HTMLInputElement;
          const nextEmail = !email.trim() ? "Work email is required." : input.validity.typeMismatch ? "Enter a valid email address." : "";
          const nextPassword = password ? "" : "Password is required.";
          setEmailError(nextEmail);
          setPasswordError(nextPassword);
          if (nextEmail || nextPassword) return;
          router.push("/home");
        }}
        noValidate
      >
        <div className={shared.field}>
          <label className={shared.label} htmlFor="login-email">
            Work email
          </label>
          <div className={shared.inputRow}>
            <input
              id="login-email"
              name="email"
              type="email"
              className={shared.input}
              placeholder="Enter work email address"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setEmailError(""); }}
              autoComplete="email"
              aria-invalid={!!emailError}
              aria-describedby={emailError ? "login-email-error" : undefined}
            />
          </div>
          {emailError && <p id="login-email-error" className={shared.errorText} role="alert">{emailError}</p>}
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
              placeholder="Enter password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setPasswordError(""); }}
              autoComplete="current-password"
              aria-invalid={!!passwordError}
              aria-describedby={passwordError ? "login-password-error" : undefined}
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
          {passwordError && <p id="login-password-error" className={shared.errorText} role="alert">{passwordError}</p>}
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
  );
}
