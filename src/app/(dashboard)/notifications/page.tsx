"use client";
import { useState } from "react";
import Link from "next/link";
import { Archive, ArchiveRestore, Check, CheckCheck, CheckCircle2, Search } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { formatDate, useNotices, type Notice } from "@/components/shell/useNotices";
import { manilaDate } from "@/lib/demo/corporate";
import { requestFocus } from "@/lib/focus";
import styles from "./page.module.css";

type Category = "alert" | "reminder" | "request";
const CATEGORY_LABEL: Record<Category, string> = { alert: "Alert", reminder: "Reminder", request: "Request" };
const TABS: ["all" | Category, string][] = [["all", "All"], ["alert", "Alerts"], ["reminder", "Reminders"], ["request", "Requests"]];
/* Already lapsed or short is an alert, about to lapse is a reminder, everything else waits on someone. */
const categoryOf = (n: Notice): Category => (n.tone === "red" ? "alert" : n.tone === "yellow" ? "reminder" : "request");

const ACTIONS: Record<string, string> = { permit: "View permit", rate: "Review rate", vendor: "Review contract", leave: "Review request", request: "Review request", booking: "View booking", stock: "Check stock" };
const actionFor = (n: Notice) => ACTIONS[n.id.split("-")[0]] ?? "View details";

/** By the date each item happened or falls due: records don't keep when they were raised. */
function grouped(items: Notice[]) {
  const today = manilaDate();
  const yesterday = new Date(Date.parse(today + "T00:00:00Z") - 86400000).toISOString().slice(0, 10);
  const byDate = [...items].sort((a, b) => a.date.localeCompare(b.date));
  return [
    { label: "Today", items: byDate.filter((n) => n.date === today) },
    { label: "Upcoming", items: byDate.filter((n) => n.date > today) },
    { label: "Yesterday", items: byDate.filter((n) => n.date === yesterday) },
    { label: "Earlier", items: byDate.filter((n) => n.date < yesterday).reverse() },
  ].filter((group) => group.items.length);
}

export default function Page() {
  const { notices, archived, unread, isRead, markRead, archive, restore } = useNotices();
  const [category, setCategory] = useState<"all" | Category>("all");
  const [show, setShow] = useState("all");
  const [type, setType] = useState("");
  const [query, setQuery] = useState("");

  const inArchive = show === "archived";
  const found = (inArchive ? archived : notices).filter((n) =>
    (show !== "unread" || !isRead(n.id)) &&
    (!type || n.title === type) &&
    (n.title + " " + n.text).toLowerCase().includes(query.toLowerCase()));
  const shown = found.filter((n) => category === "all" || categoryOf(n) === category);
  const types = Array.from(new Set([...notices, ...archived].map((n) => n.title))).sort();

  const open = (n: Notice) => { markRead([n.id]); requestFocus(n.href, n.record); };

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <div>
          <h1>Notifications</h1>
          <p>{unread ? `You have ${unread} new notification${unread === 1 ? "" : "s"}.` : "You're all caught up."}</p>
        </div>
        <button type="button" className={styles.markAll} disabled={!unread} onClick={() => markRead(notices.map((n) => n.id))}>
          <CheckCheck size={16} aria-hidden="true" />Mark all as read
        </button>
      </header>

      <div className={styles.controls}>
        <div className={styles.tabs} role="group" aria-label="Category">
          {TABS.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>
              {label} <span>{value === "all" ? found.length : found.filter((n) => categoryOf(n) === value).length}</span>
            </button>
          ))}
        </div>
        <label className={styles.search}>
          <Search size={16} aria-hidden="true" />
          <input type="search" placeholder="Search notifications…" aria-label="Search notifications" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <Select className={styles.select} aria-label="Show" value={show} onChange={(e) => setShow(e.target.value)}>
          <option value="all">Inbox</option>
          <option value="unread">Unread</option>
          <option value="archived">Archived</option>
        </Select>
        <Select className={styles.select} aria-label="Type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </Select>
      </div>

      {!shown.length && (
        <p className={styles.empty}>
          <CheckCircle2 size={28} aria-hidden="true" />
          <strong>{inArchive ? "Nothing archived here" : "Nothing to show"}</strong>
          {inArchive ? "Archived notifications will appear here." : show === "unread" ? "No unread notifications." : "No notifications match."}
        </p>
      )}

      {shown.length > 0 && grouped(shown).map((group) => (
        <section key={group.label} aria-label={group.label}>
          <h2>{group.label}</h2>
          <ul>
            {group.items.map((n) => {
              const unreadItem = !inArchive && !isRead(n.id);
              const kind = categoryOf(n);
              return (
                <li key={n.id} className={unreadItem ? styles.unread : undefined}>
                  <span className={styles.icon} data-tone={n.tone} aria-hidden="true"><n.icon size={18} /></span>
                  <div className={styles.body}>
                    <div className={styles.line}>
                      <h3><Link href={n.href} onClick={() => open(n)}>{n.title}</Link></h3>
                      <span className={styles.chip} data-kind={kind}>{CATEGORY_LABEL[kind]}</span>
                    </div>
                    <p>{n.text}</p>
                    <div className={styles.rowActions}>
                      <Link href={n.href} className={styles.primary} onClick={() => open(n)}>{actionFor(n)}</Link>
                      {unreadItem && <button type="button" onClick={() => markRead([n.id])}><Check size={14} aria-hidden="true" />Mark as read</button>}
                      {inArchive
                        ? <button type="button" onClick={() => restore(n.id)}><ArchiveRestore size={14} aria-hidden="true" />Restore</button>
                        : <button type="button" onClick={() => archive(n.id)}><Archive size={14} aria-hidden="true" />Archive</button>}
                    </div>
                  </div>
                  <div className={styles.when}>
                    {unreadItem && <span className={styles.dot} role="img" aria-label="Unread" />}
                    <time dateTime={n.date}>{formatDate(n.date)}</time>
                    <span>{n.when}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
