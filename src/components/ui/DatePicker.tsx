"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./DatePicker.css";

type Role = "start" | "end";
type View = "days" | "months" | "years";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
/* Years are shown twelve at a time. */
const pageOf = (year: number) => year - (year % 12);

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
  t instanceof HTMLInputElement && (t.type === "date" || t.type === "month" || t.dataset.datefield) && !t.disabled && !t.readOnly ? t : null;
/* A date field keeps its stored date beside the text it shows; native fields keep it in the value. */
const isoOf = (el: HTMLInputElement) => el.dataset.iso ?? el.value;
const isMonth = (el: HTMLInputElement) => el.type === "month" || el.dataset.datefield === "month";

/** The other end of a range: the closest field carrying the opposite data-range. */
function partnerOf(input: HTMLInputElement) {
  const role = input.dataset.range as Role | undefined;
  if (!role) return null;
  const selector = `input[data-range="${role === "start" ? "end" : "start"}"]`;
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
  const [view, setView] = useState<View>("days");
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const panel = useRef<HTMLDivElement>(null);
  const keyboard = useRef(false);

  const show = useCallback((input: HTMLInputElement, byKeyboard = false) => {
    const pair = partnerOf(input);
    const monthly = isMonth(input);
    const own = isoOf(input);
    const base = own ? (monthly ? `${own}-01` : own) : (pair && isoOf(pair)) || iso(new Date());
    setView(monthly ? "months" : "days");
    keyboard.current = byKeyboard;
    setField(input);
    setPartner(pair);
    setOwn(own);
    setOther(pair ? isoOf(pair) : "");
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
      if (!input || !((e.key === " " && !input.dataset.datefield) || e.key === "F4" || (e.altKey && e.key === "ArrowDown"))) return;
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
      /* Text being typed is not a date yet; the stored form is what the calendar follows. */
      const own = /^\d{4}-\d{2}(-\d{2})?$/.test(field.value) ? field.value : isoOf(field);
      setOwn(own);
      setOther(partner ? isoOf(partner) : "");
      if (own) {
        setMonth(own.slice(0, 7));
        setFocusDay(own.length === 7 ? `${own}-01` : own);
      }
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
  }, [field, month, view]);

  useEffect(() => {
    if (field && keyboard.current) panel.current?.querySelector<HTMLElement>("[data-cursor]")?.focus({ preventScroll: true });
  }, [field, focusDay, month, view]);

  if (!field) return null;

  const role = partner ? (field.dataset.range as Role) : undefined;
  const start = role === "end" ? other : value;
  const end = role === "start" ? other : role === "end" ? value : "";
  /* While hovering, preview the range as if the hovered day had been picked. */
  const preview = role && hover && (role === "end" ? start && !end && hover >= start : end && !value && hover <= end);
  const from = preview && role === "start" ? hover : start;
  const to = preview && role === "end" ? hover : end;

  const monthly = isMonth(field);
  /* Works for a day, a month or a year: each is compared with the same length of the limit. */
  const disabled = (key: string) =>
    Boolean((field.min && key < field.min.slice(0, key.length) && role !== "start") || (field.max && key > field.max.slice(0, key.length)));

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
    if (target === first && isoOf(last) && isoOf(last) < day) setValue(last, "");
    const next = target === first ? last : first;
    if (isoOf(next) || next.readOnly || next.disabled) {
      close(true);
      return;
    }
    focusField(next);
    show(next, keyboard.current);
    setMonth(day.slice(0, 7));
    setFocusDay(day);
  };

  const [year, mm] = month.split("-").map(Number);
  const offset = new Date(year, mm - 1, 1).getDay();
  const count = new Date(year, mm, 0).getDate();
  const today = iso(new Date());
  const tabDay = focusDay.startsWith(month) ? focusDay : `${month}-01`;
  const page = pageOf(year);

  const goTo = (y: number, m: number) => {
    const d = new Date(y, m - 1, 1);
    setMonth(iso(d).slice(0, 7));
    setFocusDay(iso(d));
  };

  const step = (n: number) => goTo(view === "years" ? year + n * 12 : view === "months" ? year + n : year, view === "days" ? mm + n : mm);

  const openView = (next: View) => {
    /* The clicked control goes away, so focus moves into the new grid. */
    keyboard.current = true;
    setView(next);
  };

  const pickMonth = (m: number) => {
    if (!monthly) {
      goTo(year, m);
      openView("days");
      return;
    }
    setValue(field, `${year}-${pad(m)}`);
    close(true);
  };

  const onGridKey = (e: KeyboardEvent) => {
    const columns = view === "days" ? 7 : 3;
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[e.key];
    if (!move) return;
    e.preventDefault();
    keyboard.current = true;
    if (view === "days") {
      const day = addDays(focusDay, move);
      setFocusDay(day);
      setMonth(day.slice(0, 7));
    } else if (view === "months") goTo(year, mm + move);
    else goTo(year + move, mm);
  };

  const unit = view === "days" ? "month" : view === "months" ? "year" : "12 years";
  const chosen = value.slice(0, 7);

  return createPortal(
    <div ref={panel} className="metdp" role="dialog" aria-label={monthly ? "Choose month" : "Choose date"} data-datepicker="" style={pos}
      onClick={(e) => e.stopPropagation()}>
      <div className="metdp-head">
        <button type="button" className="metdp-nav" aria-label={`Previous ${unit}`} onClick={() => step(-1)}><ChevronLeft size={16} aria-hidden="true" /></button>
        <div className="metdp-title" aria-live="polite">
          {view === "days" && <button type="button" aria-label={`Choose month, ${MONTHS[mm - 1]}`} onClick={() => openView("months")}>{MONTHS[mm - 1]}</button>}
          {view !== "years" && <button type="button" aria-label={`Choose year, ${year}`} onClick={() => openView("years")}>{year}</button>}
          {view === "years" && <strong>{page}–{page + 11}</strong>}
        </div>
        <button type="button" className="metdp-nav" aria-label={`Next ${unit}`} onClick={() => step(1)}><ChevronRight size={16} aria-hidden="true" /></button>
      </div>
      {role && <p className="metdp-step">Select {role} date</p>}
      <div key={view} className="metdp-body" onKeyDown={onGridKey}>
        {view === "days" ? (
          <div className="metdp-grid" onMouseLeave={() => setHover("")}>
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
              <button type="button" data-day={day} data-cursor={day === tabDay ? "" : undefined} disabled={disabled(day)} tabIndex={day === tabDay ? 0 : -1}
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
        ) : (
          <div className="metdp-options">
            {(view === "months" ? MONTHS : Array.from({ length: 12 }, (_, i) => String(page + i))).map((name, i) => {
              const key = view === "months" ? `${year}-${pad(i + 1)}` : name;
              const current = view === "months" ? i + 1 === mm : Number(name) === year;
              const selected = monthly ? chosen.startsWith(key) : current;
              return (
                <button key={key} type="button" data-cursor={current ? "" : undefined} tabIndex={current ? 0 : -1} disabled={disabled(key)}
                  className={["metdp-option", selected && "selected", today.startsWith(key) && "today"].filter(Boolean).join(" ")}
                  aria-pressed={selected} aria-label={view === "months" ? `${name} ${year}` : name}
                  onClick={() => {
                    if (view === "months") pickMonth(i + 1);
                    else {
                      goTo(Number(name), mm);
                      openView("months");
                    }
                  }}>
                  {view === "months" ? name.slice(0, 3) : name}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="metdp-foot">
        {field.required ? <span /> : <button type="button" onClick={() => { setValue(field, ""); close(true); }}>Clear</button>}
        <button type="button" disabled={disabled(monthly ? today.slice(0, 7) : today)}
          onClick={() => {
            if (!monthly) return pick(today);
            setValue(field, today.slice(0, 7));
            close(true);
          }}>{monthly ? "This month" : "Today"}</button>
      </div>
    </div>,
    field.closest<HTMLElement>("[role=dialog]") ?? document.body,
  );
}
