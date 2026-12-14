"use client";

import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { useState, type AnimationEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff } from "lucide-react";
import shared from "@/components/auth/AuthShell.module.css";
import { useDepartments } from "@/lib/demo/master";
import { protectedStaging } from "@/lib/auth-foundation/mode";

const EMPLOYMENT_TYPES = ["Regular", "Probationary", "Contractual"];

type Step = "form" | "check-email" | "done";
type Errors = Partial<Record<"fullName" | "email" | "phone" | "department" | "position" | "employmentType" | "password" | "confirmPassword" | "agreed", string>>;
type ErrorKey = keyof Errors;

// The registration form itself, split into labeled stages shown one at a time
// inside the same card. Each stage lists only the error keys it owns, so the
// Next button can gate on just that stage without touching the others.
const WIZARD_STEPS: { title: string; description: string; fields: ErrorKey[] }[] = [
  {
    title: "Your details",
    description: "Tell us who you are and how MET can reach you.",
    fields: ["fullName", "email", "phone"],
  },
  {
    title: "Employment details",
    description: "A few details about your role at MET.",
    fields: ["department", "position", "employmentType"],
  },
  {
    title: "Account security",
    description: "Set a password to protect your account.",
    fields: ["password", "confirmPassword", "agreed"],
  },
];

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
  const [departments] = useDepartments();

  const [fullName, setFullName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState<Step>("form");
  const [wizardStep, setWizardStep] = useState(0);
  const isLastWizardStep = wizardStep === WIZARD_STEPS.length - 1;
  const clear = (key: keyof Errors) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));

  // Named setters, reused by both typing and browser autofill below, so the two never disagree.
  const onFullName = (v: string) => { setFullName(v); clear("fullName"); };
  const onEmail = (v: string) => { setEmail(v); clear("email"); };
  const onEmployeeId = (v: string) => setEmployeeId(v);
  const onPhone = (v: string) => { setPhone(v); clear("phone"); };
  const onPosition = (v: string) => { setPosition(v); clear("position"); };
  const onPasswordChange = (v: string) => { setPassword(v); clear("password"); if (confirmPassword) clear("confirmPassword"); };
  const onConfirmChange = (v: string) => { setConfirmPassword(v); clear("confirmPassword"); };

  /**
   * Chrome/Safari fill autofilled fields without a normal keystroke event, so React's
   * state can silently fall out of sync with what the field visibly shows (the hint
   * below, and even submit validation, would then disagree with the real value). A
   * harmless CSS animation fires only on autofill (see AuthShell.module.css); this
   * catches it and re-reads the field so state always matches what's on screen.
   */
  const autofill = (set: (v: string) => void) => (e: AnimationEvent<HTMLInputElement>) => {
    if (e.animationName === "onAutoFillStart") set(e.currentTarget.value);
  };


  function validate(): Errors {
    const next: Errors = {};
    if (!fullName.trim()) next.fullName = "Enter your full name.";
    if (!email.trim()) next.email = "Enter your work email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (phone && !/^[\d+\-()\s]{7,}$/.test(phone)) next.phone = "Enter a valid contact number.";
    if (!department) next.department = "Select your department.";
    if (!position.trim()) next.position = "Enter your position or job title.";
    if (!employmentType) next.employmentType = "Select your employment type.";
    if (!password) next.password = "Create a password.";
    else if (password.length < 8) next.password = "Use at least 8 characters.";
    if (!confirmPassword) next.confirmPassword = "Confirm your password.";
    else if (confirmPassword !== password) next.confirmPassword = "Passwords don't match.";
    if (!agreed) next.agreed = "You must agree to continue.";
    return next;
  }

  // Validates only the fields that belong to the current stage, so the user is
  // never blocked by a later stage's empty fields before they've seen them.
  function goNext() {
    const allErrors = validate();
    const fields = WIZARD_STEPS[wizardStep].fields;
    setErrors((prev) => {
      const next = { ...prev };
      fields.forEach((key) => { next[key] = allErrors[key]; });
      return next;
    });
    if (!fields.some((key) => allErrors[key])) {
      setWizardStep((s) => Math.min(s + 1, WIZARD_STEPS.length - 1));
    }
  }

  function goBack() {
    setWizardStep((s) => Math.max(s - 1, 0));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length === 0) {
      setPassword(""); setConfirmPassword(""); setShowPassword(false); setShowConfirm(false);
      setStep("check-email");
    } else {
      // Jump back to whichever stage still has a problem, since all stages
      // are checked again here as a final safety net before submitting.
      const badStep = WIZARD_STEPS.findIndex((s) => s.fields.some((key) => next[key]));
      if (badStep !== -1) setWizardStep(badStep);
    }
  }

  return (
    <div className={shared.card}>
      <div>
        <h1 className={shared.cardTitle}>Preview MET employee onboarding</h1>
        <p className={shared.cardSubtitle}>
          Demo only. Use fictional details and a sample password, never real credentials. Production accounts will require an authorized MET invitation.
        </p>
      </div>

      <div className={shared.progress} aria-label="Registration progress">
        <div className={shared.progressHead}>
          <span className={shared.stepCaption}>Step {wizardStep + 1} of {WIZARD_STEPS.length}</span>
          <span className={shared.stepCaption}>{WIZARD_STEPS[wizardStep].title}</span>
        </div>
        <div
          className={shared.progressTrack}
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={WIZARD_STEPS.length}
          aria-valuenow={wizardStep + 1}
        >
          <div
            className={shared.progressFill}
            style={{ width: `${((wizardStep + 1) / WIZARD_STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <form className={shared.form} onSubmit={submit} noValidate>
        <p className={shared.sectionLabel}>{WIZARD_STEPS[wizardStep].title}</p>
        <p className={shared.stepDescription}>{WIZARD_STEPS[wizardStep].description}</p>

        {wizardStep === 0 && (
          <>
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
              <label className={shared.label} htmlFor="signup-email">Work email</label>
              <div className={shared.inputRow}>
                <input
                  id="signup-email"
                  type="email"
                  className={shared.input}
                  placeholder="you@metholiday.ph"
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
              <label className={shared.label} htmlFor="signup-employee-id">Employee ID</label>
              <div className={shared.inputRow}>
                <input
                  id="signup-employee-id"
                  type="text"
                  className={shared.input}
                  placeholder="MET-EMP-000 (optional)"
                  value={employeeId}
                  onChange={(e) => onEmployeeId(e.target.value)}
                  onAnimationStart={autofill(onEmployeeId)}
                  autoComplete="off"
                />
              </div>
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
          </>
        )}

        {wizardStep === 1 && (
          <>
            <div className={shared.field}>
              <label className={shared.label} htmlFor="signup-department">Department</label>
              <Select
                id="signup-department"
                className={shared.select}
                value={department}
                onChange={(e) => { setDepartment(e.target.value); clear("department"); }}
                aria-invalid={!!errors.department}
              >
                <option value="">Select department</option>
                {departments.filter((d) => d.active).map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </Select>
              {errors.department && <p className={shared.errorText} role="alert">{errors.department}</p>}
            </div>

            <div className={shared.field}>
              <label className={shared.label} htmlFor="signup-employment-type">Employment type</label>
              <Select
                id="signup-employment-type"
                className={shared.select}
                value={employmentType}
                onChange={(e) => { setEmploymentType(e.target.value); clear("employmentType"); }}
                aria-invalid={!!errors.employmentType}
              >
                <option value="">Select type</option>
                {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
              {errors.employmentType && <p className={shared.errorText} role="alert">{errors.employmentType}</p>}
            </div>

            <div className={shared.field}>
              <label className={shared.label} htmlFor="signup-position">Position / job title</label>
              <div className={shared.inputRow}>
                <input
                  id="signup-position"
                  type="text"
                  className={shared.input}
                  placeholder="e.g. Travel Consultant"
                  value={position}
                  onChange={(e) => onPosition(e.target.value)}
                  onAnimationStart={autofill(onPosition)}
                  autoComplete="organization-title"
                  aria-invalid={!!errors.position}
                />
              </div>
              {errors.position && <p className={shared.errorText} role="alert">{errors.position}</p>}
            </div>
          </>
        )}

        {wizardStep === 2 && (
          <>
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
              <p className={shared.passwordHint} data-met={password.length >= 8}>
                {password.length >= 8 ? <Check size={13} aria-hidden="true" /> : <span className={shared.hintDot} aria-hidden="true" />}
                At least 8 characters
              </p>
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

            <label className={shared.checkboxRow}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => { setAgreed(e.target.checked); clear("agreed"); }}
              />
              <span>
                I understand this is a fictional onboarding preview. No real account, email verification or access permission is created.
              </span>
            </label>
            {errors.agreed && <p className={shared.errorText} role="alert">{errors.agreed}</p>}

            <p className={shared.demoNote}>
              Front-end preview only — no email is sent and no account is created yet.
            </p>
          </>
        )}

        <div className={shared.stepNav}>
          {wizardStep > 0 && (
            <button type="button" className={shared.backBtn} onClick={goBack}>
              Back
            </button>
          )}
          {isLastWizardStep ? (
            <button type="submit" className={shared.submitBtn}>
              Create Account
            </button>
          ) : (
            <button type="button" className={shared.submitBtn} onClick={goNext}>
              Next
            </button>
          )}
        </div>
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
              <h2 className={shared.popupHeroTitle}>Email verification preview</h2>
              <p className={shared.popupHeroSubtitle}>Simulation only — no email has been sent.</p>
            </div>
          }
          onClose={() => setStep("form")}
          footer={
            <>
              <button type="button" className={shared.modalSecondaryBtn} onClick={() => setStep("form")}>Edit details</button>
              <button type="button" className={shared.modalPrimaryBtn} onClick={() => setStep("done")}>Simulate verification</button>
            </>
          }
        >
          <p className={shared.modalText}>
            In the future, an authorized invitation will verify the employee&apos;s work email. This demo does not send a link, verify an address or activate an account.
          </p>
          <p className={shared.modalHint}>
            You can edit your fictional details or continue the simulation. Real employee onboarding will be implemented with Supabase Auth.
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
              <h2 className={shared.popupHeroTitle}>Registration preview complete</h2>
              <p className={shared.popupHeroSubtitle}>No account has been created.</p>
            </div>
          }
          onClose={() => setStep("form")}
          footer={<button type="button" className={shared.modalPrimaryBtn} onClick={() => router.push("/home")}>Open demo dashboard</button>}
        >
          <p className={shared.modalText}>
            The sample onboarding flow is complete. You can explore the public demo dashboard. You are not signed in, and no access rights have been assigned.
          </p>
        </Modal>
      )}
    </div>
  );
}
