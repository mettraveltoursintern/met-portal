import { FileText, Eye, Download } from "lucide-react";
import type { AccreditationDocument } from "@/lib/fixtures/accreditations";
import { Badge } from "@/components/ui/Badge";
import styles from "./CertificateCard.module.css";

const statusCopy: Record<
  AccreditationDocument["status"],
  { label: (date: string) => string; tone: "success" | "attention" | "neutral" }
> = {
  active: { label: (date) => `Valid until ${date}`, tone: "success" },
  expiring: { label: (date) => `Expires ${date}`, tone: "attention" },
  expired: { label: (date) => `Expired ${date}`, tone: "attention" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

interface CertificateCardProps {
  document: AccreditationDocument;
}

export function CertificateCard({ document }: CertificateCardProps) {
  const status = statusCopy[document.status];

  return (
    <article className={styles.card}>
      <div className={styles.thumb}>
        <FileText size={28} aria-hidden="true" />
      </div>
      <div className={styles.body}>
        <Badge tone={status.tone}>{status.label(formatDate(document.validUntil))}</Badge>
        <h3 className={styles.title}>{document.title}</h3>
        <p className={styles.meta}>
          {document.issuingBody} · {document.referenceNumber}
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.actionBtn} title="Not implemented yet">
            <Eye size={14} aria-hidden="true" />
            Preview
          </button>
          <button type="button" className={styles.actionBtn} title="Not implemented yet">
            <Download size={14} aria-hidden="true" />
            Download
          </button>
        </div>
      </div>
    </article>
  );
}
