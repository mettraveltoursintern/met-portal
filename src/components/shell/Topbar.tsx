import { Search, Bell, Settings } from "lucide-react";
import styles from "./Topbar.module.css";

/**
 * Frontend-only milestone: search, notifications, and the profile menu
 * have no backend behind them yet. The icon buttons are left clickable
 * (not `disabled`) so the shell feels interactive during review, but
 * they are no-ops — see master brief section 8: "If a feature is not
 * implemented, label it clearly...". Wire these up once there's a
 * backend to serve real, authorized results.
 */
export function Topbar() {
  return (
    <header className={styles.topbar}>
      <div className={styles.search} title="Global search is not wired up yet">
        <Search className="icon" size={16} aria-hidden="true" />
        <span>Search or filter tabs…</span>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.iconButton}
          aria-label="Notifications"
          title="Not implemented yet"
        >
          <Bell size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={styles.iconButton}
          aria-label="Settings"
          title="Not implemented yet"
        >
          <Settings size={18} aria-hidden="true" />
        </button>
        <div className={styles.avatar} aria-label="Signed-in user placeholder">
          JD
        </div>
      </div>
    </header>
  );
}
