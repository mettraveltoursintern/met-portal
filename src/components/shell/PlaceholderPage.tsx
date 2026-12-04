import { Construction } from "lucide-react";
import { Breadcrumb } from "./Breadcrumb";
import styles from "./PlaceholderPage.module.css";

interface PlaceholderPageProps {
  title: string;
  description?: string;
}

/**
 * Temporary stand-in for a module page that hasn't been built yet.
 * Exists only so every sidebar route is navigable during this
 * frontend-only milestone — lets you click through the nav and see the
 * active-state highlighting on every route, not just Company & Brand.
 * Replace with the real module page per master brief section 9.
 */
export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className={styles.page}>
      <Breadcrumb />
      <div className={styles.card}>
        <Construction size={28} aria-hidden="true" className={styles.icon} />
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>
          {description ?? "This module hasn't been built yet — placeholder page."}
        </p>
      </div>
    </div>
  );
}
