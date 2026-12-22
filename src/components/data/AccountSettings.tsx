"use client";
import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Bell, CalendarDays, Camera, CheckCircle2, CircleHelp, Pencil, ChartColumn, Download, History, LogOut, Mail, Menu, Palette, ShieldCheck, UserRound, X, type LucideIcon } from "lucide-react";
import { Topbar } from "@/components/shell/Topbar";
import nav from "@/components/shell/MobileNav.module.css";
import crumb from "@/components/shell/Breadcrumb.module.css";
import metLogo from "@/assets/met-logo-transparent.png";
import { Select } from "@/components/ui/Select";
import { ImageUpload } from "@/components/data/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { DonutChart } from "@/components/data/DonutChart";
import { AccountCalendar } from "@/components/data/AccountCalendar";
import { useNotices } from "@/components/shell/useNotices";
import { initials, photoStyle, useAccount } from "@/lib/demo/account";
import { useHq } from "@/lib/demo/corporate";
import { useDepartments } from "@/lib/demo/master";
import { collectDemoAccountExport } from "@/lib/demo/account-export";
import { setDemoRole } from "@/lib/activity-log";
import styles from "./AccountSettings.module.css";

type Section = "profile" | "help" | "security" | "schedule" | "statistics" | "activity" | "notifications" | "appearance";

const GROUPS: { label: string; items: [Section, string, LucideIcon, string][] }[] = [
  { label: "Account", items: [
    ["profile", "Profile", UserRound, "Your details, employment and account."],
    ["security", "Security & Password", ShieldCheck, "Password and sign-in."],
  ] },
  { label: "Activity", items: [
    ["schedule", "Schedule", CalendarDays, "Shared fictional portal schedule; not an authenticated personal calendar."],
    ["statistics", "My Statistics", ChartColumn, "Sample portal-wide summaries; personal statistics need sign-in."],
    ["activity", "Activity History", History, "Recent changes made on this device."],
  ] },
  { label: "Preferences", items: [
    ["notifications", "Notifications", Bell, "What the portal tells you about."],
    ["appearance", "Appearance", Palette, "How the portal looks on this device."],
    ["help", "Help & Privacy", CircleHelp, "Answers, shortcuts, your data and who to contact."],
  ] },
];
const ALL = GROUPS.flatMap((g) => g.items);

const FAQ: [string, string][] = [
  ["How do I find a page?", "Type in the search bar at the top, or open a section in the sidebar."],
  ["How do I add or change a record?", "Use the Add button on the page. Click a table row or card to see its details, then choose Edit."],
  ["Where is my information saved?", "This portal is a review preview. What you enter is stored only in this browser, on this device."],
  ["Why can't my colleague see my changes?", "There is no shared server yet, so each browser keeps its own copy of the sample records."],
  ["How do I turn off animations or see more table rows?", "Open Appearance in Account Settings."],
];

const SHORTCUTS: [string, string][] = [
  ["Ctrl + K / ⌘ + K", "Open portal-wide Quick Search"],
  ["Esc", "Close a popup or menu"],
  ["Tab / Shift + Tab", "Move between fields and buttons"],
  ["Enter", "Open the focused item or choose an option"],
  ["↑ ↓", "Move through menus and dropdown options"],
  ["Home / End", "Jump to the first or last dropdown option"],
];

