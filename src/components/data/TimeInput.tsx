"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { formatTime, parseTimeText, type Clock } from "@/lib/ui-format";

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const pad = (n: number) => String(n).padStart(2, "0");

/** The time as the record keeps it: "8:05 AM" or, for 24-hour records, "08:05". */
function stored(clock: Clock, format: "12h" | "24h") {
  return format === "24h" ? `${pad(clock.hour)}:${pad(clock.minute)}` : `${clock.hour % 12 || 12}:${pad(clock.minute)} ${clock.hour < 12 ? "AM" : "PM"}`;
}

/**
 * A time field that shows "09:30 AM" and picks from Hour, Minute and AM/PM columns. Typing works
 * too. Text that is not a plain time stays as it is until it is replaced, so nothing saved is lost.
 */
export function TimeInput({ value, onChange, required, placeholder = "Select time", format = "12h", onFocus, disabled }: {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  format?: "12h" | "24h";
  onFocus?: () => void;
  disabled?: boolean;
}) {
  const clock = parseTimeText(value);
  const [open, setOpen] = useState<HTMLElement | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const shown = draft ?? (clock ? formatTime(clock) : value);

  const apply = useCallback((next: Clock) => onChange(stored(next, format)), [onChange, format]);
  /* Picking one column fills the others with a sensible start, so a time is always complete. */
  const pick = (part: "hour" | "minute" | "period", n: number) => {
    const base = clock ?? { hour: 0, minute: 0 };
    const pm = part === "period" ? n === 1 : base.hour >= 12;
    const h12 = part === "hour" ? n : base.hour % 12 || 12;
    apply({ hour: (h12 % 12) + (pm ? 12 : 0), minute: part === "minute" ? n : base.minute });
  };

  const commit = () => {
    if (draft === null) return;
    const text = draft.trim();
    setDraft(null);
    if (!text) { if (value) onChange(""); return; }
    const parsed = parseTimeText(text);
    if (parsed) apply(parsed);
  };

  const close = useCallback((refocus = false) => {
    setOpen(null);
    if (refocus) input.current?.focus({ preventScroll: true });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const field = input.current?.getBoundingClientRect();
      const box = panel.current;
      if (!field || !box) return;
      const { offsetWidth: w, offsetHeight: h } = box;
      const below = field.bottom + 6;
      const above = field.top - h - 6;
      const top = below + h <= innerHeight - 8 ? below : above >= 8 ? above : Math.max(8, innerHeight - h - 8);
      setPos({ top, left: Math.max(8, Math.min(field.left, innerWidth - w - 8)) });
    };
    place();
    /* The chosen values start in view. */
    panel.current?.querySelectorAll<HTMLElement>("[aria-selected=true]").forEach((el) => el.scrollIntoView({ block: "center" }));
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!panel.current?.contains(e.target as Node) && e.target !== input.current) close(); };
    const escape = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); } };
    document.addEventListener("pointerdown", outside, true);
    window.addEventListener("keydown", escape, true);
    return () => { document.removeEventListener("pointerdown", outside, true); window.removeEventListener("keydown", escape, true); };
  }, [open, close]);

  const move = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(e.currentTarget.parentElement?.querySelectorAll<HTMLElement>("button") ?? [])];
    const next = items[items.indexOf(e.currentTarget) + (e.key === "ArrowDown" ? 1 : -1)];
    next?.focus();
    next?.click();
  };

  const hour12 = clock ? clock.hour % 12 || 12 : null;
  const pm = clock ? clock.hour >= 12 : null;
  const column = (label: string, items: number[], selected: number | null, part: "hour" | "minute", text: (n: number) => string) => (
    <div className="mettp-col" role="listbox" aria-label={label}>
      <span className="mettp-head">{label}</span>
      <div className="mettp-list">
        {items.map((n) => (
          <button key={n} type="button" role="option" aria-selected={selected === n} tabIndex={selected === n || (selected === null && n === items[0]) ? 0 : -1}
            className={selected === n ? "selected" : undefined} onKeyDown={move} onClick={() => pick(part, n)}>{text(n)}</button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <input
        ref={input}
        type="text"
        data-timefield=""
        autoComplete="off"
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        value={shown}
        onFocus={onFocus}
        onClick={() => !disabled && setOpen(input.current?.closest<HTMLElement>("[role=dialog]") ?? document.body)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          else if (e.key === "F4" || (e.altKey && e.key === "ArrowDown")) { e.preventDefault(); setOpen(input.current?.closest<HTMLElement>("[role=dialog]") ?? document.body); }
        }}
      />
      {open && createPortal(
        <div ref={panel} className="mettp" role="dialog" aria-label="Choose time" data-datepicker="" style={pos} onClick={(e) => e.stopPropagation()}>
          <div className="mettp-cols">
            {column("Hour", HOURS, hour12, "hour", pad)}
            {column("Minute", MINUTES, clock ? clock.minute : null, "minute", pad)}
            <div className="mettp-col" role="listbox" aria-label="AM or PM">
              <span className="mettp-head">AM/PM</span>
              <div className="mettp-list mettp-period">
                {["AM", "PM"].map((label, i) => (
                  <button key={label} type="button" role="option" aria-selected={pm === (i === 1)} className={pm === (i === 1) ? "selected" : undefined} onClick={() => pick("period", i)}>{label}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="mettp-foot">
            {required ? <span /> : <button type="button" onClick={() => { onChange(""); close(true); }}>Clear</button>}
            <button type="button" onClick={() => close(true)}>Done</button>
          </div>
        </div>,
        open,
      )}
    </>
  );
}
