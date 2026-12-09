import { Search } from "lucide-react";
import styles from "./SearchInput.module.css";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/**
 * Pill-shaped search field shared by directory/table toolbars. Visual
 * language only (rounded-full, icon, bordered) — each page still owns
 * its own filtering logic.
 */
export function SearchInput({ value, onChange, placeholder, className = "" }: SearchInputProps) {
  return (
    <div className={`${styles.search} ${className}`}>
      <Search size={15} aria-hidden="true" />
      <input
        type="text"
        className={styles.field}
        placeholder={placeholder ?? "Search…"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
