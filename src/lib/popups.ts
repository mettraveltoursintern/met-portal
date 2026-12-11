"use client";
import { useEffect, useId, useRef, type RefObject } from "react";

const EVENT = "met:popup-open";

/**
 * Keeps menus and dropdowns exclusive: opening one closes any other, and a
 * click outside closes it. Does not rely on focus, which Safari does not move
 * to buttons on click.
 */
export function useDismissable(open: boolean, close: () => void, ...inside: RefObject<HTMLElement | null>[]) {
  const id = useId();
  const latest = useRef({ close, inside });
  useEffect(() => { latest.current = { close, inside }; });
  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new CustomEvent(EVENT, { detail: id }));
    const other = (e: Event) => { if ((e as CustomEvent).detail !== id) latest.current.close(); };
    const outside = (e: PointerEvent) => {
      if (!latest.current.inside.some((r) => r.current?.contains(e.target as Node))) latest.current.close();
    };
    window.addEventListener(EVENT, other);
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener(EVENT, other);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open, id]);
}
