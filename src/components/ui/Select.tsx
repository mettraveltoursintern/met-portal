"use client";
import { Children, Fragment, isValidElement, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import styles from "./Select.module.css";
import { useDismissable } from "@/lib/popups";
import { useExitAnimation } from "@/lib/motion";
import { selectPlaceholder } from "@/lib/placeholders";

interface Opt { value: string; label: string; disabled: boolean }

/** A dropdown with more options than this offers a search box. */
const SEARCH_FROM = 12;

function text(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  if (isValidElement(node)) return text((node.props as { children?: ReactNode }).children);
  return "";
}

function collect(children: ReactNode, out: Opt[] = []): Opt[] {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>;
    if (el.type === Fragment) collect(el.props.children, out);
    else if (el.type === "option") {
      const label = text(el.props.children);
      out.push({ value: el.props.value !== undefined ? String(el.props.value) : label, label, disabled: !!el.props.disabled });
    } else if (el.props.children) collect(el.props.children, out);
  });
  return out;
}

/**
 * MET dropdown. A drop-in replacement for a native <select> (same props and
 * <option> children, onChange receives { target: { value } }) that renders the
 * same trigger and menu everywhere: white rounded panel, soft shadow, pink
 * selected row. The menu is portalled so modals and scroll areas never clip it.
 */
