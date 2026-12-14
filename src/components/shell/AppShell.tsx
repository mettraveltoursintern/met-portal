"use client";

import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Breadcrumb } from "./Breadcrumb";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import styles from "./AppShell.module.css";
import mobileStyles from "./MobileNav.module.css";

/**
 * App shell: sidebar + topbar + scrollable content. Below 1100px the
 * sidebar becomes an off-canvas drawer, per master brief 4.2.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [isNavOpen, setIsNavOpen] = useState(false);

  return (
    <div className={styles.app}>
      <div
        className={`${mobileStyles.sidebarWrap} ${isNavOpen ? mobileStyles.isOpen : ""}`}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setIsNavOpen(false);
        }}
      >
        <Sidebar />
      </div>

      <button
        type="button"
        className={`${mobileStyles.scrim} ${isNavOpen ? mobileStyles.isOpen : ""}`}
        aria-label="Close navigation"
        aria-hidden={!isNavOpen}
        tabIndex={isNavOpen ? 0 : -1}
        onClick={() => setIsNavOpen(false)}
      />

      <div className={styles.main}>
        <Topbar
          menu={
            <button
              type="button"
              className={mobileStyles.menuButton}
              aria-label={isNavOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={isNavOpen}
              onClick={() => setIsNavOpen((open) => !open)}
            >
              {isNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          }
        />
        <main className={styles.content}>
          <Breadcrumb />
          {children}
        </main>
      </div>
      <AssistantWidget />
    </div>
  );
}
