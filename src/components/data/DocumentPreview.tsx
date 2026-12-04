import { Search, FileText } from "lucide-react";
import styles from "./DocumentPreview.module.css";

interface DocumentPreviewProps {
  title: string;
  description: string;
  actionLabel?: string;
}

/**
 * Project-card-style preview for a document/photo asset: thumbnail,
 * title, description, and an action button. The thumbnail area stands
 * in for an actual document/photo render until the real asset is
 * supplied and approved — see master brief 4.1 on not reproducing
 * unapproved or AI-generated brand imagery.
 */
export function DocumentPreview({
  title,
  description,
  actionLabel = "View details",
}: DocumentPreviewProps) {
  return (
    <article className={styles.card}>
      <div className={styles.thumb} role="img" aria-label={`${title} preview placeholder`}>
        <FileText size={30} aria-hidden="true" />
      </div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      <button type="button" className={styles.action} disabled>
        <Search size={15} aria-hidden="true" />
        {actionLabel}
      </button>
    </article>
  );
}
