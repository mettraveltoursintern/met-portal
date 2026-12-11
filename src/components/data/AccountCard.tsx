"use client";
import {StatusBadge} from "@/components/data/StatusBadge";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { DemoRow } from "./DemoRegister";
import { Modal } from "@/components/ui/Modal";
import { safeExternalUrl } from "@/lib/demo/records";
import styles from "./AccountCard.module.css";
import { splitList } from "./RepeatableInput";
import { ProfileButtons, ProfileHero } from "./ProfileHero";

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
};

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function AccountCard({ row, onEdit }: { row: DemoRow; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const agreement = safeExternalUrl(row.source || "");
  const phones = splitList(row.phone);
  const emails = splitList(row.email);
  const contacts = splitList(row.contact).join(", ");
  const kind = [row.category, row.industry].filter((v, i, a) => v && a.indexOf(v) === i).join(" · ");

  return (
    <>
      <article
        className={styles.card}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-label={`${row.name} — view full details`}
        onClick={() => setOpen(true)}
        onKeyDown={e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <div className={styles.head}>
          <span className={styles.logo} aria-hidden="true">{initials(row.name)}</span>
          <div className={styles.headText}>
            <h3 className={styles.name}>{row.name}</h3>
            {kind && <p className={styles.kind}>{kind}</p>}
            <StatusBadge status={row.status} />
          </div>
          <ChevronRight size={18} className={styles.chevron} aria-hidden="true" />
        </div>
        <dl className={styles.key}>
          <div><dt>Contact</dt><dd>{contacts || "—"}</dd></div>
          <div><dt>Phone</dt><dd>{phones.length ? phones[0] + (phones.length > 1 ? ` +${phones.length - 1}` : "") : "—"}</dd></div>
        </dl>
      </article>

      {open && (
        <Modal
          title={row.name}
          onClose={() => setOpen(false)}
          size="sm"
          hero={<ProfileHero initials={initials(row.name)} name={row.name} badge={row.status} role={kind} bio={row.description} phone={row.phone} email={row.email} link={agreement} />}
          footer={<ProfileButtons email={row.email} onClose={() => setOpen(false)} onEdit={() => { setOpen(false); onEdit(); }} />}
        >
          <dl className={styles.details}>
            {row.relationship && <div className={styles.wide}><dt>Relationship</dt><dd>{row.relationship}</dd></div>}
            <div><dt>Contact person</dt><dd>{contacts || "—"}</dd></div>
            <div><dt>Work phone</dt><dd>{phones.length ? phones.map((p) => <a key={p} style={{ display: "block", width: "fit-content" }} href={"tel:" + p.replace(/[^\d+]/g, "")}>{p}</a>) : "—"}</dd></div>
            <div className={styles.wide}>
              <dt>Work email</dt>
              <dd>{emails.length ? emails.map((m) => isEmail(m) ? <a key={m} style={{ display: "block", width: "fit-content" }} href={"mailto:" + m}>{m}</a> : <span key={m} style={{ display: "block" }}>{m}</span>) : "—"}</dd>
            </div>
            <div className={styles.wide}>
              <dt>Agreement</dt>
              <dd>{agreement ? <a href={agreement} target="_blank" rel="noopener noreferrer">Open sample source</a> : "Not supplied"}</dd>
            </div>
          </dl>
        </Modal>
      )}
    </>
  );
}
