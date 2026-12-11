"use client";
import { useEffect } from "react";

const SELECTOR = 'input[type="date"], input[type="time"], input[type="month"], input[type="datetime-local"]';

/**
 * Date / time inputs have no :placeholder-shown, so CSS can't tell an empty
 * one from a filled one. This tags them with data-empty so the stylesheet can
 * grey out empty pickers exactly like placeholder text.
 */
export function FieldStateSync() {
  useEffect(() => {
    const sync = () => {
      document.querySelectorAll<HTMLInputElement>(SELECTOR).forEach((el) => {
        const empty = el.value === "";
        if ((el.dataset.empty === "true") !== empty) el.dataset.empty = String(empty);
      });
    };
    let raf = 0;
    const started = performance.now();
    const queue = () => { if (performance.now() - started < 400) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); };
    const first = window.setTimeout(sync, 400);
    const mo = new MutationObserver(queue);
    mo.observe(document.body, { childList: true, subtree: true });
    ["input", "change", "focusin", "focusout", "click", "keyup"].forEach((t) => document.addEventListener(t, queue, true));
    return () => {
      window.clearTimeout(first);
      mo.disconnect();
      cancelAnimationFrame(raf);
      ["input", "change", "focusin", "focusout", "click", "keyup"].forEach((t) => document.removeEventListener(t, queue, true));
    };
  }, []);
  return null;
}
