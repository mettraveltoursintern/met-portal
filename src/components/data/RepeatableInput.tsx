"use client";
import { Plus, X } from "lucide-react";
import styles from "./RepeatableInput.module.css";

export const splitList = (value = "") => value.split("\n").map((v) => v.trim()).filter(Boolean);
export const cleanList = (value = "") => splitList(value).join("\n");

/** Several values for one field, stored as one newline-separated string. */
export function RepeatableInput({ label, value, onChange, type = "text", required, placeholder, help }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "tel" | "email";
  required?: boolean;
  placeholder?: string;
  help?: string;
}) {
  const rows = value.split("\n");
  const set = (next: string[]) => onChange(next.join("\n"));
  return (
    <fieldset className={styles.field}>
      <legend>{label}{required ? " *" : ""}</legend>
      {rows.map((row, i) => (
        <div key={i} className={styles.row}>
          <input
            type={type}
            value={row}
            required={required && i === 0}
            placeholder={placeholder}
            aria-label={rows.length > 1 ? `${label} ${i + 1}` : label}
            autoFocus={i > 0 && i === rows.length - 1 && row === ""}
            onChange={(e) => set(rows.map((r, n) => (n === i ? e.target.value : r)))}
          />
          {rows.length > 1 && (
            <button type="button" className={styles.remove} aria-label={`Remove ${label} ${i + 1}`} onClick={() => set(rows.filter((_, n) => n !== i))}>
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      ))}
      <button type="button" className={styles.add} disabled={!rows[rows.length - 1].trim()} onClick={() => set([...rows, ""])}>
        <Plus size={14} aria-hidden="true" /> Add Another
      </button>
      {help && <small>{help}</small>}
    </fieldset>
  );
}
