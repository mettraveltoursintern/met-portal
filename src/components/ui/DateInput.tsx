"use client";
import { useEffect, useRef, useState, type InputHTMLAttributes } from "react";
import { formatDate, formatMonth, isIsoDate, isIsoMonth, parseDateText } from "@/lib/ui-format";

type ChangeLike = { target: { value: string }; currentTarget: { value: string } };

/**
 * A date field that reads and shows dates as "Dec 15, 2026" while the page keeps working
 * with the stored "2026-12-15". The calendar opens from the shared date picker, and
 * typing is accepted in any common form.
 */
export function DateInput({ value, onChange, kind = "date", placeholder, min, max, required, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "min" | "max"> & {
  value: string;
  onChange?: (e: ChangeLike) => void;
  kind?: "date" | "month";
  min?: string;
  max?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const isStored = kind === "month" ? isIsoMonth : isIsoDate;
  const show = kind === "month" ? formatMonth : formatDate;
  const shown = draft ?? (value ? show(value) : "");
  const emit = (v: string) => onChange?.({ target: { value: v }, currentTarget: { value: v } });

  /* The browser cannot check a range on a text field, so the message is set here. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const length = kind === "month" ? 7 : 10;
    const before = value && min && value.slice(0, length) < min.slice(0, length);
    const after = value && max && value.slice(0, length) > max.slice(0, length);
    el.setCustomValidity(before ? `Choose a date on or after ${show(min!)}.` : after ? `Choose a date on or before ${show(max!)}.` : "");
  }, [value, min, max, kind, show]);

  const commit = () => {
    if (draft === null) return;
    const text = draft.trim();
    setDraft(null);
    if (!text) { if (value) emit(""); return; }
    const parsed = parseDateText(text, kind);
    if (parsed && parsed !== value) emit(parsed);
  };

  return (
    <input
      {...rest}
      ref={ref}
      type="text"
      autoComplete="off"
      required={required}
      min={min}
      max={max}
      data-datefield={kind}
      data-iso={value}
      placeholder={placeholder ?? (kind === "month" ? "Select month" : "Select date")}
      value={shown}
      onChange={(e) => {
        const typed = e.target.value;
        /* The calendar writes the stored form; anything else is the person typing. */
        if (isStored(typed)) { setDraft(null); emit(typed); } else setDraft(typed);
      }}
      onBlur={(e) => { commit(); rest.onBlur?.(e); }}
      onKeyDown={(e) => { if (e.key === "Enter") commit(); rest.onKeyDown?.(e); }}
    />
  );
}
