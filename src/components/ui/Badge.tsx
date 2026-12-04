import styles from "./Badge.module.css";

interface BadgeProps {
  children: string;
  tone?: "neutral" | "success" | "info" | "attention";
}

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}
