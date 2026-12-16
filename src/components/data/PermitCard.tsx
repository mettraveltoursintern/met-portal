"use client";
import { Zoomable } from "./Zoomable";
import {StatusBadge} from "@/components/data/StatusBadge";
import { useState, type ReactNode } from "react";
import {logRecordView,recordActivity} from "@/lib/activity-log";
import { ChevronRight, FileText } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useFocusRecord } from "@/lib/focus";
import type { DemoRow } from "./DemoRegister";
import { safeExternalUrl } from "@/lib/demo/records";
import styles from "./PermitCard.module.css";

const DAY = 86400000;
const toTime = (iso: string) => Date.parse(iso + "T00:00:00Z");
const formatDate = (iso: string) =>
  iso ? new Date(toTime(iso)).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }) : "—";

function tone(status: string) {
  if (status === "Within validity period") return styles.ok;
  if (status === "Expiring soon") return styles.soon;
  if (status === "Expired") return styles.expired;
  return styles.neutral;
}

function remaining(expiry: string, asOf: string) {
  if (!expiry || !asOf) return "";
  const days = Math.round((toTime(expiry) - toTime(asOf)) / DAY);
  if (!Number.isFinite(days)) return "";
  if (days < 0) return `Expired ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} ago`;
  if (days === 0) return "Expires today";
  return `${days} day${days === 1 ? "" : "s"} remaining`;
}

export function PermitCard({ row, asOf, onEdit, onArchive, extra }: { row: DemoRow; asOf: string; onEdit: () => void; onArchive: () => void; extra?: ReactNode }) {
  // Library references have no issuer or validity dates, so they show module and version instead.
  const reference = row.origin === "library";
  const logModule = reference ? "Documents" : "Accreditations";
  const line = reference ? row.module : row.issuer;
  const meta = reference ? `Version ${row.version}` : row.expiry ? `Expires ${formatDate(row.expiry)}` : "No expiry entered";
  const [open, setOpen] = useState(false);
  const openDetails=()=>{logRecordView(logModule,row.id);setOpen(true);};
  useFocusRecord((id) => id === row.id, openDetails);
  const source = safeExternalUrl(row.source || "");
  const total = row.issued && row.expiry ? toTime(row.expiry) - toTime(row.issued) : 0;
  const progress = total > 0 && asOf ? Math.min(100, Math.max(0, ((toTime(asOf) - toTime(row.issued)) / total) * 100)) : null;
  const note = remaining(row.expiry, asOf);
  const preview = (large: boolean) =>
    row.photo ? (
      // eslint-disable-next-line @next/next/no-img-element
      large ? <Zoomable src={row.photo} alt={`${row.title} document`}><img src={row.photo} alt={`${row.title} document`} className={styles.previewLg} /></Zoomable> : <img src={row.photo} alt={`${row.title} document`} className={styles.thumb} />
    ) : (
      <div className={large ? styles.previewLg : styles.thumb} role="img" aria-label={`${row.title} — document preview pending`}>
        <FileText size={large ? 30 : 20} aria-hidden="true" />
        <span>Preview pending</span>
      </div>
    );

  return (
    <>
      <article
        className={`${styles.card} ${tone(row.status)}`}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-label={`${row.title} — view full details`}
        onClick={openDetails}
        onKeyDown={e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openDetails();
          }
        }}
      >
        <div className={styles.compact}>
          {preview(false)}
          <div className={styles.compactText}>
            <span className={styles.category}>{row.category || "Document"}</span>
            <h3 className={styles.title}>{row.title}</h3>
            <p className={styles.issuer}>{line}</p>
            <div className={styles.compactMeta}>
              <StatusBadge status={row.status} />
              <span className={styles.expiry}>{meta}</span>
            </div>
          </div>
          <ChevronRight size={18} className={styles.chevron} aria-hidden="true" />
        </div>
      </article>

      {open && (
        <Modal
          title={row.title}
          subtitle={reference ? `${row.module} · ${row.category}` : row.issuer ? `Issued by ${row.issuer}` : "Accreditation / permit details"}
          onClose={() => setOpen(false)}
          size="lg"
          footer={
            <>
              <button type="button" data-dismiss="" className={styles.ghost} onClick={() => setOpen(false)}>Close</button>
              {source && <a href={source} target="_blank" rel="noopener noreferrer" className={styles.ghostLink} onClick={()=>recordActivity({action:"Opened source",module:logModule,recordId:row.id})}>View document</a>}
              <button type="button" className={styles.ghost} onClick={() => { setOpen(false); onArchive(); }}>{row.archived ? "Restore" : "Archive"}</button>
              <button type="button" className={styles.primaryBtn} onClick={() => { setOpen(false); onEdit(); }}>Edit</button>
            </>
          }
        >
          <div className={`${styles.modalGrid} ${tone(row.status)}`}>
            <div className={styles.modalPreview}>{preview(true)}</div>
            <div className={styles.modalInfo}>
              <div className={styles.modalTop}>
                <span className={styles.category}>{row.category || "Document"}</span>
                <StatusBadge status={row.status} />
              </div>
              {(progress !== null || note) && (
                <div className={styles.validity}>
                  {progress !== null && (
                    <div className={styles.track} aria-hidden="true"><div className={styles.fill} style={{ width: `${progress}%` }} /></div>
                  )}
                  {note && <span className={styles.note}>{note}</span>}
                </div>
              )}
              <dl className={styles.details}>
                {reference ? (<>
                  <div><dt>Module</dt><dd>{row.module}</dd></div>
                  <div><dt>Document type</dt><dd>{row.category}</dd></div>
                  <div><dt>Custodian</dt><dd>{row.custodian || "Unassigned"}</dd></div>
                  <div><dt>Version</dt><dd>v{row.version}</dd></div>
                  <div><dt>Last updated</dt><dd>{row.updated ? new Date(row.updated).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" }) : "—"}</dd></div>
                  <div><dt>Document</dt><dd>{source ? <a href={source} target="_blank" rel="noopener noreferrer">Open source</a> : "No document linked"}</dd></div>
                </>) : (<>
                <div><dt>Issuing organization</dt><dd>{row.issuer || "—"}</dd></div>
                <div><dt>Reference no.</dt><dd>{row.reference || "—"}</dd></div>
                <div><dt>Date issued</dt><dd>{formatDate(row.issued)}</dd></div>
                <div><dt>Expiry date</dt><dd>{row.expiry ? formatDate(row.expiry) : "Not entered"}</dd></div>
                <div><dt>Custodian</dt><dd>{row.custodian || "Unassigned"}</dd></div>
                <div><dt>Document</dt><dd>{source ? <a href={source} target="_blank" rel="noopener noreferrer">Open source</a> : "No document linked"}</dd></div>
                {row.notes && <div className={styles.wide}><dt>Validity / renewal notes</dt><dd className={styles.notesText}>{row.notes}</dd></div>}
                </>)}
              </dl>
              {extra}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
