"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import {useDemoRole} from "@/lib/activity-log";
import { navGroups, findActiveGroupLabel, findActiveLink } from "@/lib/nav/registry";
import { navIconMap } from "./nav-icons";
import metLogo from "@/assets/met-logo-transparent.png";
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
  const role=useDemoRole();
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
  const activeGroupLabel = findActiveGroupLabel(pathname);

  return (
    <nav className={styles.sidebar} aria-label="Primary">
      <div className={styles.brand}>
        <Image src={metLogo} alt="" className={styles.brandMark} aria-hidden="true" priority />
        <span>
          <span className={styles.brandName}>MET Travel &amp; Tours</span>
          <br />
          <span className={styles.brandSub}>Company Portal</span>
        </span>
      </div>

      <div className={styles.navScroll}>
        <ul className={styles.groupList}>
          {navGroups.map((group) => ({ ...group, links: group.links.filter((link) => !link.adminOnly || role === "administrator") })).filter((group) => group.links.length > 0).map((group) => {
            const Icon = navIconMap[group.icon];

            const isCurrent = activeGroupLabel === group.label;

            if (group.label === "Home") {
              const link = group.links[0];
              return (
                <li key={group.label}>
                  <Link
                    href={link.href}
                    className={`${styles.groupButton} ${isCurrent ? styles.isOpen : ""}`}
                    aria-current={isCurrent ? "page" : undefined}
                  >
                    <Icon className={styles.groupIcon} aria-hidden="true" />
                    <span className={styles.groupLabel}>{group.label}</span>
                  </Link>
                </li>
              );
            }

            const isExpanded = openGroup === group.label;
            const activeHref = findActiveLink(pathname)?.link.href;
            const activeIndex = group.links.findIndex((l) => l.href === activeHref);
            return (
              <li key={group.label}>
                <button
                  type="button"
                  className={`${styles.groupButton} ${isCurrent ? styles.isOpen : ""}`}
                  aria-expanded={isExpanded}
                  onClick={() => setOpenGroup(isExpanded ? null : group.label)}
                >
                  <Icon className={styles.groupIcon} aria-hidden="true" />
                  <span className={styles.groupLabel}>{group.label}</span>
                  <ChevronRight
                    className={`${styles.chevron} ${isExpanded ? styles.isOpen : ""}`}
                    aria-hidden="true"
                  />
                </button>
                <div className={`${styles.childWrap} ${isExpanded ? styles.childOpen : ""}`} inert={!isExpanded}>
                  <div className={styles.childClip}>
                  <ul className={styles.childList}>
                    {group.links.map((link, i) => {
                      const isActive = i === activeIndex;
                      return (
                        <li key={`${link.href}-${link.label}`}>
                          <Link
                            href={link.href}
                            className={`${styles.childLink} ${isActive ? styles.isActive : ""}`}
                            aria-current={isActive ? "page" : undefined}
                          >
                            <span className={styles.childDot} aria-hidden="true" />
                            {/* Keeps "&" with the word before it, so a long label that wraps breaks after the ampersand. */}
                            {link.label.replace(/ &/g, "\u00a0&")}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

    </nav>
  );
}
