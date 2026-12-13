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
    // iPhones zoom into fields smaller than 16px. This stops that; pinch-zoom still works there.
    if (/iP(hone|ad|od)/.test(navigator.userAgent)) {
      const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
      if (viewport && !viewport.content.includes("maximum-scale")) viewport.content += ", maximum-scale=1";
    }
  }, []);
  useEffect(() => {
    let retry = 0;
    const sync = () => {
      window.clearTimeout(retry);
      document.querySelectorAll<HTMLInputElement>(SELECTOR).forEach((el) => {
        // Not hydrated yet (slow phones): come back shortly.
        if (!Object.keys(el).some((k) => k.startsWith("__reactProps"))) { retry = window.setTimeout(sync, 300); return; }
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
      window.clearTimeout(retry);
      mo.disconnect();
      cancelAnimationFrame(raf);
      ["input", "change", "focusin", "focusout", "click", "keyup"].forEach((t) => document.removeEventListener(t, queue, true));
    };
  }, []);
  return null;
}
