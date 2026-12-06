import { ImageIcon } from "lucide-react";
import type { Service } from "@/lib/fixtures/services";
import styles from "./ServiceCard.module.css";

const tints = ["tintA", "tintB", "tintC"] as const;

interface ServiceCardProps {
  service: Service;
  index: number;
}

/**
 * Service card with a photo-placeholder thumbnail instead of an icon —
 * an honest "photo pending" tile (not a fabricated/generated image),
 * since no approved service photography has been supplied yet.
 */
export function ServiceCard({ service, index }: ServiceCardProps) {
  const tint = tints[index % tints.length];

  return (
    <article className={styles.card}>
      <div className={`${styles.photo} ${styles[tint]}`} role="img" aria-label={`${service.title} — photo pending`}>
        <ImageIcon size={22} aria-hidden="true" />
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{service.title}</h3>
        <p className={styles.description}>{service.description}</p>
      </div>
    </article>
  );
}
