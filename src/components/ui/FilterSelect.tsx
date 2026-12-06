import { Filter, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./FilterSelect.module.css";

interface FilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  children: ReactNode;
}

/**
 * Pill-shaped filter dropdown shared by directory/table toolbars — a
 * native <select> wrapped to look like a bordered filter pill (funnel
 * icon + chevron). Visual language only; each page keeps its own
 * filtering logic.
 */
export function FilterSelect({ value, onChange, label, children }: FilterSelectProps) {
  return (
    <label className={styles.filter}>
      <Filter size={13} aria-hidden="true" className={styles.icon} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={styles.select}
      >
        {children}
      </select>
      <ChevronDown size={13} aria-hidden="true" className={styles.chevron} />
    </label>
  );
}
