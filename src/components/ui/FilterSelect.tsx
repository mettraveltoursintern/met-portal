import { Select } from "./Select";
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
    <div className={styles.filter}>
      <Select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </Select>
    </div>
  );
}
