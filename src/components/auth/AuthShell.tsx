import type { ReactNode } from "react";
import Image from "next/image";
import metLogo from "@/assets/met-logo.png";
import styles from "./AuthShell.module.css";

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
        <span className={styles.meshWave} />
        <span className={styles.meshWaveAlt} />
      </div>

      <div className={styles.brandSection}>
        <div className={styles.brandContent}>
          <Image src={metLogo} alt="MET Travel & Tours" className={styles.logo} priority />

          <div className={styles.intro}>
            <p className={styles.headline}>
              Expertly Planned.
              <br />
              <span className={styles.headlineAccent}>Seamlessly Met.</span>
            </p>
            <p className={styles.tagline}>
              One home for MET&apos;s operations, teams, and everyday work.
            </p>
          </div>
        </div>
      </div>

      <div className={styles.formSection}>{children}</div>
    </div>
  );
}
