"use client";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { animateExit } from "@/lib/motion";
import { ArrowLeft, FileText, Pencil, Plus, X } from "lucide-react";
import styles from "./Modal.module.css";

export function Modal({
  title,
  onClose,
  children,
  footer,
  hero,
  size = "md",
  subtitle,
  icon,
  variant,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  hero?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  subtitle?: string;
  icon?: ReactNode;
  /** Phones only: a confirmation stays a centred card; everything else is a sheet. */
  variant?: "confirm";
}) {
  const kind = /^(add|new|create|record|file|schedule)\b/i.test(title) ? "add" : /^(edit|revise|update)\b/i.test(title) ? "edit" : "view";
  const badge = icon ?? (kind === "add" ? <Plus size={20} aria-hidden="true" /> : kind === "edit" ? <Pencil size={18} aria-hidden="true" /> : <FileText size={19} aria-hidden="true" />);
  const sub = subtitle ?? (kind === "add" ? "Fill in the details below." : kind === "edit" ? "Update the details below." : undefined);
  const overlay = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = overlay.current;
    return () => animateExit(node);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const stack = document.querySelectorAll("[data-modal]:not(.motion-leaving)");
      if (stack[stack.length - 1] === overlay.current) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div ref={overlay} data-modal="" data-variant={variant} data-page={!hero && (size === "lg" || size === "xl") ? "" : undefined} className={styles.overlay} onClick={onClose}>
      <div
        className={`${styles.dialog} ${styles[size]} ${hero ? styles.dialogHero : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        {hero ? (
          <div className={styles.hero}>
            {hero}
            <button type="button" className={styles.heroClose} aria-label="Close" onClick={onClose}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className={styles.header}>
            <button type="button" className={styles.back} aria-label="Back" onClick={onClose}>
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <span className={styles.badge} aria-hidden="true">{badge}</span>
            <div className={styles.headText}>
              <h2 className={styles.title}>{title}</h2>
              {sub && <p className={styles.subtitle}>{sub}</p>}
            </div>
            <button type="button" className={styles.closeBtn} aria-label="Close" onClick={onClose}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}
        <div className={`${styles.body}${hero && !footer ? ` ${styles.bodyNoFooter}` : ""}`}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  );
}
