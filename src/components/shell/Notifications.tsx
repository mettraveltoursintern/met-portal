"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { Bell, X } from "lucide-react";
import { useDismissable } from "@/lib/popups";
import { useExitAnimation } from "@/lib/motion";
import { requestFocus } from "@/lib/focus";
import { useNotices, type Notice } from "./useNotices";
import { NoticeList } from "./NoticeList";
import styles from "./Notifications.module.css";

/** The bell and its dropdown. */
export function Notifications() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const wrap = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useDismissable(open, () => setOpen(false), wrap);
  useExitAnimation(panel, open);
  const { notices, unread, isRead, markRead } = useNotices();

  const openNotice = (n: Notice) => {
    markRead([n.id]);
    setOpen(false);
    requestFocus(n.href, n.record);
  };

  return (
    <div className={styles.wrap} ref={wrap} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
      <button type="button" className={styles.bell} aria-haspopup="dialog" aria-expanded={open} aria-label={unread ? `Notifications: ${unread} unread` : "Notifications"} onClick={() => setOpen((v) => !v)}>
        <Bell size={19} aria-hidden="true" />
        {unread > 0 && <span className={styles.count} aria-hidden="true">{unread > 99 ? "99+" : unread}</span>}
      </button>
      {open && (
        <div ref={panel} className={styles.panel} role="dialog" aria-label="Notifications">
          <div className={styles.head}>
            <strong>Notifications</strong>
            <button type="button" disabled={!unread} onClick={() => markRead(notices.map((n) => n.id))}>Mark all as read</button>
            <button type="button" className={styles.close} aria-label="Close notifications" onClick={() => setOpen(false)}><X size={18} aria-hidden="true" /></button>
          </div>
          <div className={styles.tabs}>
            {(["all", "unread"] as const).map((t) => (
              <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>
                {t === "all" ? "All" : "Unread"} <span>{t === "all" ? notices.length : unread}</span>
              </button>
            ))}
          </div>
          <div className={styles.scroll}>
            <NoticeList items={tab === "unread" ? notices.filter((n) => !isRead(n.id)) : notices} isRead={isRead} onOpen={openNotice}
              emptyText={tab === "unread" ? "No unread notifications." : "Nothing needs attention right now."} />
          </div>
          <Link href="/notifications" className={styles.seeAll} onClick={() => setOpen(false)}>See all notifications</Link>
        </div>
      )}
    </div>
  );
}
