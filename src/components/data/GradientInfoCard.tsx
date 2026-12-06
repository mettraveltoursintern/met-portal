import type { LucideIcon } from "lucide-react";
import { AvatarStack } from "./AvatarStack";
import styles from "./GradientInfoCard.module.css";

const variants = ["variantA", "variantB", "variantC"] as const;
export type GradientVariant = (typeof variants)[number];

export function gradientVariantFor(index: number): GradientVariant {
  return variants[index % variants.length];
}

interface MetaRow {
  icon: LucideIcon;
  label: string;
}

interface GradientInfoCardProps {
  title: string;
  people: string[];
  rows: MetaRow[];
  variant?: GradientVariant;
}

/**
 * Subtle gradient summary card (MET pink→teal, not the brighter
 * blue/purple reference) for a record that centers on a small team —
 * title, avatar stack, then a couple of icon+label facts. A secondary
 * "Grid" view alongside a page's primary table, not a replacement for
 * it (master brief: lists/tables first, cards are supplementary).
 */
export function GradientInfoCard({ title, people, rows, variant = "variantA" }: GradientInfoCardProps) {
  return (
    <article className={`${styles.card} ${styles[variant]}`}>
      <h3 className={styles.title}>{title}</h3>
      <AvatarStack people={people} />
      <div className={styles.rows}>
        {rows.map((row) => (
          <span key={row.label} className={styles.row}>
            <row.icon size={13} aria-hidden="true" />
            {row.label}
          </span>
        ))}
      </div>
    </article>
  );
}