/** Export only the allowlisted demo account and its local history. */
function downloadData() {
  const data = collectDemoAccountExport((key) => localStorage.getItem(key));
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "met-demo-account-data.json";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const when = (iso: string) => new Date(iso).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
const Soon = ({ children = "Not available yet" }: { children?: string }) => <span className={styles.soon}>{children}</span>;

function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return <dl className={styles.facts}>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

/** A titled stretch of the page, set off by a hairline rather than a box. */
function Block({ title, hint, action, children }: { title: string; hint?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className={styles.block}>
      <div className={styles.panelHead}><div><h2>{title}</h2>{hint && <p>{hint}</p>}</div>{action}</div>
      {children}
    </section>
  );
}

function ProfileDetails() {
  const { account, update } = useAccount();
  const [departments] = useDepartments();
  const [draft, setDraft] = useState<typeof account | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const change = { name: draft.name.trim(), email: draft.email.trim(), department: draft.department };
    if (update(change, "Updated profile information")) { setDraft(null); setMessage({ ok: true, text: "Changes saved in this browser." }); }
    else setMessage({ ok: false, text: "Browser storage unavailable; changes not saved." });
  }

  const edit = () => { setDraft(account); setMessage(null); };
  return (
    <>
      <Block title="Personal information" action={<button type="button" className={styles.secondary} onClick={edit}><Pencil size={14} aria-hidden="true" />Edit profile</button>}>
        <Facts rows={[["Full name", account.name || "Not set"], ["Email address", account.email || "Not set"], ["Contact number", <Soon key="c" />]]} />
        <Feedback message={message} />
      </Block>
      <Block title="Employment information">
        <Facts rows={[["Department", account.department || "Not set"], ["Position", <Soon key="p" />], ["Account type / role", <Soon key="r">Not assigned yet</Soon>]]} />
      </Block>
      {draft && (
        <Modal title="Edit profile" subtitle="Fictional demo details only. These do not change employee records or access permissions." size="sm" onClose={() => setDraft(null)}>
          <form className={styles.form} onSubmit={submit}>
            <label>Full name<input value={draft.name} maxLength={80} autoComplete="name" placeholder="Demo user" autoFocus onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
            <label>Email address<input type="email" value={draft.email} maxLength={120} autoComplete="email" placeholder="Enter email address" onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></label>
            <label>Department
              <Select value={draft.department} onChange={(e) => setDraft({ ...draft, department: e.target.value })}>
                <option value="">Select department</option>
                {departments.filter((d) => d.active).map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
              </Select>
            </label>
            {message && !message.ok && <Feedback message={message} />}
            <div className={`${styles.actions} ${styles.formActions}`}>
              <button type="button" className={styles.secondary} onClick={() => setDraft(null)}>Cancel</button>
              <button type="submit" className={styles.primary}>Save changes</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Feedback({ message }: { message: { ok: boolean; text: string } | null }) {
  return (
    <p role="status" className={styles.feedback} data-ok={message?.ok}>
      {message && <>{message.ok && <CheckCircle2 size={15} aria-hidden="true" />}{message.text}</>}
    </p>
  );
}

function ProfileHero() {
  const { account, update } = useAccount();
  const [draft, setDraft] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function save(e: FormEvent) {
    e.preventDefault();
    if (draft === null) return;
    if (draft === (account.photo ?? "")) return setDraft(null);
    if (update({ photo: draft }, draft ? "Changed profile picture" : "Removed profile picture")) {
      setDraft(null);
      setMessage({ ok: true, text: draft ? "Picture updated." : "Picture removed." });
    } else setMessage({ ok: false, text: "Browser storage is full or unavailable; picture not saved." });
  }

  return (
    <header className={styles.hero}>
        <span className={styles.avatar} style={photoStyle(account.photo)} role="img" aria-label={account.photo ? "Your profile picture" : "Your initials"}>{initials(account.name)}</span>
        <div className={styles.identity}>
          <h2>{account.name || "Demo user"}</h2>
          <p>{account.email || "No email address yet"}</p>
          <ul className={styles.chips} aria-label="Account status">
            <li data-tone={account.department ? "brand" : undefined}>{account.department || "No department set"}</li>
            <li>Role not assigned</li>
            <li data-tone="teal">Review preview</li>
          </ul>
        </div>
        <div className={styles.heroActions}>
          <button type="button" className={styles.secondary} onClick={() => { setDraft(account.photo ?? ""); setMessage(null); }}><Camera size={14} aria-hidden="true" />Change picture</button>
        </div>
      <Feedback message={message} />
      {draft !== null && (
        <Modal title="Edit profile picture" subtitle="Use a fictional/sample image only. Kept in this browser." size="sm" onClose={() => setDraft(null)}>
          <form className={styles.form} onSubmit={save}>
            <ImageUpload label="Picture" value={draft} onChange={setDraft} />
            {message && !message.ok && <Feedback message={message} />}
            <div className={`${styles.actions} ${styles.formActions}`}>
              <button type="button" className={styles.secondary} onClick={() => setDraft(null)}>Cancel</button>
              <button type="submit" className={styles.primary}>Save picture</button>
            </div>
          </form>
        </Modal>
      )}
    </header>
  );
}

function ProfileSettings() {
  const { events } = useAccount();
  const changed = events.find((e) => /profile|personal/i.test(e.text));
  return (
    <>
      <ProfileHero />
      <ProfileDetails />
      <Block title="Account security" action={<Link className={styles.secondary} href="/account?section=security"><ShieldCheck size={14} aria-hidden="true" />Manage</Link>}>
        <Facts rows={[["Password", <Soon key="p">Not set up yet</Soon>], ["Sign-in", "Not signed in"]]} />
      </Block>
      <Block title="Account settings" action={<Link className={styles.secondary} href="/account?section=appearance"><Palette size={14} aria-hidden="true" />Appearance</Link>}>
        <Facts rows={[["Status", "Review preview"], ["Saved in", "This browser only"], ["Last profile change", changed ? when(changed.at) : "No changes yet"]]} />
      </Block>
    </>
  );
}

function HelpAndPrivacy() {
  const [hq] = useHq();
  const [exportError, setExportError] = useState("");
  const lines = (v = "") => v.split("\n").map((x) => x.trim()).filter(Boolean);
  const emails = lines(hq[0]?.emails);
  const phones = lines(hq[0]?.phones);
  return (
    <>
      <Block title="Your data" action={<button type="button" className={styles.secondary} onClick={() => { try { downloadData(); setExportError(""); } catch { setExportError("Browser storage unavailable; export not created."); } }}><Download size={15} aria-hidden="true" />Download my data</button>}>
      <p className={styles.text}>This export includes only the demo account profile, display preferences and local profile-change history. It excludes administrative activity logs, other portal records and attachments. This is a review preview; please do not enter real personal or client information.</p>
      {exportError && <p role="alert" className={styles.note}>{exportError}</p>}
      </Block>
      <Block title="Help center">
      <div className={styles.faq}>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </Block>
      <Block title="Keyboard shortcuts">
      <dl className={`${styles.facts} ${styles.narrow}`}>{SHORTCUTS.map(([k, d]) => <div key={k}><dt><kbd>{k}</kbd></dt><dd>{d}</dd></div>)}</dl>
      </Block>
      <Block title="Contact the office">
      <div className={styles.contact}>
        {phones.map((v) => <a key={v} href={`tel:${v.replace(/[^\d+]/g, "")}`}>{v}</a>)}
        {emails.map((v) => <a key={v} href={`mailto:${v}?subject=MET%20Executive%20OS%20support`}><Mail size={14} aria-hidden="true" />{v}</a>)}
      </div>
      </Block>
    </>
  );
}

function Security() {
  return (
    <Block title="Password" hint="Change how you sign in." action={<Soon />}>
      <p className={styles.text}>Sign-in isn&apos;t set up for this portal yet, so there is no password to change. The fields below are a placeholder and accept no input.</p>
      <fieldset className={styles.form} disabled>
        <label>Current password<input type="password" /></label>
        <label>New password<input type="password" /></label>
        <label>Confirm new password<input type="password" /></label>
        <div className={styles.actions}><button type="button" className={styles.primary}>Update password</button></div>
      </fieldset>
    </Block>
  );
}

function Statistics() {
  const { notices, unread } = useNotices();
  const kinds = [...notices.reduce((m, n) => m.set(n.title, (m.get(n.title) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  const most = kinds[0]?.[1] ?? 1;
  return (
    <>
      <Block title="Read and unread notifications" hint="Portal-wide figures from the sample records in this browser, not figures about you.">
        {notices.length ? (
          <div className={styles.chart}><DonutChart centerValue={String(notices.length)} centerLabel="total" formatValue={(s) => String(s.value)}
            segments={[{ label: "Unread", value: unread, color: "var(--brand)" }, { label: "Read", value: notices.length - unread, color: "var(--brand-aqua-teal)" }]} /></div>
        ) : <p className={styles.empty}>Nothing to chart yet.</p>}
      </Block>
      <Block title="Notifications by type">
        {kinds.length ? (
          <ul className={styles.bars}>{kinds.map(([k, n]) => <li key={k}><span>{k}</span><i aria-hidden="true"><b style={{ width: `${(n / most) * 100}%` }} /></i><strong>{n}</strong></li>)}</ul>
        ) : <p className={styles.empty}>Nothing to chart yet.</p>}
      </Block>
      <Block title="Your personal statistics" hint="Each of these needs sign-in before it can be counted.">
        {["Tasks you completed", "Records you added", "Your sign-ins"].map((label) => (
          <div key={label} className={styles.row}><div><strong>{label}</strong><small>Needs sign-in before it can be tracked.</small></div><Soon>Not tracked yet</Soon></div>
        ))}
      </Block>
    </>
  );
}

function useActivity() {
  const { events } = useAccount();
  return [...events].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 30);
}

function Trail({ items }: { items: { id: string; text: string; at: string }[] }) {
  return <ol className={styles.trail}>{items.map((e) => <li key={e.id}><span>{e.text}</span><time dateTime={e.at}>{when(e.at)}</time></li>)}</ol>;
}

function ActivityHistory() {
  const items = useActivity();
  return (
    <Block title="Recent profile and preference changes" hint="Local demo history only, not the restricted administrator Activity Logs.">
      {items.length ? <Trail items={items} /> : <p className={styles.empty}>No activity yet. Changes to your demo profile or preferences on this device will appear here.</p>}
    </Block>
  );
}

function NotificationSettings() {
  const { unread, notices, markRead } = useNotices();
  return (
    <>
      <Block title="Inbox" hint="What needs your attention.">
      <div className={styles.row}>
        <div><strong>Unread notifications</strong><small>{unread ? `${unread} waiting for you.` : "You're all caught up."}</small></div>
        <button type="button" className={styles.secondary} disabled={!unread} onClick={() => markRead(notices.map((n) => n.id))}>Mark all as read</button>
      </div>
      <div className={styles.row}><div><strong>All notifications</strong><small>Open the full list.</small></div><Link className={styles.secondary} href="/notifications">View</Link></div>
      </Block>
      <Block title="Delivery preferences" hint="How you would like to be told.">
      {[["Expiring permits and contracts", "Alerts before something lapses."], ["Approvals and leave requests", "When something waits for a decision."], ["Email summaries", "A digest sent to your work email."]].map(([title, hint]) => (
        <div key={title} className={styles.row}><div><strong>{title}</strong><small>{hint}</small></div><Soon /></div>
      ))}
      </Block>
    </>
  );
}

function Appearance() {
  const { account, update } = useAccount();
  const [error, setError] = useState("");
  const toggle = (key: "reduceMotion" | "compactTables" | "darkMode", label: string, on: boolean) => {
    setError(update({ [key]: on }, `${label} turned ${on ? "on" : "off"}`) ? "" : "Browser storage unavailable; changes not saved.");
  };
  return (
    <>
      <Block title="Theme">
      <label className={styles.row}><div><strong>Dark mode</strong><small>Easier on the eyes in low light. Printing stays light.</small></div>
        <input type="checkbox" role="switch" checked={!!account.darkMode} onChange={(e) => toggle("darkMode", "Dark mode", e.target.checked)} /></label>
      </Block>
      <Block title="Display" hint="Applied immediately on this device.">
      <label className={styles.row}><div><strong>Reduce motion</strong><small>Turn off page and popup animations.</small></div>
        <input type="checkbox" role="switch" checked={account.reduceMotion} onChange={(e) => toggle("reduceMotion", "Reduce motion", e.target.checked)} /></label>
      <label className={styles.row}><div><strong>Compact tables</strong><small>Show more rows with tighter spacing.</small></div>
        <input type="checkbox" role="switch" checked={account.compactTables} onChange={(e) => toggle("compactTables", "Compact tables", e.target.checked)} /></label>
      {error && <p role="alert" className={styles.note}>{error}</p>}
      </Block>
    </>
  );
}

const VIEWS: Record<Section, () => React.ReactNode> = {
  profile: ProfileSettings, help: HelpAndPrivacy, security: Security,
  schedule: AccountCalendar, statistics: Statistics, activity: ActivityHistory, notifications: NotificationSettings, appearance: Appearance,
};

/** Account Settings: its own sidebar, one section at a time, chosen by ?section=. */
export function AccountSettings() {
  const asked = useSearchParams().get("section");
  const [section, title, , hint] = ALL.find(([id]) => id === asked) ?? ALL[0];
  const View = VIEWS[section];
  const [drawer, setDrawer] = useState(false);
  useAccount(); // applies display preferences when the page is opened directly

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawer(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer]);

  return (
    <div className={styles.shell}>
      <button type="button" className={styles.scrim} data-open={drawer} aria-label="Close account sections" tabIndex={drawer ? 0 : -1} onClick={() => setDrawer(false)} />
      <nav className={styles.side} data-open={drawer} aria-label="Account settings">
        <div className={styles.brand}>
          <Image src={metLogo} alt="" aria-hidden="true" priority />
          <span><strong>MET Travel &amp; Tours</strong><small>Company Portal</small></span>
          <button type="button" className={styles.iconButton} aria-label="Close account sections" onClick={() => setDrawer(false)}><X size={18} /></button>
        </div>
        <div className={styles.links}>
          {GROUPS.map((g) => (
            <div key={g.label}>
              <p>{g.label}</p>
              {g.items.map(([id, label, Icon]) => (
                <Link key={id} href={`/account?section=${id}`} className={styles.link} aria-current={id === section ? "page" : undefined} onClick={() => setDrawer(false)}>
                  <Icon size={17} strokeWidth={1.7} aria-hidden="true" />{label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className={styles.bottom}>
          <Link href="/home" className={styles.link}><ArrowLeft size={17} strokeWidth={1.7} aria-hidden="true" />Back to Dashboard</Link>
          <Link href="/login" className={`${styles.link} ${styles.signOut}`} onClick={() => setDemoRole("employee")}><LogOut size={17} strokeWidth={1.7} aria-hidden="true" />Exit demo</Link>
        </div>
      </nav>
      <div className={styles.column}>
        <Topbar menu={<button type="button" className={nav.menuButton} aria-label="Open account sections" aria-expanded={drawer} onClick={() => setDrawer(true)}><Menu size={20} /></button>} />
        <main className={styles.main}>
          <p className={crumb.pill} style={{ marginBottom: 16 }}>
            <span className={crumb.pillGroup}>Account</span>
            <span className={crumb.pillSeparator}>/</span>
            <span className={crumb.pillPage}>{title}</span>
          </p>
          <div key={section} className={styles.content}>
            <header className={styles.heading}><h1>{title}</h1><p>{hint}</p></header>
            <View />
          </div>
        </main>
      </div>
    </div>
  );
}
