"use client";
import { useEffect } from "react";

/**
 * Lets a notification open one exact record: it stores the target, navigates,
 * and whichever component on that page owns the record opens it.
 */
let pending: { path: string; id: string } | null = null;
const listeners = new Set<() => void>();

export function requestFocus(path: string, id: string) {
  pending = { path, id };
  listeners.forEach((l) => l());
}

/** `consume: false` reacts (e.g. switches tab) but leaves the target for the record's owner. */
export function useFocusRecord(matches: (id: string) => boolean, onFocus: (id: string) => void, consume = true) {
  useEffect(() => {
    const check = () => {
      if (!pending || window.location.pathname !== pending.path || !matches(pending.id)) return;
      const { id } = pending;
      if (consume) pending = null;
      onFocus(id);
    };
    const timer = window.setTimeout(check, 0);
    listeners.add(check);
    return () => {
      window.clearTimeout(timer);
      listeners.delete(check);
    };
  });
}
