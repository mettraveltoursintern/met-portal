"use client";
import { ChevronRight } from "lucide-react";
import styles from "./DetailsToggle.module.css";

/**
 * Inline disclosure for long text inside a table cell: the closed state already says what is inside
 * (e.g. "4 responsibilities" over "3 qualifications"); opening it shows each section as a short list.
 * Its clicks never reach the row, so opening it does not also open the row's record.
 */
export function DetailsToggle({ parts, sections }: { parts: string[]; sections: { title: string; items: string[] }[] }) {
  const filled = sections.filter((s) => s.items.length > 0);
  if (!filled.length) return <span className={styles.none}>Not written yet</span>;
  return (
    <details className={styles.toggle} onClick={(e) => e.stopPropagation()}>
      <summary className={styles.summary}>
        <ChevronRight size={14} className={styles.chev} aria-hidden="true" />
        <span className={styles.parts}>{parts.map((p) => <span key={p} className={styles.part}>{p}</span>)}</span>
      </summary>
      <div className={styles.panel}>
        {filled.map((s) => (
          <section key={s.title} className={styles.section}>
            <h4 className={styles.title}>{s.title}<span className={styles.count}>{s.items.length}</span></h4>
            <ul className={styles.list}>{s.items.map((v, i) => <li key={i}>{v}</li>)}</ul>
          </section>
        ))}
      </div>
    </details>
  );
}

/** Splits stored multi-line text into list items, ignoring blank lines. */
export const lines = (text: string | undefined) => (text ?? "").split("\n").map((v) => v.trim()).filter(Boolean);
