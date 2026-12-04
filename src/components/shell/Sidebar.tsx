"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, LogOut } from "lucide-react";
import { useState } from "react";
import { navGroups, findActiveGroupLabel } from "@/lib/nav/registry";
import { navIconMap } from "./nav-icons";
import styles from "./Sidebar.module.css";

/**
 * Only the group containing the current route is expanded by default;
 * opening another group collapses the previous one. See master brief
 * section 4.2 ("no redundant department overview pages").
 *
 * Navigating to a new route re-derives the active group during render
 * (React's "adjusting state when a prop changes" pattern) rather than
 * in an effect, so there's no extra render pass on route change.
 */
export function Sidebar() {
  const pathname = usePathname();
  const [trackedPathname, setTrackedPathname] = useState(pathname);
  const [manualOpenGroup, setManualOpenGroup] = useState<string | null>(
    () => findActiveGroupLabel(pathname) ?? navGroups[0]?.label ?? null,
  );

  let openGroup = manualOpenGroup;
  if (pathname !== trackedPathname) {
    const active = findActiveGroupLabel(pathname);
    openGroup = active ?? manualOpenGroup;
    setTrackedPathname(pathname);
    setManualOpenGroup(openGroup);
  }

  const setOpenGroup = setManualOpenGroup;

  return (
    <nav className={styles.sidebar} aria-label="Primary">
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden="true">
          met
        </span>
        <span>
          <span className={styles.brandName}>MET Travel &amp; Tours</span>
          <br />
          <span className={styles.brandSub}>Executive OS</span>
        </span>
      </div>

      <div className={styles.navScroll}>
        <ul className={styles.groupList}>
          {navGroups.map((group) => {
            const Icon = navIconMap[group.icon];
            const isOpen = openGroup === group.label;
            return (
              <li key={group.label}>
                <button
                  type="button"
                  className={`${styles.groupButton} ${isOpen ? styles.isOpen : ""}`}
                  aria-expanded={isOpen}
                  onClick={() => setOpenGroup(isOpen ? null : group.label)}
                >
                  <Icon className={styles.groupIcon} aria-hidden="true" />
                  <span className={styles.groupLabel}>{group.label}</span>
                  <ChevronRight
                    className={`${styles.chevron} ${isOpen ? styles.isOpen : ""}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <ul className={styles.childList}>
                    {group.links.map((link) => {
                      const isActive = pathname.startsWith(link.href);
                      return (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className={`${styles.childLink} ${isActive ? styles.isActive : ""}`}
                            aria-current={isActive ? "page" : undefined}
                          >
                            <span className={styles.childDot} aria-hidden="true" />
                            {link.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.logoutButton}
          title="Not implemented yet"
        >
          <LogOut className={styles.groupIcon} aria-hidden="true" />
          Log out
        </button>
      </div>
    </nav>
  );
}
