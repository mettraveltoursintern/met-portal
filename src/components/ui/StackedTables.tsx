"use client";
import { useEffect } from "react";

/**
 * Presentation only. On phones a wide table is shown as stacked rows, and each
 * value needs its column name beside it. This copies the header text onto the
 * cells (data-label) so styles/responsive.css can display it. Tables that hold
 * form controls, and printed quotation pages, are left alone.
 */
export function StackedTables() {
  useEffect(() => {
    const sync = () => {
      document.querySelectorAll<HTMLTableElement>("main table, [role='dialog'] table").forEach((table) => {
        const heads = Array.from(table.tHead?.rows[0]?.cells ?? [], (h) => (h.textContent ?? "").trim());
        if (heads.length < 4 || table.closest("article") || table.querySelector("tbody input, tbody select, tbody textarea")) return;
        const kind = heads.length >= 8 ? "wide" : "normal";
        if (table.dataset.stack !== kind) table.dataset.stack = kind;
        Array.from(table.rows).forEach((row) => {
          if (row.parentElement === table.tHead) return;
          Array.from(row.cells).forEach((cell, i) => {
            const label = cell.colSpan > 1 || /^actions?$/i.test(heads[i] ?? "") ? "" : heads[i] ?? "";
            if (cell.dataset.label !== label) cell.dataset.label = label;
          });
        });
      });
    };
    let raf = 0;
    const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); };
    // Wait for hydration before touching server-rendered markup.
    let mo: MutationObserver | null = null;
    const first = window.setTimeout(() => {
      sync();
      mo = new MutationObserver(queue);
      mo.observe(document.body, { childList: true, subtree: true });
    }, 300);
    return () => {
      window.clearTimeout(first);
      mo?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
