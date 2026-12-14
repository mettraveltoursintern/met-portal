"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ChartColumn, CircleHelp, History, LogOut, Settings, ShieldCheck, SlidersHorizontal, Sun, UserRound } from "lucide-react";
import { initials, photoStyle, useAccount } from "@/lib/demo/account";
import styles from "./ProfileMenu.module.css";
import { useDemoRole, setDemoRole } from "@/lib/activity-log";
import { useDismissable } from "@/lib/popups";
import { useExitAnimation } from "@/lib/motion";

const icon = { size: 18, strokeWidth: 1.6, "aria-hidden": true } as const;

/** Account menu behind the avatar. The profile card and the shortcuts open Account Settings. */
export function ProfileMenu() {
  const { account, update } = useAccount();
  const role = useDemoRole();
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const name = account.name || "Demo user";
  const close = () => setOpen(false);

  useDismissable(open, close, wrap);
  const menu = useRef<HTMLDivElement>(null);
  useExitAnimation(menu, open);
  useEffect(() => {
    if (open) wrap.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);

  function onKey(e: KeyboardEvent) {
    if (!open) return;
    const items = Array.from(wrap.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") { close(); trigger.current?.focus(); }
    else if (e.key === "Tab") close();
    else if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
  }

  return (
    <div className={styles.wrap} ref={wrap} onKeyDown={onKey}>
      <button ref={trigger} type="button" className={styles.avatar} aria-haspopup="menu" aria-expanded={open} aria-label={`Account menu for ${name}`} style={photoStyle(account.photo)} onClick={() => { setError(""); setOpen((v) => !v); }}>
        {initials(account.name)}
      </button>
      {open && (
        <div ref={menu} className={styles.menu} role="menu" aria-label="Account">
          <Link role="menuitem" className={styles.who} href="/account" onClick={close}>
            <span className={styles.photo} style={photoStyle(account.photo)} aria-hidden="true">{initials(account.name)}</span>
            <span className={styles.lines}>
              <strong>{name}</strong>
              <span>{account.email || "Review preview"}</span>
            </span>
          </Link>
          <div className={styles.group} role="group">
            <Link role="menuitem" className={styles.item} href="/account?section=profile" onClick={close}><UserRound {...icon} />Profile</Link>
            <Link role="menuitem" className={styles.item} href="/account?section=security" onClick={close}><Settings {...icon} />Account Settings</Link>
            <Link role="menuitem" className={styles.item} href="/account?section=appearance" onClick={close}><SlidersHorizontal {...icon} />Preferences</Link>
            <Link role="menuitem" className={styles.item} href="/settings" onClick={close}><Settings {...icon} />System Directory</Link>
          </div>
          <div className={styles.group} role="group">
            <Link role="menuitem" className={styles.item} href="/account?section=statistics" onClick={close}><ChartColumn {...icon} />My Statistics</Link>
            <Link role="menuitem" className={styles.item} href="/account?section=activity" onClick={close}><History {...icon} />Activity History</Link>
            <Link role="menuitem" className={styles.item} href="/account?section=help" onClick={close}><CircleHelp {...icon} />Help Center</Link>
          </div>
          <div className={styles.group} role="group" aria-label="Demonstration administration">
            <button type="button" role="menuitem" className={styles.item} onClick={() => { setDemoRole(role === "administrator" ? "employee" : "administrator"); close(); }}><ShieldCheck {...icon} />{role === "administrator" ? "Switch to demo employee" : "Switch to demo administrator"}</button>
            {role === "administrator" && <Link role="menuitem" className={styles.item} href="/administration/activity-logs" onClick={close}><History {...icon} />Activity Logs (demo)</Link>}
          </div>
          <div className={styles.group} role="group">
            <button type="button" role="menuitemcheckbox" aria-checked={!!account.darkMode} className={styles.item} onClick={() => setError(update({ darkMode: !account.darkMode }, `Dark mode turned ${account.darkMode ? "off" : "on"}`) ? "" : "Browser storage unavailable; preference not saved.")}>
              <Sun {...icon} />Dark Mode<span className={styles.toggle} aria-hidden="true" />
            </button>
          </div>
          {error && <p role="alert" className={styles.menuError}>{error}</p>}
          <div className={styles.divider} role="separator" />
          <Link role="menuitem" className={`${styles.item} ${styles.signOut}`} href="/login" onClick={() => { setDemoRole("employee"); close(); }}><LogOut {...icon} />Exit demo</Link>
        </div>
      )}
    </div>
  );
}
