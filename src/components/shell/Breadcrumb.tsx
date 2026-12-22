"use client";

import { usePathname } from "next/navigation";
import { findActiveLink } from "@/lib/nav/registry";
import styles from "./Breadcrumb.module.css";

/**
 * Single breadcrumb in the page body: "<Group> / <Page>", rendered as
 * a rounded pill chip (muted group label, bold current page). Derived
 * from the nav registry so it can never disagree with the sidebar.
 */
export function Breadcrumb() {
  const pathname = usePathname();
  if (pathname === "/home") return null;

  const active = findActiveLink(pathname);
  if (!active) return null;

  return (
    <p className={styles.pill} style={{ marginBottom: 16 }}>
      <span className={styles.pillGroup}>{active.group.label}</span>
      <span className={styles.pillSeparator}>/</span>
      <span className={styles.pillPage}>{active.link.label}</span>
    </p>
  );
}
