import Link from "next/link";
import { Archive, ArchiveRestore, Check, CheckCircle2 } from "lucide-react";
import { formatDate, type Notice } from "./useNotices";
import styles from "./Notifications.module.css";

export function NoticeList({ items, isRead, onOpen, onRead, onArchive, onRestore, emptyTitle = "You\u2019re all caught up", emptyText }: {
  items: Notice[];
  isRead: (id: string) => boolean;
  onOpen: (n: Notice) => void;
  onRead: (id: string) => void;
  onArchive: (id: string) => void;
  /** Set on the archived list, where the only action is to bring an item back. */
  onRestore?: (id: string) => void;
  emptyTitle?: string;
  emptyText: string;
}) {
  if (!items.length) {
    return (
      <p className={styles.empty}>
        <CheckCircle2 size={28} aria-hidden="true" />
        <strong>{emptyTitle}</strong>
        {emptyText}
      </p>
    );
  }

  /* Unread first, otherwise in the order given. */
  const sorted = [...items].sort((a, b) => Number(isRead(a.id)) - Number(isRead(b.id)));

  return (
    <ul className={styles.list}>
      {sorted.map((n) => {
        const unread = !onRestore && !isRead(n.id);
        return (
          <li key={n.id} className={unread ? styles.unread : styles.read}>
            <Link href={n.href} className={styles.row} onClick={() => onOpen(n)}>
              <span className={styles.icon} data-tone={n.tone} aria-hidden="true"><n.icon size={16} /></span>
              <span className={styles.text}>
                <strong>{n.title}{unread && <span className={styles.srOnly}> (unread)</span>}</strong>
                <span>{n.text}</span>
                <small><time dateTime={n.date}>{formatDate(n.date)}</time> · {n.when}</small>
              </span>
            </Link>
            <span className={styles.actions}>
              {onRestore ? (
                <button type="button" aria-label={`Restore: ${n.title}`} title="Restore" onClick={() => onRestore(n.id)}><ArchiveRestore size={15} aria-hidden="true" /></button>
              ) : (
                <>
                  {unread && <button type="button" aria-label={`Mark as read: ${n.title}`} title="Mark as read" onClick={() => onRead(n.id)}><Check size={15} aria-hidden="true" /></button>}
                  <button type="button" aria-label={`Archive: ${n.title}`} title="Archive" onClick={() => onArchive(n.id)}><Archive size={15} aria-hidden="true" /></button>
                </>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