export function Select({
  value,
  onChange,
  children,
  required,
  disabled,
  id,
  className,
  title,
  ...aria
}: {
  value: string | number;
  onChange?: (e: ChangeEvent<HTMLSelectElement>) => void;
  children: ReactNode;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  title?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-required"?: boolean | "true" | "false";
  "aria-describedby"?: string;
}) {
  const options = useMemo(() => collect(children), [children]);
  const current = String(value ?? "");
  const selected = options.find((o) => o.value === current) ?? (current === "" ? options[0] : undefined);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState<{ left: number; top: number; width: number; up: boolean } | null>(null);
  const [query, setQuery] = useState("");
  /* Long lists get a search box; short ones stay as quick to use as before. */
  const searchable = options.length > SEARCH_FROM;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);
  const trigger = useRef<HTMLButtonElement>(null);
  /* The words of the field label, to name the field in a bare "Select…". */
  const [fieldLabel, setFieldLabel] = useState("");
  useEffect(() => {
    const box = trigger.current?.closest("label");
    if (!box) return;
    const copy = box.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("button, select, small, svg, ul, p").forEach((n) => n.remove());
    setFieldLabel(copy.textContent?.trim() ?? "");
  }, []);
  const menu = useRef<HTMLUListElement>(null);
  const listId = useId();

  function place() {
    const r = trigger.current?.getBoundingClientRect();
    if (!r) return;
    const need = Math.min(300, options.length * 48 + 16);
    const up = window.innerHeight - r.bottom < need + 12 && r.top > window.innerHeight - r.bottom;
    const width = Math.min(Math.max(r.width, 260), 460, window.innerWidth - 24);
    const left = Math.max(12, Math.min(r.left, window.innerWidth - width - 12));
    setPos({ left, top: up ? r.top - 6 : r.bottom + 6, width, up });
  }

  function show() {
    if (disabled) return;
    const i = options.findIndex((o) => o.value === current);
    setQuery("");
    setActive(i >= 0 ? i : 0);
    place();
    setOpen(true);
  }

  function pick(o: Opt) {
    if (o.disabled) return;
    setOpen(false);
    trigger.current?.focus();
    if (o.value !== current) onChange?.({ target: { value: o.value }, currentTarget: { value: o.value } } as unknown as ChangeEvent<HTMLSelectElement>);
  }

  useLayoutEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>("[data-active='true']")?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  useExitAnimation(menu, open && !!pos);

  useDismissable(open, () => setOpen(false), trigger, menu);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e.target instanceof Node && menu.current?.contains(e.target)) return;
      setOpen(false);
    };
    const reflow = () => place();
    window.addEventListener("resize", reflow);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("resize", reflow);
      window.removeEventListener("scroll", close, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function onKey(e: KeyboardEvent) {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); show(); }
      return;
    }
    /* In the search box, letters and spaces are typed; the other keys still steer the list. */
    const typing = (e.target as HTMLElement).tagName === "INPUT";
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); trigger.current?.focus(); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(shown.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === "Home" && !typing) { e.preventDefault(); setActive(0); }
    else if (e.key === "End" && !typing) { e.preventDefault(); setActive(shown.length - 1); }
    else if (e.key === "Enter" || (e.key === " " && !typing)) { e.preventDefault(); const o = shown[active]; if (o) pick(o); }
    else if (e.key.length === 1 && !typing) {
      const i = shown.findIndex((o, n) => n > active && o.label.toLowerCase().startsWith(e.key.toLowerCase()));
      const j = i >= 0 ? i : shown.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
      if (j >= 0) setActive(j);
    }
  }

  // An empty-value option is a placeholder ("Select…") unless it is a filter default ("All …").
  const placeholder = selected !== undefined && selected.value === "" && !/^all\b/i.test(selected.label);

  return (
    <div className={`${styles.wrap} ${className || ""}`}>
      <button
        ref={trigger}
        id={id}
        type="button"
        title={title ?? (selected && selected.label.length > 28 ? selected.label : undefined)}
        disabled={disabled}
        className={styles.trigger}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={aria["aria-label"]}
        aria-invalid={aria["aria-invalid"]}
        aria-required={aria["aria-required"] ?? (required ? true : undefined)}
        aria-describedby={aria["aria-describedby"]}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
      >
        <span className={`${styles.value} ${placeholder ? styles.placeholder : ""}`}>{selected ? (placeholder ? selectPlaceholder(selected.label, fieldLabel) : selected.label) : current}</span>
        <ChevronDown size={14} aria-hidden="true" className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`} />
      </button>
      {/* Keeps native required-validation and form semantics. */}
      <select className={styles.native} tabIndex={-1} aria-hidden="true" required={required} value={current} onChange={() => {}} disabled={disabled}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        {selected === undefined && <option value={current}>{current}</option>}
      </select>
      {open && pos && typeof document !== "undefined" && createPortal(
        <ul
          ref={menu}
          id={listId}
          role="listbox"
          className={styles.menu}
          style={{ left: pos.left, width: pos.width, ...(pos.up ? { bottom: window.innerHeight - pos.top } : { top: pos.top }) }}
          onKeyDown={searchable ? onKey : undefined}
        >
          {searchable && (
            <li role="presentation" className={styles.searchRow}>
              <input type="search" autoFocus autoComplete="off" aria-label="Search options" aria-controls={listId} placeholder="Search…" value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }} />
            </li>
          )}
          {searchable && shown.length === 0 && <li role="presentation" className={styles.noMatch}>No matches</li>}
          {shown.map((o, i) => (
            <li
              key={o.value + i}
              role="option"
              aria-selected={o.value === current}
              aria-disabled={o.disabled || undefined}
              data-active={i === active}
              className={`${styles.item} ${o.value === current ? styles.itemSelected : ""} ${i === active ? styles.itemActive : ""}`}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(o)}
            >
              <span className={styles.itemText}>
              {(() => {
                // "Name · detail · detail" → bold name over a quiet detail line.
                const [head, ...rest] = o.label.split(" · ");
                return (
                  <>
                    <span className={styles.itemTitle}>{head || "—"}</span>
                    {rest.length > 0 && (
                      <span className={styles.itemSub}>
                        {rest.map((seg, k) => (
                          <span key={k} className={styles.seg}>{seg}{k < rest.length - 1 ? " ·" : ""} </span>
                        ))}
                      </span>
                    )}
                  </>
                );
              })()}
              </span>
              {o.value === current && <Check size={16} aria-hidden="true" className={styles.tick} />}
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </div>
  );
}
