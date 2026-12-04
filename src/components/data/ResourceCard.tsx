import { FileText } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import styles from "./ResourceCard.module.css";

export type ResourceCardVariant = "promise" | "palette" | "identity";

interface ResourceCardProps {
  variant: ResourceCardVariant;
  badgeIcon: LucideIcon;
  badgeLabel: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

/**
 * Preview-tile style resource card: a plain file-icon thumbnail
 * placeholder (not a real brand asset — see master brief 4.1) with an
 * overlay badge chip, then an icon + title + description below. Used
 * on the Company & Brand page for Vision/Mission, Brand Guidelines,
 * and Executive Identity.
 */
export function ResourceCard({
  variant,
  badgeIcon: BadgeIcon,
  badgeLabel,
  icon: Icon,
  title,
  description,
}: ResourceCardProps) {
  return (
    <article className={styles.card}>
      <div className={`${styles.thumb} ${styles[variant]}`}>
        <FileText size={30} aria-hidden="true" />
        <span className={styles.badge}>
          <BadgeIcon size={12} aria-hidden="true" />
          {badgeLabel}
        </span>
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>
          <Icon size={17} className={styles.icon} aria-hidden="true" />
          {title}
        </h3>
        <p className={styles.description}>{description}</p>
      </div>
    </article>
  );
}
