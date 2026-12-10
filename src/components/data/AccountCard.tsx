"use client";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { DemoRow } from "./DemoRegister";
import { Modal } from "@/components/ui/Modal";
import { safeExternalUrl } from "@/lib/demo/records";
import styles from "./AccountCard.module.css";

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
};

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function AccountCard({ row, onEdit }: { row: DemoRow; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const agreement = safeExternalUrl(row.source || "");
  const phoneHref = row.phone ? "tel:" + row.phone.replace(/[^\d+]/g, "") : "";
  const kind = [row.category, row.industry].filter((v, i, a) => v && a.indexOf(v) === i).join(" · ");
  const active = row.status === "active";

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
            <span className={`${styles.dot} ${active ? styles.dotActive : ""}`}>{row.status}</span>
          </div>
          <ChevronRight size={18} className={styles.chevron} aria-hidden="true" />
        </div>
        <dl className={styles.key}>
          <div><dt>Contact</dt><dd>{row.contact || "—"}</dd></div>
          <div><dt>Phone</dt><dd>{row.phone || "—"}</dd></div>
        </dl>
      </article>

      {open && (
        <Modal
          title={row.name}
          onClose={() => setOpen(false)}
          size="md"
          footer={
            <>
              <button type="button" className={styles.closeBtn} onClick={() => setOpen(false)}>Close</button>
              <button
                type="button"
                className={styles.editBtn}
                onClick={() => {
                  setOpen(false);
                  onEdit();
                }}
              >
                Edit
              </button>
            </>
          }
        >
          <div className={styles.modalHead}>
            <span className={styles.logoLg} aria-hidden="true">{initials(row.name)}</span>
            <div className={styles.headText}>
              {kind && <p className={styles.modalKind}>{kind}</p>}
              <span className={`${styles.status} ${active ? styles.active : ""}`}>{row.status}</span>
            </div>
          </div>
          <dl className={styles.details}>
            {row.relationship && <div className={styles.wide}><dt>Relationship</dt><dd>{row.relationship}</dd></div>}
            {row.description && <div className={styles.wide}><dt>About</dt><dd>{row.description}</dd></div>}
            <div><dt>Contact person</dt><dd>{row.contact || "—"}</dd></div>
            <div><dt>Work phone</dt><dd>{row.phone ? <a href={phoneHref}>{row.phone}</a> : "—"}</dd></div>
            <div className={styles.wide}>
              <dt>Work email</dt>
              <dd>{row.email ? (isEmail(row.email) ? <a href={"mailto:" + row.email}>{row.email}</a> : row.email) : "—"}</dd>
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
