"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./DatePicker.css";

type Role = "start" | "end";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (v: string) => {
  const [y, m, d] = v.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (v: string, n: number) => {
  const d = parse(v);
  d.setDate(d.getDate() + n);
  return iso(d);
};

const dateInput = (t: EventTarget | null) =>
  t instanceof HTMLInputElement && t.type === "date" && !t.disabled && !t.readOnly ? t : null;

/** The other end of a range: the closest field carrying the opposite data-range. */
function partnerOf(input: HTMLInputElement) {
  const role = input.dataset.range as Role | undefined;
  if (!role) return null;
  const selector = `input[type="date"][data-range="${role === "start" ? "end" : "start"}"]`;
  for (let el = input.parentElement; el && el !== document.body; el = el.parentElement) {
    const found = el.querySelector<HTMLInputElement>(selector);
    if (found) return found;
    if (el.matches("form, [role=dialog], main")) break;
  }
  return null;
}

/* Focusing a date input by script can raise the system picker on phones. */
const focusField = (input: HTMLInputElement) => {
  if (matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });
};

/* The native setter plus an input event is what makes React's onChange run. */
function setValue(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** One calendar for every date field; the fields stay native inputs. */
export function DatePicker() {
  const [field, setField] = useState<HTMLInputElement | null>(null);
  const [partner, setPartner] = useState<HTMLInputElement | null>(null);
  const [value, setOwn] = useState("");
  const [other, setOther] = useState("");
  const [month, setMonth] = useState("");
  const [hover, setHover] = useState("");
  const [focusDay, setFocusDay] = useState("");
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const panel = useRef<HTMLDivElement>(null);
  const keyboard = useRef(false);

  const show = useCallback((input: HTMLInputElement, byKeyboard = false) => {
    const pair = partnerOf(input);
    const base = input.value || pair?.value || iso(new Date());
    keyboard.current = byKeyboard;
    setField(input);
    setPartner(pair);
    setOwn(input.value);
    setOther(pair?.value ?? "");
    setMonth(base.slice(0, 7));
    setFocusDay(base);
    setHover("");
  }, []);

  const close = useCallback((refocus = false) => {
    setField((current) => {
      if (refocus && current) focusField(current);
      return null;
    });
  }, []);

  useEffect(() => {
    let touch = { x: 0, y: 0 };
    const onClick = (e: MouseEvent) => {
      const input = dateInput(e.target);
      if (!input) return;
      e.preventDefault();
      show(input);
    };
    /* Phones open the system picker on touch, so the tap is taken over before that. */
    const onTouchStart = (e: TouchEvent) => { touch = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
    const onTouchEnd = (e: TouchEvent) => {
      const input = dateInput(e.target);
      const end = e.changedTouches[0];
      if (!input || Math.hypot(end.clientX - touch.x, end.clientY - touch.y) > 10) return;
      e.preventDefault();
      (document.activeElement as HTMLElement | null)?.blur();
      show(input);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      const input = dateInput(e.target);
      if (!input || !(e.key === " " || e.key === "F4" || (e.altKey && e.key === "ArrowDown"))) return;
      e.preventDefault();
      show(input, true);
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
    document.addEventListener("touchend", onTouchEnd, { capture: true, passive: false });
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("touchstart", onTouchStart, true);
      document.removeEventListener("touchend", onTouchEnd, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [show]);

  useEffect(() => {
    if (!field) return;
    const outside = (e: Event) => {
      if (!panel.current?.contains(e.target as Node) && e.target !== field) close();
    };
    const escape = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      /* Keeps the surrounding popup open. */
      e.preventDefault();
      e.stopPropagation();
      close(true);
    };
    const typed = () => {
      setOwn(field.value);
      setOther(partner?.value ?? "");
      if (field.value) setMonth(field.value.slice(0, 7));
    };
    const gone = new MutationObserver(() => { if (!field.isConnected) close(); });
    gone.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    window.addEventListener("keydown", escape, true);
    field.addEventListener("input", typed);
    return () => {
      gone.disconnect();
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("keydown", escape, true);
      field.removeEventListener("input", typed);
    };
  }, [field, partner, close]);

  useLayoutEffect(() => {
    if (!field) return;
    const place = () => {
      const el = panel.current;
      if (!el) return;
      const r = field.getBoundingClientRect();
      const { offsetWidth: w, offsetHeight: h } = el;
      const below = r.bottom + 6;
      const above = r.top - h - 6;
      const top = below + h <= innerHeight - 8 ? below : above >= 8 ? above : Math.max(8, innerHeight - h - 8);
      setPos({ top, left: Math.max(8, Math.min(r.left, innerWidth - w - 8)) });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [field, month]);

  useEffect(() => {
    if (field && keyboard.current) panel.current?.querySelector<HTMLElement>(`[data-day="${focusDay}"]`)?.focus();
  }, [field, focusDay, month]);

  if (!field) return null;

  const role = partner ? (field.dataset.range as Role) : undefined;
  const start = role === "end" ? other : value;
  const end = role === "start" ? other : role === "end" ? value : "";
  /* While hovering, preview the range as if the hovered day had been picked. */
  const preview = role && hover && (role === "end" ? start && !end && hover >= start : end && !value && hover <= end);
  const from = preview && role === "start" ? hover : start;
  const to = preview && role === "end" ? hover : end;

  const disabled = (day: string) =>
    Boolean((field.min && day < field.min && role !== "start") || (field.max && day > field.max));

  const pick = (day: string) => {
    if (!role || !partner) {
      setValue(field, day);
      close(true);
      return;
    }
    const first = role === "start" ? field : partner;
    const last = role === "start" ? partner : field;
    /* Picking an end before the start begins a new range from that day. */
    const restarts = role === "end" && start && day < start;
    const target = restarts ? first : field;
    setValue(target, day);
    if (target === first && last.value && last.value < day) setValue(last, "");
    const next = target === first ? last : first;
    if (next.value || next.readOnly || next.disabled) {
      close(true);
      return;
    }
    focusField(next);
    show(next, keyboard.current);
    setMonth(day.slice(0, 7));
    setFocusDay(day);
  };

  const shiftMonth = (n: number) => {
    const d = parse(`${month}-01`);
    d.setMonth(d.getMonth() + n);
    setMonth(iso(d).slice(0, 7));
    setFocusDay(iso(d));
  };

  const onGridKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    keyboard.current = true;
    const day = addDays(focusDay, step);
    setFocusDay(day);
    setMonth(day.slice(0, 7));
  };

  const [year, mm] = month.split("-").map(Number);
  const offset = new Date(year, mm - 1, 1).getDay();
  const count = new Date(year, mm, 0).getDate();
  const today = iso(new Date());
  const tabDay = focusDay.startsWith(month) ? focusDay : `${month}-01`;
  const years = Array.from({ length: 121 }, (_, i) => new Date().getFullYear() - 80 + i);

  return createPortal(
    <div ref={panel} className="metdp" role="dialog" aria-label="Choose date" data-datepicker="" style={pos}
      onClick={(e) => e.stopPropagation()}>
      <div className="metdp-head">
        <button type="button" className="metdp-nav" aria-label="Previous month" onClick={() => shiftMonth(-1)}><ChevronLeft size={16} aria-hidden="true" /></button>
        <select aria-label="Month" value={mm} onChange={(e) => setMonth(`${year}-${pad(Number(e.target.value))}`)}>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </select>
        <select aria-label="Year" value={year} onChange={(e) => setMonth(`${e.target.value}-${pad(mm)}`)}>
          {(years.includes(year) ? years : [year, ...years]).map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <button type="button" className="metdp-nav" aria-label="Next month" onClick={() => shiftMonth(1)}><ChevronRight size={16} aria-hidden="true" /></button>
      </div>
      {role && <p className="metdp-step">Select {role} date</p>}
      <div className="metdp-grid" onKeyDown={onGridKey} onMouseLeave={() => setHover("")}>
        {WEEKDAYS.map((d) => <span key={d} className="metdp-weekday">{d}</span>)}
        {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const day = `${month}-${pad(i + 1)}`;
          const isStart = role ? day === from : day === value;
          const isEnd = Boolean(role) && day === to;
          const spans = Boolean(role && from && to && from < to);
          const inside = spans && day > from && day < to;
          const cell = ["metdp-cell",
            spans && (inside || isStart || isEnd) && (preview ? "is-preview" : "is-range"),
            spans && isStart && "from", spans && isEnd && "to"].filter(Boolean).join(" ");
          const ghost = preview && (role === "end" ? isEnd : isStart);
          return (
            <span key={day} className={cell}>
              <button type="button" data-day={day} disabled={disabled(day)} tabIndex={day === tabDay ? 0 : -1}
                className={["metdp-day", (isStart || isEnd) && (ghost ? "ghost" : "selected"), day === today && "today"].filter(Boolean).join(" ")}
                aria-pressed={isStart || isEnd}
                aria-label={`${parse(day).toLocaleDateString("en-PH", { dateStyle: "long" })}${isStart && role ? ", start date" : isEnd ? ", end date" : ""}`}
                onMouseEnter={() => setHover(disabled(day) ? "" : day)}
                onFocus={() => { setHover(day); setFocusDay(day); }}
                onClick={() => pick(day)}>
                {i + 1}
              </button>
            </span>
          );
        })}
      </div>
      <div className="metdp-foot">
        {field.required ? <span /> : <button type="button" onClick={() => { setValue(field, ""); close(true); }}>Clear</button>}
        <button type="button" disabled={disabled(today)} onClick={() => pick(today)}>Today</button>
      </div>
    </div>,
    field.closest<HTMLElement>("[role=dialog]") ?? document.body,
  );
}
