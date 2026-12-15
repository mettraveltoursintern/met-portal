"use client";
import { useState } from "react";
import styles from "./OperationalDraft.module.css";
import { DateInput } from "@/components/ui/DateInput";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n: string | number) => String(n).padStart(2, "0");
const iso = (month: string, day: string, year: string) => {
  const m = MONTHS.indexOf(month.slice(0, 3)) + 1;
  return m ? `${year}-${pad(m)}-${pad(day)}` : "";
};

/** Reads the text this field writes: "Nov 5, 2026", "Nov 1–7, 2026" or "Nov 28, 2026 – Dec 3, 2026". */
export function parseRange(text: string): [string, string] {
  const sameMonth = /^([A-Za-z]{3,}) (\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?, (\d{4})$/.exec(text.trim());
  if (sameMonth) {
    const [, month, first, last, year] = sameMonth;
    return [iso(month, first, year), iso(month, last || first, year)];
  }
  const across = /^([A-Za-z]{3,}) (\d{1,2})(?:, (\d{4}))?\s*[–-]\s*([A-Za-z]{3,}) (\d{1,2}), (\d{4})$/.exec(text.trim());
  if (across) return [iso(across[1], across[2], across[3] || across[6]), iso(across[4], across[5], across[6])];
  return ["", ""];
}

export function formatRange(start: string, end: string) {
  const [y1, m1, d1] = start.split("-").map(Number);
  const [y2, m2, d2] = end.split("-").map(Number);
  if (start === end) return `${MONTHS[m1 - 1]} ${d1}, ${y1}`;
  if (y1 === y2 && m1 === m2) return `${MONTHS[m1 - 1]} ${d1}–${d2}, ${y1}`;
  return `${MONTHS[m1 - 1]} ${d1}${y1 === y2 ? "" : `, ${y1}`} – ${MONTHS[m2 - 1]} ${d2}, ${y2}`;
}

/** Start and end pickers that save one readable period into a text field. */
export function DateRangeField({ label, required, value, onChange, className }: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState(() => ({ value, range: parseRange(value) }));
  /* The value can also be filled in from a quotation, so follow outside changes. */
  if (draft.value !== value) setDraft({ value, range: parseRange(value) });
  const [start, end] = draft.range;
  /* Text that is not a plain range is kept until new dates are picked. */
  const unread = Boolean(value) && !start;

  const set = (index: 0 | 1, date: string) => setDraft((old) => {
    const range: [string, string] = [...old.range];
    range[index] = date;
    const next = range[0] && range[1] && range[0] <= range[1] ? formatRange(range[0], range[1]) : "";
    if (next !== old.value) queueMicrotask(() => onChange(next));
    return { value: next, range };
  });
  const needed = Boolean(start || end) || (required && !unread);

  return (
    <div className={`${styles.period} ${className || ""}`} role="group" aria-label={label}>
      <span>{label}{required ? " *" : ""}</span>
      <div>
        <label>Start date<DateInput data-range="start" required={needed} value={start} onChange={(e) => set(0, e.target.value)} /></label>
        <label>End date<DateInput data-range="end" required={needed} min={start || undefined} value={end} onChange={(e) => set(1, e.target.value)} /></label>
      </div>
      {unread && <small className={styles.muted}>Currently “{value}”. Pick both dates to replace it.</small>}
    </div>
  );
}
