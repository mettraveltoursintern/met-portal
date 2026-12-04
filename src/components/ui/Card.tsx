import type { ReactNode } from "react";
import styles from "./Card.module.css";

interface CardProps {
  children: ReactNode;
  tint?: "default" | "ice-aqua" | "mint-green" | "blush-pink";
  className?: string;
}

/**
 * Generic bordered surface. `tint` maps to MET's official secondary
 * palette (brand guidelines, secondary colors) and should only be used
 * as a background accent, never in place of the primary brand color.
 */
export function Card({ children, tint = "default", className = "" }: CardProps) {
  return (
    <div className={`${styles.card} ${styles[tint]} ${className}`}>{children}</div>
  );
}
