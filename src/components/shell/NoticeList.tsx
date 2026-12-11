import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatDate, type Notice } from "./useNotices";
import styles from "./Notifications.module.css";

export function NoticeList({ items, isRead, onOpen, emptyText }: {
  items: Notice[];
  isRead: (id: string) => boolean;
  onOpen: (n: Notice) => void;
  emptyText: string;
}) {
  const sections = [
    { label: "New", items: items.filter((n) => !isRead(n.id)) },
    { label: "Earlier", items: items.filter((n) => isRead(n.id)) },
  ].filter((s) => s.items.length);

  if (!sections.length) {
    return (
      <p className={styles.empty}>
        <CheckCircle2 size={30} aria-hidden="true" />
        <strong>You&apos;re all caught up</strong>
        {emptyText}
      </p>
    );
  }

  return sections.map((section) => (
    <section key={section.label}>
      <h3>{section.label}</h3>
      <ul>
        {section.items.map((n) => (
          <li key={n.id}>
            <Link href={n.href} className={isRead(n.id) ? styles.read : styles.unread} onClick={() => onOpen(n)}>
              <span className={styles.icon} data-tone={n.tone} aria-hidden="true"><n.icon size={18} /></span>
              <span className={styles.text}>
                <strong>{n.title}</strong>
                <span>{n.text}</span>
                <small><time dateTime={n.date}>{formatDate(n.date)}</time> · {n.when}</small>
              </span>
              <span className={styles.dot} aria-label={isRead(n.id) ? undefined : "Unread"} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  ));
}
