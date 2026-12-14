"use client";

import { useState, type AnimationEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import shared from "@/components/auth/AuthShell.module.css";

type Errors = Partial<Record<"fullName" | "email" | "phone" | "password" | "confirmPassword", string>>;

export default function SignupPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState<Errors>({});
  const clear = (key: keyof Errors) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));

  const onFullName = (v: string) => { setFullName(v); clear("fullName"); };
  const onEmail = (v: string) => { setEmail(v); clear("email"); };
  const onPhone = (v: string) => { setPhone(v); clear("phone"); };
  const onPasswordChange = (v: string) => { setPassword(v); clear("password"); if (confirmPassword) clear("confirmPassword"); };
  const onConfirmChange = (v: string) => { setConfirmPassword(v); clear("confirmPassword"); };

  /**
   * Chrome/Safari fill autofilled fields without a normal keystroke event, so React's
   * state can silently fall out of sync with what the field visibly shows. A harmless
   * CSS animation fires only on autofill (see AuthShell.module.css); this catches it
   * and re-reads the field so state always matches what's on screen.
   */
  const autofill = (set: (v: string) => void) => (e: AnimationEvent<HTMLInputElement>) => {
    if (e.animationName === "onAutoFillStart") set(e.currentTarget.value);
  };

  function validate(): Errors {
    const next: Errors = {};
    if (!fullName.trim()) next.fullName = "Enter your full name.";
    if (!email.trim()) next.email = "Enter your email address.";
    if (phone && !/^[\d+\-()\s]{7,}$/.test(phone)) next.phone = "Enter a valid contact number.";
    if (!password) next.password = "Create a password.";
    else if (password.length < 8) next.password = "Use at least 8 characters.";
    if (!confirmPassword) next.confirmPassword = "Confirm your password.";
    else if (confirmPassword !== password) next.confirmPassword = "Passwords don't match.";
    return next;
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length === 0) {
      router.push("/home");
    }
  }

  return (
    <div className={shared.card}>
      <div className={shared.cardHeaderCentered}>
        <h1 className={`${shared.cardTitle} ${shared.cardTitleLg}`}>Welcome to MET!</h1>
        <p className={shared.cardSubtitle}>Create your account to get started with the MET portal.</p>
      </div>

      <form className={shared.form} onSubmit={submit} noValidate>
        <div className={shared.field}>
          <label className={shared.label} htmlFor="signup-name">Full name</label>
          <div className={shared.inputRow}>
            <input
              id="signup-name"
              type="text"
              className={shared.input}
              placeholder="Juan Dela Cruz"
              value={fullName}
              onChange={(e) => onFullName(e.target.value)}
              onAnimationStart={autofill(onFullName)}
              autoComplete="name"
              aria-invalid={!!errors.fullName}
            />
          </div>
          {errors.fullName && <p className={shared.errorText} role="alert">{errors.fullName}</p>}
        </div>

        <div className={shared.field}>
          <label className={shared.label} htmlFor="signup-email">Email address</label>
          <div className={shared.inputRow}>
            <input
              id="signup-email"
              type="email"
              className={shared.input}
              placeholder="name@website.com"
              value={email}
              onChange={(e) => onEmail(e.target.value)}
              onAnimationStart={autofill(onEmail)}
              autoComplete="email"
              aria-invalid={!!errors.email}
            />
          </div>
          {errors.email && <p className={shared.errorText} role="alert">{errors.email}</p>}
        </div>

        <div className={shared.field}>
          <label className={shared.label} htmlFor="signup-phone">Contact number</label>
          <div className={shared.inputRow}>
            <input
              id="signup-phone"
              type="tel"
              className={shared.input}
              placeholder="+63 9xx xxx xxxx"
              value={phone}
              onChange={(e) => onPhone(e.target.value)}
              onAnimationStart={autofill(onPhone)}
              autoComplete="tel"
              aria-invalid={!!errors.phone}
            />
          </div>
          {errors.phone && <p className={shared.errorText} role="alert">{errors.phone}</p>}
        </div>

        <div className={shared.field}>
          <label className={shared.label} htmlFor="signup-password">Password</label>
          <div className={shared.inputRow}>
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              className={`${shared.input} ${shared.inputWithToggle}`}
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              onAnimationStart={autofill(onPasswordChange)}
              autoComplete="new-password"
              aria-invalid={!!errors.password}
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
          {errors.password && <p className={shared.errorText} role="alert">{errors.password}</p>}
        </div>

        <div className={shared.field}>
          <label className={shared.label} htmlFor="signup-confirm">Confirm password</label>
          <div className={shared.inputRow}>
            <input
              id="signup-confirm"
              type={showConfirm ? "text" : "password"}
              className={`${shared.input} ${shared.inputWithToggle}`}
              placeholder="••••••••••••"
              value={confirmPassword}
              onChange={(e) => onConfirmChange(e.target.value)}
              onAnimationStart={autofill(onConfirmChange)}
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
            />
            <button
              type="button"
              className={shared.toggleBtn}
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.confirmPassword && <p className={shared.errorText} role="alert">{errors.confirmPassword}</p>}
        </div>

        <button type="submit" className={shared.submitBtn}>
          Create Account
        </button>

        <p className={shared.demoNote}>
          Front-end preview only — this takes you straight to the dashboard, no real
          authentication yet.
        </p>
      </form>

      <p className={shared.switchRow}>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}
