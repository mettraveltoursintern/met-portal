"use client";

import { useEffect, useState, type AnimationEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import shared from "@/components/auth/AuthShell.module.css";
import { protectedStaging } from "@/lib/auth-foundation/mode";

type Errors = Partial<Record<"firstName" | "lastName" | "email" | "phone" | "password" | "confirmPassword", string>>;
type Step = "form" | "check-email" | "done";

function PopupBadge({ children }: { children: ReactNode }) {
  return (
    <div className={shared.popupBadge} aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => <span key={i} className={shared.confetti} />)}
      {children}
    </div>
  );
}

// Back-to-front: raised flap, letter, front pocket, closed flap.
function OpeningEnvelope() {
  return (
    <svg className={shared.envelope} viewBox="0 0 24 24">
      <path className={shared.flapOpen} d="M3 9l9-6 9 6z" />
      <g className={shared.letter}>
        <rect x="6" y="10" width="12" height="9" rx="1" />
        <path d="M9 13h6M9 15.5h4" />
      </g>
      <path d="M3 9l9 6 9-6v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <path className={shared.flapClosed} d="M3 9l9 6 9-6z" />
    </svg>
  );
}

export default function SignupPage() {
  if (protectedStaging) return <div className={shared.card}><h1 className={shared.cardTitle}>Invitation required</h1><p className={shared.cardSubtitle}>MET employee onboarding is managed by authorized administrators. Public registration is disabled.</p><Link href="/login">Return to sign in</Link></div>;
  return <DemoSignup />;
}

function DemoSignup() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState<Step>("form");
  const clear = (key: keyof Errors) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));

  const onFirstName = (v: string) => { setFirstName(v); clear("firstName"); };
  const onLastName = (v: string) => { setLastName(v); clear("lastName"); };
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

  // The check-email popup has no action buttons — it auto-advances once the
  // envelope animation has had time to play, simulating a verified inbox.
  useEffect(() => {
    if (step !== "check-email") return;
    const timer = setTimeout(() => setStep("done"), 2600);
    return () => clearTimeout(timer);
  }, [step]);

  // Once account creation is confirmed, go straight to the dashboard.
  useEffect(() => {
    if (step !== "done") return;
    const timer = setTimeout(() => router.push("/home"), 1800);
    return () => clearTimeout(timer);
  }, [step, router]);

  function validate(): Errors {
    const next: Errors = {};
    if (!firstName.trim()) next.firstName = "Enter your first name.";
    if (!lastName.trim()) next.lastName = "Enter your last name.";
    if (!email.trim()) next.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (!phone.trim()) next.phone = "Enter your contact number.";
    else if (!/^[\d+\-()\s]{7,}$/.test(phone)) next.phone = "Enter a valid contact number.";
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
      setStep("check-email");
    }
  }

  return (
    <div className={shared.card}>
      <div>
        <h1 className={`${shared.cardTitle} ${shared.cardTitleLg}`}>Create your MET account</h1>
        <p className={shared.cardSubtitle}>
          We&apos;ll set it up with {email.trim() || "hello@example.com"}.
        </p>
      </div>

      <form className={shared.form} onSubmit={submit} noValidate>
        <div className={shared.fieldRow}>
          <div className={shared.field}>
            <label className={shared.label} htmlFor="signup-first-name">First name</label>
            <div className={shared.inputRow}>
              <input
                id="signup-first-name"
                type="text"
                className={shared.input}
                placeholder="Enter first name"
                value={firstName}
                onChange={(e) => onFirstName(e.target.value)}
                onAnimationStart={autofill(onFirstName)}
                autoComplete="given-name"
                aria-invalid={!!errors.firstName}
              />
            </div>
            {errors.firstName && <p className={shared.errorText} role="alert">{errors.firstName}</p>}
          </div>

          <div className={shared.field}>
            <label className={shared.label} htmlFor="signup-last-name">Last name</label>
            <div className={shared.inputRow}>
              <input
                id="signup-last-name"
                type="text"
                className={shared.input}
                placeholder="Enter last name"
                value={lastName}
                onChange={(e) => onLastName(e.target.value)}
                onAnimationStart={autofill(onLastName)}
                autoComplete="family-name"
                aria-invalid={!!errors.lastName}
              />
            </div>
            {errors.lastName && <p className={shared.errorText} role="alert">{errors.lastName}</p>}
          </div>
        </div>

        <div className={shared.field}>
          <label className={shared.label} htmlFor="signup-email">Email address</label>
          <div className={shared.inputRow}>
            <input
              id="signup-email"
              type="email"
              className={shared.input}
              placeholder="Enter email address"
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
              placeholder="Enter contact number"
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
              placeholder="Enter password"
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
              placeholder="Re-enter password"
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

      {step === "check-email" && (
        <Modal
          title="Email verification preview"
          size="sm"
          hero={
            <div className={shared.popupHero}>
              <PopupBadge>
                <OpeningEnvelope />
              </PopupBadge>
              <h2 className={shared.popupHeroTitle}>Check your inbox!</h2>
              <p className={shared.popupHeroSubtitle}>Simulation only — no email has been sent.</p>
            </div>
          }
          onClose={() => setStep("form")}
        >
          <p className={shared.modalText}>
            We&apos;d normally send a verification link to {email.trim() || "your email"}. This demo
            does not send a link, verify an address or activate an account.
          </p>
          <p className={shared.modalHint}>
            Simulating verification automatically — real email verification will be implemented with
            Supabase Auth.
          </p>
        </Modal>
      )}

      {step === "done" && (
        <Modal
          title="Registration preview complete"
          size="sm"
          hero={
            <div className={shared.popupHero}>
              <PopupBadge>
                <svg className={shared.popupIcon} viewBox="0 0 24 24">
                  <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={100} />
                </svg>
              </PopupBadge>
              <h2 className={shared.popupHeroTitle}>You&apos;re all set!</h2>
              <p className={shared.popupHeroSubtitle}>No account has been created.</p>
            </div>
          }
          onClose={() => setStep("form")}
        >
          <p className={shared.modalText}>
            The sample sign-up flow is complete. You can explore the public demo dashboard. You are
            not signed in, and no access rights have been assigned.
          </p>
          <p className={shared.modalHint}>
            Taking you to the dashboard automatically&hellip;
          </p>
        </Modal>
      )}
    </div>
  );
}
