"use client";
import { useLayoutEffect, type RefObject } from "react";

/**
 * Exit animation for elements React removes immediately (popups, menus):
 * a non-interactive copy fades out where the original was. Works for every
 * way of closing without delaying any state change.
 */
export function animateExit(node: HTMLElement | null, parent?: HTMLElement | null) {
  if (!node || document.documentElement.hasAttribute("data-reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ghost = node.cloneNode(true) as HTMLElement;
  // Styles often depend on ancestors and roles, so the copy keeps both: otherwise
  // its fonts visibly change while it fades.
  const home = parent ?? node.parentElement;
  const scrolls = Array.from(node.querySelectorAll("*"), (el) => el.scrollTop);
  queueMicrotask(() => {
    if (node.isConnected) return; // still mounted (dev double-invoke or hidden route)
    ghost.classList.add("motion-leaving");
    ghost.setAttribute("aria-hidden", "true");
    ghost.inert = true;
    ghost.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    ghost.querySelectorAll('[role="dialog"]').forEach((el) => el.setAttribute("role", "presentation-dialog"));
    (home?.isConnected ? home : document.body).appendChild(ghost);
    ghost.querySelectorAll("*").forEach((el, i) => { if (scrolls[i]) el.scrollTop = scrolls[i]; });
    window.setTimeout(() => ghost.remove(), 320) // matches --motion-exit;
  });
}

/** Gives a conditionally rendered panel the same exit animation as popups. */
export function useExitAnimation(ref: RefObject<HTMLElement | null>, open: boolean) {
  useLayoutEffect(() => {
    const node = ref.current;
    if (!open || !node) return;
    const home = node.parentElement;
    return () => animateExit(node, home);
  }, [open, ref]);
}
