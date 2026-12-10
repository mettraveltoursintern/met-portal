import styles from "./LeaveBalances.module.css";

const TYPES = [
  { key: "vacation", label: "Vacation" },
  { key: "sick", label: "Sick" },
  { key: "emergency", label: "Emergency" },
] as const;

const unit = (v: string) => (Number(v) === 1 ? "day" : "days");

/** Vacation / sick / emergency balances: label over a bold day count. */
export function LeaveBalances({ row, compact = false }: { row: Record<string, string>; compact?: boolean }) {
  if (compact) {
    return (
      <span className={styles.inline}>
        {TYPES.map((t) => (
          <span key={t.key} className={styles.inlineItem}>
            <span className={styles.inlineLabel}>{t.label}</span>
            <span className={styles.inlineNum}>{row[t.key] || "—"}</span>
          </span>
        ))}
      </span>
    );
  }
  return (
    <dl className={styles.grid} aria-label="Leave balances">
      {TYPES.map((t) => (
        <div key={t.key} className={styles.item}>
          <dt className={styles.label}>{t.label}</dt>
          <dd className={styles.value}>
            {row[t.key] ? (
              <>
                <span className={styles.num}>{row[t.key]}</span>
                <span className={styles.unit}>{unit(row[t.key])}</span>
              </>
            ) : (
              <span className={styles.none}>—</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
