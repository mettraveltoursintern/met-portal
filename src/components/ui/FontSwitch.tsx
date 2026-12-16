"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Inter, Lora } from "next/font/google";
import styles from "./FontSwitch.module.css";

/**
 * TEMPORARY: compare the old and new font styles. To remove, delete this file,
 * FontSwitch.module.css and <FontSwitch /> in app/layout.tsx.
 */
const inter = Inter({ variable: "--font-inter-old", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"] });
const KEY = "met-font-preview";
const CHANGED = "met-font-preview-change";
const LABELS = { old: "Old", new: "New", brand: "Lora" };

const watch = (changed: () => void) => {
  window.addEventListener(CHANGED, changed);
  window.addEventListener("storage", changed);
  return () => { window.removeEventListener(CHANGED, changed); window.removeEventListener("storage", changed); };
};
let fallback = "new"; // used when the browser blocks storage
const read = () => { try { return localStorage.getItem(KEY) ?? fallback; } catch { return fallback; } };
const choose = (value: string) => {
  fallback = value;
  try { localStorage.setItem(KEY, value); } catch {}
  window.dispatchEvent(new Event(CHANGED));
};

export function FontSwitch() {
  const font = useSyncExternalStore(watch, read, () => "new");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add(inter.variable, lora.variable);
    root.dataset.font = font;
  }, [font]);
  return (
    <div className={styles.switch} role="group" aria-label="Compare font styles">
      <button type="button" className={styles.toggle} aria-expanded={open} aria-label={open ? "Hide font options" : "Show font options"} onClick={() => setOpen((v) => !v)}>Aa</button>
      {open && <>
        <span>Font</span>
        {(["old", "new", "brand"] as const).map((value) => (
          <button key={value} type="button" aria-pressed={font === value} onClick={() => choose(value)}>{LABELS[value]}</button>
        ))}
      </>}
    </div>
  );
}
