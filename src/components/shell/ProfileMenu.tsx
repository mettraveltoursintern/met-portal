"use client";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { CircleHelp, Download, Keyboard, LogOut, Mail, Settings, ShieldCheck, SlidersHorizontal, UserRound } from "lucide-react";
import { useHq } from "@/lib/demo/corporate";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useDemoRecords } from "@/lib/demo/records";
import { useDepartments } from "@/lib/demo/master";
import {useDemoRole,setDemoRole} from "@/lib/activity-log";
import styles from "./ProfileMenu.module.css";
import { useDismissable } from "@/lib/popups";
import { useExitAnimation } from "@/lib/motion";

type Account = { name: string; email: string; department: string; reduceMotion: boolean; compactTables: boolean };
const seed: Account[] = [{ name: "", email: "", department: "", reduceMotion: false, compactTables: false }];

const initials = (name: string) => name.trim().split(/\s+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "JD";

type Dialog = "profile" | "preferences" | "help" | "shortcuts" | "privacy";

const FAQ: [string, string][] = [
  ["How do I find a page?", "Type in the search bar at the top, or open a section in the sidebar."],
  ["How do I add or change a record?", "Use the Add button on the page. Click a table row or card to see its details, then choose Edit."],
  ["Where is my information saved?", "This portal is a review preview. What you enter is stored only in this browser, on this device."],
  ["Why can't my colleague see my changes?", "There is no shared server yet, so each browser keeps its own copy of the sample records."],
  ["How do I turn off animations or see more table rows?", "Open Preferences from this account menu."],
];

const SHORTCUTS: [string, string][] = [
  ["Ctrl + K / ⌘ + K", "Open portal-wide Quick Search"],
  ["Esc", "Close a popup or menu"],
  ["Tab / Shift + Tab", "Move between fields and buttons"],
  ["Enter", "Open the focused item or choose an option"],
  ["↑ ↓", "Move through menus and dropdown options"],
  ["Home / End", "Jump to the first or last dropdown option"],
];

/** Downloads everything this portal has saved in the browser. */
function downloadData() {
  const data: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)!;
    if (!key.startsWith("met-") || key==="met-demo-activity-log-v1") continue;
    try { data[key] = JSON.parse(localStorage.getItem(key)!); } catch { data[key] = localStorage.getItem(key); }
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "met-portal-data.json";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Account menu behind the avatar. Profile and preferences are stored in this browser only. */
export function ProfileMenu() {
  const role=useDemoRole();
  const [rows, save] = useDemoRecords<Account>("met-demo-account-v1", seed);
  const account = rows[0] ?? seed[0];
  const [departments] = useDepartments();
  const [hq] = useHq();
  const lines = (v = "") => v.split("\n").map((x) => x.trim()).filter(Boolean);
  const emails = lines(hq[0]?.emails);
  const phones = lines(hq[0]?.phones);
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [draft, setDraft] = useState(account);
  const [error, setError] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const name = account.name || "Demo user";

  useEffect(() => {
    document.documentElement.toggleAttribute("data-reduce-motion", account.reduceMotion);
    document.documentElement.toggleAttribute("data-compact-tables", account.compactTables);
  }, [account.reduceMotion, account.compactTables]);

  useDismissable(open, () => setOpen(false), wrap);
  const menu = useRef<HTMLDivElement>(null);
  useExitAnimation(menu, open);
  useEffect(() => {
    if (open) wrap.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);

  function onKey(e: KeyboardEvent) {
    if (!open) return;
    const items = Array.from(wrap.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
  }

  const show = (which: Dialog) => { setOpen(false); setDraft(account); setError(""); setDialog(which); };

  function saveProfile(e: FormEvent) {
    e.preventDefault();
    if (save([{ ...account, name: draft.name.trim(), email: draft.email.trim(), department: draft.department }])) setDialog(null);
    else setError("Browser storage unavailable; changes not saved.");
  }

  const toggle = (key: "reduceMotion" | "compactTables", value: boolean) => {
    if (!save([{ ...account, [key]: value }])) setError("Browser storage unavailable; changes not saved.");
  };

  return (
    <div className={styles.wrap} ref={wrap} onKeyDown={onKey}>
      <button ref={trigger} type="button" className={styles.avatar} aria-haspopup="menu" aria-expanded={open} aria-label={`Account menu for ${name}`} onClick={() => setOpen((v) => !v)}>
        {initials(account.name)}
      </button>
      {open && (
        <div ref={menu} className={styles.menu} role="menu" aria-label="Account">
          <div className={styles.who}>
            <strong>{name}</strong>
            <span>{account.email || "Not signed in · review preview"}</span>
          </div>
          <button type="button" role="menuitem" className={styles.item} onClick={() => show("profile")}><UserRound size={16} aria-hidden="true" />My Profile</button>
          <Link role="menuitem" className={styles.item} href="/settings" onClick={() => setOpen(false)}><Settings size={16} aria-hidden="true" />Account Settings</Link>
          <button type="button" role="menuitem" className={styles.item} onClick={() => show("preferences")}><SlidersHorizontal size={16} aria-hidden="true" />Preferences</button>
          <div className={styles.divider} role="separator" />
          <button type="button" role="menuitem" className={styles.item} onClick={()=>{setDemoRole(role==="administrator"?"employee":"administrator");setOpen(false);}}><ShieldCheck size={16}/> {role==="administrator"?"Switch to demo employee":"Switch to demo administrator"}</button>
          {role==="administrator"&&<Link role="menuitem" className={styles.item} href="/administration/activity-logs" onClick={()=>setOpen(false)}>Activity Logs (demo)</Link>}
          <div className={styles.divider} role="separator" />
          <button type="button" role="menuitem" className={styles.item} onClick={() => show("help")}><CircleHelp size={16} aria-hidden="true" />Help Center</button>
          <button type="button" role="menuitem" className={styles.item} onClick={() => show("shortcuts")}><Keyboard size={16} aria-hidden="true" />Keyboard Shortcuts</button>
          <button type="button" role="menuitem" className={styles.item} onClick={() => show("privacy")}><ShieldCheck size={16} aria-hidden="true" />Privacy &amp; Data</button>
          {emails[0] && <a role="menuitem" className={styles.item} href={`mailto:${emails[0]}?subject=MET%20Executive%20OS%20support`} onClick={() => setOpen(false)}><Mail size={16} aria-hidden="true" />Contact Support</a>}
          <div className={styles.divider} role="separator" />
          <Link role="menuitem" className={`${styles.item} ${styles.logout}`} href="/login" onClick={() => setOpen(false)}><LogOut size={16} aria-hidden="true" />Log Out</Link>
        </div>
      )}

      {dialog === "profile" && (
        <Modal title="My Profile" subtitle="Saved in this browser only." size="sm" onClose={() => setDialog(null)}>
          <form className={styles.form} onSubmit={saveProfile}>
            <label>Display name<input value={draft.name} maxLength={80} placeholder="Demo user" onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
            <label>Work email<input type="email" value={draft.email} maxLength={120} placeholder="you@metholiday.ph" onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></label>
            <label>Department
              <Select value={draft.department} onChange={(e) => setDraft({ ...draft, department: e.target.value })}>
                <option value="">Select department</option>
                {departments.filter((d) => d.active).map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
              </Select>
            </label>
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <div className={styles.actions}>
              <button type="button" className={styles.secondary} onClick={() => setDialog(null)}>Cancel</button>
              <button type="submit" className={styles.primary}>Save profile</button>
            </div>
          </form>
        </Modal>
      )}

      {dialog === "help" && (
        <Modal title="Help Center" subtitle="Quick answers about this portal." onClose={() => setDialog(null)}
          footer={<button type="button" className={styles.primary} onClick={() => setDialog(null)}>Done</button>}>
          <div className={styles.faq}>
            {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
          <div className={styles.contact}>
            <strong>Still need help? Contact the office</strong>
            {phones.map((v) => <a key={v} href={`tel:${v.replace(/[^\d+]/g, "")}`}>{v}</a>)}
            {emails.map((v) => <a key={v} href={`mailto:${v}`}>{v}</a>)}
          </div>
        </Modal>
      )}

      {dialog === "shortcuts" && (
        <Modal title="Keyboard Shortcuts" size="sm" onClose={() => setDialog(null)}
          footer={<button type="button" className={styles.primary} onClick={() => setDialog(null)}>Done</button>}>
          <dl className={styles.keys}>
            {SHORTCUTS.map(([k, d]) => <div key={k}><dt><kbd>{k}</kbd></dt><dd>{d}</dd></div>)}
          </dl>
        </Modal>
      )}

      {dialog === "privacy" && (
        <Modal title="Privacy & Data" size="sm" onClose={() => setDialog(null)}
          footer={<button type="button" className={styles.primary} onClick={() => setDialog(null)}>Done</button>}>
          <div className={styles.privacy}>
            <p>Records, profile details and preferences are saved only in this browser. Nothing you enter is sent to a MET server.</p>
            <p>This is a review preview, so please don&apos;t enter real personal or client information.</p>
            <button type="button" className={styles.secondary} onClick={downloadData}><Download size={15} aria-hidden="true" /> Download my data</button>
          </div>
        </Modal>
      )}

      {dialog === "preferences" && (
        <Modal title="Preferences" subtitle="Applied immediately on this device." size="sm" onClose={() => setDialog(null)}
          footer={<button type="button" className={styles.primary} onClick={() => setDialog(null)}>Done</button>}>
          <div className={styles.prefs}>
            <label><span><strong>Reduce motion</strong><small>Turn off page and popup animations.</small></span>
              <input type="checkbox" role="switch" checked={account.reduceMotion} onChange={(e) => toggle("reduceMotion", e.target.checked)} /></label>
            <label><span><strong>Compact tables</strong><small>Show more rows with tighter spacing.</small></span>
              <input type="checkbox" role="switch" checked={account.compactTables} onChange={(e) => toggle("compactTables", e.target.checked)} /></label>
            {error && <p role="alert" className={styles.error}>{error}</p>}
          </div>
        </Modal>
      )}
    </div>
  );
}
