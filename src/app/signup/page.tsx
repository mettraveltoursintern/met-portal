"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import shared from "@/components/auth/AuthShell.module.css";
import { navGroups } from "@/lib/nav/registry";

function passwordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

const strengthLabel: Record<number, string> = {
  0: "",
  1: "Weak",
  2: "Fair",
  3: "Good",
  4: "Strong",
};

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState(navGroups[0]?.label ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const strength = useMemo(() => passwordStrength(password), [password]);

  return (
    <AuthShell>
      <div className={shared.card}>
        <div>
          <h1 className={shared.cardTitle}>Create your MET Executive OS account</h1>
          <p className={shared.cardSubtitle}>
            Set up access to manage your department&apos;s operations.
          </p>
        </div>

        <form
          className={shared.form}
          onSubmit={(e) => {
            e.preventDefault();
            router.push("/");
          }}
        >
          <div className={shared.field}>
            <label className={shared.label} htmlFor="signup-name">
              Full name
            </label>
            <div className={shared.inputRow}>
              <input
                id="signup-name"
                type="text"
                className={shared.input}
                placeholder="Juan Dela Cruz"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
              />
            </div>
          </div>

          <div className={shared.field}>
            <label className={shared.label} htmlFor="signup-email">
              Work email
            </label>
            <div className={shared.inputRow}>
              <input
                id="signup-email"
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
            <label className={shared.label} htmlFor="signup-department">
              Department
            </label>
            <select
              id="signup-department"
              className={shared.select}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              {navGroups.map((g) => (
                <option key={g.label} value={g.label}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div className={shared.field}>
            <div className={shared.fieldLabelRow}>
              <label className={shared.label} htmlFor="signup-password">
                Password
              </label>
              {password && (
                <span
                  className={shared.strengthLabel}
                  style={{
                    color:
                      strength >= 3
                        ? "var(--brand-aqua-teal)"
                        : strength === 2
                          ? "var(--attention)"
                          : "var(--text-muted)",
                  }}
                >
                  {strengthLabel[strength]}
                </span>
              )}
            </div>
            <div className={shared.inputRow}>
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                className={`${shared.input} ${shared.inputWithToggle}`}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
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
            <div className={shared.strengthMeter}>
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`${shared.strengthBar} ${i < strength ? shared.strengthBarFilled : ""}`}
                />
              ))}
            </div>
          </div>

          <label className={shared.checkboxRow}>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <span>
              I agree to the <a title="Not implemented yet">Terms</a> and{" "}
              <a title="Not implemented yet">Privacy Policy</a>.
            </span>
          </label>

          <button type="submit" className={shared.submitBtn}>
            Create Account
          </button>

          <p className={shared.demoNote}>
            Front-end preview only — this takes you straight to the dashboard, no real account
            creation yet.
          </p>
        </form>

        <p className={shared.switchRow}>
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </AuthShell>
  );
}
