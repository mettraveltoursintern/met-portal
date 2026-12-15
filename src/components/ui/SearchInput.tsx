"use client";
import { Search, X } from "lucide-react";
import styles from "./SearchInput.module.css";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/**
 * The search field shared by directory and table toolbars. Each page still owns
 * its own filtering logic; this is the field, its icon and a button to clear it.
 */
export function SearchInput({ value, onChange, placeholder, className = "" }: SearchInputProps) {
  return (
    <div className={`${styles.search} ${className}`}>
      <Search size={16} aria-hidden="true" />
      <input
        type="text"
        className={styles.field}
        placeholder={placeholder ?? "Search…"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" className={styles.clear} aria-label="Clear search" onClick={() => onChange("")}>
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
