"use client";

import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { useState, type AnimationEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Eye, EyeOff, Mail } from "lucide-react";
import shared from "@/components/auth/AuthShell.module.css";
import { useDepartments } from "@/lib/demo/master";

const EMPLOYMENT_TYPES = ["Regular", "Probationary", "Contractual"];

type Step = "form" | "check-email" | "done";
type Errors = Partial<Record<"fullName" | "email" | "phone" | "department" | "position" | "employmentType" | "password" | "confirmPassword" | "agreed", string>>;

import { protectedStaging } from "@/lib/auth-foundation/mode";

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

  function submit(e: FormEvent) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length === 0) {
      setPassword(""); setConfirmPassword(""); setShowPassword(false); setShowConfirm(false);
      setStep("check-email");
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

      <form className={shared.form} onSubmit={submit} noValidate>
        <p className={shared.sectionLabel}>Your details</p>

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

        <div className={shared.fieldRow}>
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
        </div>

        <p className={shared.sectionLabel}>Sample employment information</p>
        <p className={shared.demoNote}>These selections are illustrative only. HR and authorized administrators will assign actual employee records, positions and permissions.</p>

        <div className={shared.fieldRow}>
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

        <p className={shared.sectionLabel}>Sample password</p>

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

        <button type="submit" className={shared.submitBtn}>
          Preview registration
        </button>

        <p className={shared.demoNote}>
          Front-end preview only — no email is sent and no account is created yet.
        </p>
      </form>

      <p className={shared.switchRow}>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>

      {step === "check-email" && (
        <Modal
          title="Email verification preview"
          subtitle="Simulation only — no email has been sent."
          size="sm"
          icon={<Mail size={18} aria-hidden="true" />}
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
          subtitle="No account has been created."
          size="sm"
          icon={<CheckCircle2 size={18} aria-hidden="true" />}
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
