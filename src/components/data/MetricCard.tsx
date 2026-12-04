import type { LucideIcon } from "lucide-react";
import styles from "./MetricCard.module.css";

interface MetricCardProps {
  icon: LucideIcon;
  value: string | number;
  label: string;
  tone?: "neutral" | "success" | "attention";
}

/**
 * Small metric summary tile — a value, a label, and an icon. Used for
 * the "small metric summary" directories call for above the fold
 * (master brief 4.3). Generic enough to reuse across modules.
 */
export function MetricCard({ icon: Icon, value, label, tone = "neutral" }: MetricCardProps) {
  return (
    <div className={styles.card}>
      <span className={`${styles.iconWrap} ${styles[tone]}`} aria-hidden="true">
        <Icon size={18} />
      </span>
      <span>
        <span className={styles.value}>{value}</span>
        <span className={styles.label}>{label}</span>
      </span>
    </div>
  );
}
