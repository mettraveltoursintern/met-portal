"use client";
import { useEffect } from "react";
import { useDemoRecords } from "./records";

export type Account = { name: string; email: string; department: string; reduceMotion: boolean; compactTables: boolean; darkMode?: boolean; photo?: string };
export type AccountEvent = { id: string; text: string; at: string };

const seed: Account[] = [{ name: "", email: "", department: "", reduceMotion: false, compactTables: false }];
const noEvents: AccountEvent[] = [];

export const initials = (name: string) => name.trim().split(/\s+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "JD";

/** Fills an initials circle with the uploaded picture, when there is one. */
export const photoStyle = (photo?: string) => (photo ? { background: `center / cover no-repeat url("${photo}")`, color: "transparent" } : undefined);

/** The profile and display preferences kept in this browser, plus a log of changes to them. */
export function useAccount() {
  const [rows, save] = useDemoRecords<Account>("met-demo-account-v1", seed);
  const [events, saveEvents] = useDemoRecords<AccountEvent>("met-demo-account-activity-v1", noEvents);
  const account = rows[0] ?? seed[0];

  useEffect(() => {
    document.documentElement.toggleAttribute("data-reduce-motion", account.reduceMotion);
    document.documentElement.toggleAttribute("data-compact-tables", account.compactTables);
    if (account.darkMode) document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
  }, [account.reduceMotion, account.compactTables, account.darkMode]);

  /** Saves the change and notes it in the activity history. Returns false if the browser refuses. */
  function update(change: Partial<Account>, note: string) {
    if (!save([{ ...account, ...change }])) return false;
    saveEvents([{ id: crypto.randomUUID(), text: note, at: new Date().toISOString() }, ...events].slice(0, 50));
    return true;
  }

  return { account, events, update };
}
