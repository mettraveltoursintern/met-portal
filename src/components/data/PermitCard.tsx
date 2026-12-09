import { FileText } from "lucide-react";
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

export function PermitCard({ row, asOf, onEdit }: { row: DemoRow; asOf: string; onEdit: () => void }) {
  const source = safeExternalUrl(row.source || "");
  const total = row.issued && row.expiry ? toTime(row.expiry) - toTime(row.issued) : 0;
  const progress = total > 0 && asOf ? Math.min(100, Math.max(0, ((toTime(asOf) - toTime(row.issued)) / total) * 100)) : null;
  const note = remaining(row.expiry, asOf);
  return (
    <article className={`${styles.card} ${tone(row.status)}`}>
      <div className={styles.frame}>
        <div className={styles.head}>
          <div className={styles.preview} role="img" aria-label={`${row.title} — document preview pending`}>
            <FileText size={22} aria-hidden="true" />
            <span>Preview pending</span>
          </div>
          <div className={styles.headText}>
            <div className={styles.top}>
              <span className={styles.category}>{row.category || "Document"}</span>
              <span className={styles.status}>{row.status}</span>
            </div>
            <h3 className={styles.title}>{row.title}</h3>
            <p className={styles.issuer}>Issued by <strong>{row.issuer}</strong></p>
          </div>
        </div>
        <div className={styles.rule} aria-hidden="true" />
        <dl className={styles.details}>
          <div><dt>Reference no.</dt><dd>{row.reference || "—"}</dd></div>
          <div><dt>Custodian</dt><dd>{row.custodian || "Unassigned"}</dd></div>
          <div><dt>Issued</dt><dd>{formatDate(row.issued)}</dd></div>
          <div><dt>Expires</dt><dd>{row.expiry ? formatDate(row.expiry) : "Not entered"}</dd></div>
        </dl>
        {(progress !== null || note) && (
          <div className={styles.validity}>
            {progress !== null && (
              <div className={styles.track} aria-hidden="true">
                <div className={styles.fill} style={{ width: `${progress}%` }} />
              </div>
            )}
            {note && <span className={styles.note}>{note}</span>}
          </div>
        )}
        {row.notes && <p className={styles.notes}>{row.notes}</p>}
        <div className={styles.footer}>
          {source ? (
            <a href={source} target="_blank" rel="noopener noreferrer" className={styles.link}>View document</a>
          ) : (
            <span className={styles.muted}>No document linked</span>
          )}
          <button type="button" className={styles.edit} onClick={onEdit}>Edit</button>
        </div>
      </div>
    </article>
  );
}
