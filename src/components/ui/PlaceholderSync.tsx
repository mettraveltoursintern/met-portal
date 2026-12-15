"use client";
import { useEffect } from "react";
import { defaultPlaceholder } from "@/lib/placeholders";

const SKIP = 'input[type="checkbox"], input[type="radio"], input[type="file"], input[type="hidden"], input[type="range"], input[type="color"], input[type="submit"], input[type="button"], input[type="password"], input[type="search"]';

/** The label text of a field, without the field's own content. */
function labelOf(el: HTMLElement) {
  const wrapper = el.closest("label");
  const box = wrapper ?? (el.id ? document.querySelector(`label[for="${el.id}"]`) : null);
  if (box) {
    const copy = box.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("input, textarea, select, button, small, svg, [data-datepicker], ul, li, p").forEach((n) => n.remove());
    const text = copy.textContent?.trim();
    if (text) return text;
  }
  return el.getAttribute("aria-label") ?? "";
}

function fill(root: ParentNode) {
  root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach((el) => {
    const label = labelOf(el);
    if (el instanceof HTMLInputElement && (el.type === "number" || el.type === "text") && !el.dataset.adorn) {
      if (/%/.test(label)) el.dataset.adorn = "percent";
      else if (/\bPHP\b|₱/.test(label)) el.dataset.adorn = "php";
    }
    if (el.placeholder || el.matches(SKIP) || el.readOnly || el.closest("[data-datepicker]") || el.closest("[role=listbox]")) return;
    const kind = el instanceof HTMLTextAreaElement ? "textarea" : el.type;
    const text = defaultPlaceholder(kind, label);
    if (text) el.placeholder = text;
  });
}

/**
 * Gives every empty field a placeholder in the shared wording, wherever the form is built.
 * Fields that already carry their own example text are left alone.
 */
export function PlaceholderSync() {
  useEffect(() => {
    let frame = 0;
    const queued = new Set<Node>();
    const run = () => { frame = 0; queued.forEach((n) => { if (n.isConnected) fill(n.nodeType === 1 ? (n as Element).parentElement ?? document : document); }); queued.clear(); };
    const observer = new MutationObserver((records) => {
      records.forEach((r) => r.addedNodes.forEach((n) => { if (n.nodeType === 1) queued.add(n); }));
      if (queued.size && !frame) frame = requestAnimationFrame(run);
    });
    fill(document);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return null;
}
