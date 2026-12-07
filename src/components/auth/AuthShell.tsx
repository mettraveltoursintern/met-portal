import type { ReactNode } from "react";
import Image from "next/image";
import metLogo from "@/assets/met-logo.png";
import styles from "./AuthShell.module.css";

const features = [
  {
    title: "Centralize operations",
    description:
      "Manage HR, sourcing, finances, and more — all from one internal portal built for MET Travel & Tours.",
  },
  {
    title: "Work across every department",
    description:
      "From Corporate and Sourcing & Events to Financials and HR & Admin, everything your team needs lives in one place.",
  },
  {
    title: "Built for MET Travel & Tours",
    description:
      "Designed for MET's internal teams to manage day-to-day operations with clarity and consistency.",
  },
];

interface AuthShellProps {
  children: ReactNode;
}

/**
 * Shared shell for the login/signup pages. There is no backend/auth yet
 * (master brief: UI-only milestone), so this is a front-end preview of
 * the flow, not a working sign-in system.
 */
export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className={styles.shell}>
      <div className={styles.mesh} aria-hidden="true">
        <span className={styles.meshHump} />
      </div>

      <div className={styles.brandSection}>
        <Image src={metLogo} alt="MET Travel & Tours" className={styles.logo} priority />

        <ul className={styles.featureList}>
          {features.map((f) => (
            <li key={f.title} className={styles.feature}>
              <p className={styles.featureTitle}>{f.title}</p>
              <p className={styles.featureBody}>{f.description}</p>
            </li>
          ))}
        </ul>

        <p className={styles.footerNote}>© MET Travel &amp; Tours · Privacy &amp; Terms</p>
      </div>

      <div className={styles.formSection}>{children}</div>
    </div>
  );
}
