"use client";
import { useState } from "react";
import { CheckCheck } from "lucide-react";
import { CompactTabs } from "@/components/data/CompactNavigation";
import { Toolbar } from "@/components/data/Toolbar";
import { NoticeList } from "@/components/shell/NoticeList";
import { useNotices } from "@/components/shell/useNotices";
import { requestFocus } from "@/lib/focus";
import base from "@/components/data/OperationalDraft.module.css";
import styles from "@/components/shell/Notifications.module.css";

export default function Page() {
  const { notices, unread, isRead, markRead } = useNotices();
  const [tab, setTab] = useState("all");
  const [type, setType] = useState("");
  const [query, setQuery] = useState("");
  const shown = notices.filter((n) =>
    (tab === "all" || !isRead(n.id)) &&
    (!type || n.title === type) &&
    (n.title + " " + n.text).toLowerCase().includes(query.toLowerCase()));
  const types = Array.from(new Set(notices.map((n) => n.title))).sort();

  return (
    <div className={`${base.stack} ${styles.page}`}>
      <div className={base.header}>
        <div>
          <h1>Notifications</h1>
          <p>Items that need attention across the portal.</p>
        </div>
        <button type="button" className={base.primary} disabled={!unread} onClick={() => markRead(notices.map((n) => n.id))}><CheckCheck size={16} aria-hidden="true"/>Mark all as read</button>
      </div>
      <CompactTabs label="Read status" value={tab} onChange={setTab} items={[{ value: "all", label: "All", count: notices.length }, { value: "unread", label: "Unread", count: unread }]} />
      <Toolbar search={{ value: query, onChange: setQuery, placeholder: "Search notifications…" }}
        filters={[{ key: "type", label: "Type", value: type, onChange: setType, options: [{ value: "", label: "All types" }, ...types.map((t) => ({ value: t, label: t }))] }]} />
      <div className={styles.feed}>
        <NoticeList items={shown} isRead={isRead} onOpen={(n) => { markRead([n.id]); requestFocus(n.href, n.record); }}
          emptyText={tab === "unread" ? "No unread notifications." : "No notifications match."} />
      </div>
    </div>
  );
}
