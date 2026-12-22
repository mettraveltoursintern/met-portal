"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { ChevronRight, Maximize2, MoreHorizontal, Pencil, Trash2, TriangleAlert, UserPlus } from "lucide-react";
import { createPortal } from "react-dom";
import { useDismissable } from "@/lib/popups";
import metLogo from "@/assets/met-logo-transparent.png";
import { confirmDialog } from "@/components/ui/confirm";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { ids, useEmployees, useJobs } from "@/lib/demo/hr";
import { useDemoRecords } from "@/lib/demo/records";
import type { DemoRow } from "./DemoRegister";
import { StatusBadge } from "./StatusBadge";
import styles from "./OrgChart.module.css";
import details from "./RecordDetails.module.css";
import forms from "./OperationalDraft.module.css";
import menus from "./Toolbar.module.css";
import dialogs from "@/components/ui/confirm.module.css";

/** One position. A name of "MRF" marks a position still to be filled; `parent` is who it reports to. */
type Person = { id: string; name: string; position: string; department: string; parent: string; employee?: string };
/** A saved change or an added member. An empty department keeps following the employee record; `removed` hides an original position. */
type Edit = Omit<Person, "employee"> & { removed?: boolean };
/** A group beside a team that is not a single position. */
type Group = { label: string; tone: "brand" | "teal" };

const seat = (id: string, parent: string, name: string, position: string, department: string, employee?: string): Person => ({ id, parent, name, position, department, employee });

const SEED: Person[] = [
  seat("ceo", "", "Amirhossein Moghaddasi", "CEO", "Executive Management"),
  seat("coo", "ceo", "Fatemeh Moghaddasi", "COO", "Executive Management"),
  seat("hr", "coo", "Evangeline Garcia", "Head of HR and Admin", "HR & Admin", "garcia-e"),
  seat("finance", "coo", "Bobby Decena", "Finance", "Finance", "decena-b"),
  seat("operations", "coo", "Rizza Grace Narra", "MET Travel and Tours Corp.", "MET Travel and Tours Corp."),
  seat("quality", "coo", "Alvin Fadul", "Quality and Compliance", "Quality and Compliance"),
  seat("booking", "operations", "MRF", "Booking & Ticketing Supervisor", "Booking & Ticketing"),
  seat("airline", "booking", "MRF", "Airline Reservations & Ticketing Officer", "Booking & Ticketing"),
  seat("hotel", "booking", "MRF", "Hotel & Travel Reservations Officer", "Booking & Ticketing"),
  seat("visa", "booking", "MRF", "Visa & Travel Documentation Officer", "Booking & Ticketing"),
  seat("tours", "operations", "MRF", "Tours & Events Operations Supervisor", "Tours & Events"),
  seat("educational", "tours", "MRF", "Educational Tour Operations Officer", "Tours & Events"),
  seat("leisure", "tours", "MRF", "Corporate & Leisure Tour Operations Officer", "Tours & Events"),
  seat("coordinators", "tours", "MRF", "Tour Coordinators", "Tours & Events"),
  seat("transport", "operations", "MRF", "Ground Transport & Logistics Coordinator", "Ground Transport & Logistics"),
  seat("drivers", "transport", "MRF", "Dispatch and Drivers", "Ground Transport & Logistics"),
  seat("support", "operations", "MRF", "Operations Support Coordinator", "Operations Support"),
  seat("assistance", "support", "MRF", "Travel Assistance Officer", "Operations Support"),
  seat("documentation", "support", "MRF", "Trip Documentation & Reports Assistant", "Operations Support"),
  seat("sales", "operations", "Sales and Marketing Department", "Separate Division", "Sales and Marketing"),
];

const interns: Group = { label: "Interns", tone: "brand" };
const GROUPS: Record<string, Group[]> = {
  booking: [{ label: "Interns", tone: "teal" }],
  tours: [interns, { label: "External Service Partners", tone: "teal" }],
  transport: [interns, { label: "External Transport Providers", tone: "teal" }],
  support: [interns],
};

const NO_EDITS: Edit[] = [];

const vacant = (p: Person) => p.name === "MRF";
const isDivision = (p: Person) => p.id === "sales";
const title = (p: Person) => (vacant(p) ? p.position : p.name);
const person = (p: Person) => (vacant(p) ? `Vacant: ${p.position}` : `${p.name}, ${p.position}`);
const initials = (name: string) => name.split(" ").filter(Boolean).map((part) => part[0]).filter((_, i, all) => i === 0 || i === all.length - 1).join("");
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** The saved changes laid over the original chart, with employee record departments. */
function useChart() {
  const [edits, saveEdits] = useDemoRecords<Edit>("met-demo-org-chart-v1", NO_EDITS);
  const [records] = useEmployees();
  const original = (id: string) => SEED.some((base) => base.id === id);
  const merged: Person[] = [
    ...SEED.map((base) => {
      const edit = edits.find((e) => e.id === base.id);
      const record = records.find((r) => r.id === base.employee);
      return { ...base, ...edit, department: edit?.department || record?.department || base.department };
    }),
    ...edits.filter((e) => !original(e.id)),
  ].filter((p) => !edits.some((e) => e.id === p.id && e.removed));
  /* A manager that no longer exists leaves the position at the top rather than off the chart. */
  const people = merged.map((p) => (p.parent && !merged.some((m) => m.id === p.parent) ? { ...p, parent: "" } : p));
  const reportsOf = (id: string) => people.filter((p) => p.parent === id);
  const managerOf = (p: Person) => people.find((m) => m.id === p.parent);
  /** From the top of the chart down to the position itself. */
  const chainOf = (p: Person) => {
    const chain = [p];
    for (let next = managerOf(p); next && !chain.includes(next); next = managerOf(next)) chain.unshift(next);
    return chain;
  };
  /** A position as a saved change, keeping whatever department was already saved for it. */
  const asEdit = (p: Person, changes: Partial<Edit>): Edit => ({ id: p.id, name: p.name, position: p.position, parent: p.parent, department: edits.find((e) => e.id === p.id)?.department ?? "", ...changes });
  /**
   * Removes a position and moves its direct reports under `successor`. A successor who is
   * one of those reports first steps up into the removed position's place.
   */
  const remove = (p: Person, successor: string) => {
    const reports = reportsOf(p.id);
    const promoted = reports.some((report) => report.id === successor);
    const moved = reports.map((report) => asEdit(report, { parent: report.id === successor && promoted ? p.parent : successor }));
    const touched = new Set([p.id, ...moved.map((m) => m.id)]);
    return saveEdits([...edits.filter((e) => !touched.has(e.id)), ...moved, ...(original(p.id) ? [asEdit(p, { removed: true })] : [])]);
  };
  return { people, records, edits, saveEdits, reportsOf, managerOf, chainOf, remove };
}
type Chart = ReturnType<typeof useChart>;

/** Read-only view of the chart (with saved edits) for other pages, e.g. a job's reporting line. */
export function useOrgPositions() {
  const { people, managerOf, reportsOf, chainOf } = useChart();
  return { people, managerOf, reportsOf, chainOf, isVacant: vacant };
}
export type OrgPosition = Person;
type Open = (id: string) => void;

/** The contextual menu on a member. Portalled, so the scrolling chart never clips it. */
function MemberMenu({ label, className, onEdit, onRemove }: { label: string; className: string; onEdit: () => void; onRemove?: () => void }) {
  const [at, setAt] = useState<{ top: number; left: number } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const close = () => setAt(null);
  useDismissable(Boolean(at), close, trigger, menu);
  useEffect(() => {
    if (!at) return;
    menu.current?.querySelector("button")?.focus({ preventScroll: true });
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => { window.removeEventListener("resize", close); window.removeEventListener("scroll", close, true); };
  }, [at]);
  const open = () => {
    const box = trigger.current!.getBoundingClientRect();
    setAt({ top: Math.min(box.bottom + 6, window.innerHeight - 110), left: Math.max(12, Math.min(box.left, window.innerWidth - 192)) });
  };
  const run = (action: () => void) => { close(); action(); };
  return (
    <>
      <button ref={trigger} type="button" className={className} aria-label={`Actions for ${label}`} aria-haspopup="menu" aria-expanded={Boolean(at)} onClick={() => (at ? close() : open())}>
        <MoreHorizontal size={14} aria-hidden="true" />
      </button>
      {at && createPortal(
        <ul ref={menu} role="menu" className={menus.sortMenu} style={{ position: "fixed", ...at, minWidth: 180, zIndex: 200 }}
          onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); trigger.current?.focus(); } }}>
          <li role="none"><button type="button" role="menuitem" className={menus.sortItem} onClick={() => run(onEdit)}><Pencil size={14} aria-hidden="true" /> Edit</button></li>
          {onRemove && <li role="none"><button type="button" role="menuitem" className={`${menus.sortItem} ${styles.menuDanger}`} onClick={() => run(onRemove)}><Trash2 size={14} aria-hidden="true" /> Remove</button></li>}
        </ul>,
        document.body,
      )}
    </>
  );
}

/** Edit and remove, offered to administrators only. */
type Actions = { onEdit: (id: string) => void; onRemove: (id: string) => void } | undefined;

function Card({ p, chart, editing, onOpen }: { p: Person; chart: Chart; editing: boolean; onOpen: Open }) {
  const manager = chart.managerOf(p);
  const count = chart.reportsOf(p.id).length;
  /* The preview opens below when there is no room above inside the scrolling chart. */
  const place = (el: HTMLElement) => {
    const box = el.closest(`.${styles.scroll}`)?.getBoundingClientRect();
    el.dataset.below = String(Boolean(box) && el.getBoundingClientRect().top - box!.top < 180);
  };
  return (
    <button type="button" className={`${styles.card} ${editing ? styles.editable : ""}`} aria-label={`${person(p)}, ${p.department}. ${editing ? "Edit" : "View details"}`}
      onClick={() => onOpen(p.id)} onMouseEnter={(e) => place(e.currentTarget)} onFocus={(e) => place(e.currentTarget)}>
      <span className={styles.cardName}>{p.name}</span>
      <span className={styles.cardRole}>{p.position}</span>
      <span className={styles.tip} aria-hidden="true">
        <span className={styles.tipHead}>
          <span className={styles.avatar}>{vacant(p) ? <UserPlus size={15} /> : initials(p.name)}</span>
          <span className={styles.tipName}><strong>{vacant(p) ? "Vacant position" : p.name}</strong><span>{p.position}</span></span>
        </span>
        <span className={styles.tipFacts}>
          <span>{p.department}</span>
          {manager && <span>Reports to {title(manager)}</span>}
          {count > 0 && <span>{plural(count, "direct report")}</span>}
        </span>
        <span className={styles.tipMore}>{editing ? "Click to edit" : "Click for full details"}</span>
      </span>
    </button>
  );
}

/* Chart geometry, in unscaled pixels. */
const CARD = 150;
const COLUMN = CARD + 34;
const BAR = 40;
/** Room the logo needs above the chart. */
const LOGO = 115;
/** A team with side bars is at least this tall, so their labels fit. */
const BAR_MIN = 104;

type Spot = { x: number; y: number };
/** A box: its full height, and the middle of its name plate, where lines attach. */
type Size = { h: number; a: number };
const UNMEASURED: Size = { h: 44, a: 12 };
type Side = { key: string; group: Group; x: number; y: number; h: number };
/** A placed branch. `at` holds name plate middles; `top` and `bottom` bound everything in it. */
type Block = { at: Map<string, Spot>; bars: Side[]; top: number; bottom: number };

const shift = (block: Block, by: number): Block => ({
  at: new Map([...block.at].map(([id, spot]) => [id, { x: spot.x, y: spot.y + by }])),
  bars: block.bars.map((bar) => ({ ...bar, y: bar.y + by })),
  top: block.top + by,
  bottom: block.bottom + by,
});

/** One line out of the parent, a rounded bracket, one line into each report. */
function bracket(from: Spot, to: Spot[]) {
  const x = from.x + CARD;
  const trunk = x + 16;
  const ys = to.map((spot) => spot.y);
  const top = Math.min(from.y, ...ys);
  const bottom = Math.max(from.y, ...ys);
  const stubs = to.map((spot) => {
    const bend = Math.min(8, Math.abs(spot.y - from.y));
    const toward = spot.y < from.y ? bend : -bend;
    const end = spot.y === top || spot.y === bottom;
    return end && bend ? `M${trunk} ${spot.y + toward}Q${trunk} ${spot.y} ${trunk + 8} ${spot.y}H${spot.x}` : `M${trunk} ${spot.y}H${spot.x}`;
  }).join("");
  const low = top === from.y ? top : top + 8;
  const high = bottom === from.y ? bottom : bottom - 8;
  return `M${x} ${from.y}H${trunk}M${trunk} ${low}V${high}${stubs}`;
}

/**
 * Columns follow the reporting depth. Where only one of several reports leads a team, the
 * others sit tightly around it, so that team's size does not push them apart.
 */
function arrange(chart: Chart, person: Person, depth: number, size: (id: string) => Size, seen: Set<string>): Block {
  seen.add(person.id);
  const x = depth * COLUMN;
  const { h, a } = size(person.id);
  const reports = chart.reportsOf(person.id).filter((report) => !seen.has(report.id));
  const groups = GROUPS[person.id] ?? [];
  const leads = (id: string) => chart.reportsOf(id).length > 0 || Boolean(GROUPS[id]);
  const kids = reports.map((report) => arrange(chart, report, depth + 1, size, seen));
  const hubs = reports.map((report, i) => (leads(report.id) ? i : -1)).filter((i) => i >= 0);
  const placed: Block[] = [];

  if (hubs.length === 1 && reports.length > 1) {
    const hub = hubs[0];
    const centre = kids[hub].at.get(reports[hub].id)!.y;
    const own = size(reports[hub].id);
    placed[hub] = kids[hub];
    let edge = centre - own.a - 6;
    for (let i = hub - 1; i >= 0; i--) {
      placed[i] = shift(kids[i], edge - kids[i].bottom);
      edge = placed[i].top - 6;
    }
    edge = centre - own.a + own.h + 6;
    for (let i = hub + 1; i < kids.length; i++) {
      placed[i] = shift(kids[i], edge - kids[i].top);
      edge = placed[i].bottom + 6;
    }
  } else {
    let edge = 0;
    kids.forEach((kid, i) => {
      placed[i] = shift(kid, edge - kid.top);
      edge = placed[i].bottom + (leads(reports[i].id) ? 12 : 6);
    });
  }

  let top = placed.length ? Math.min(...placed.map((block) => block.top)) : 0;
  let bottom = placed.length ? Math.max(...placed.map((block) => block.bottom)) : h;
  if (groups.length && bottom - top < BAR_MIN) {
    const pad = (BAR_MIN - (bottom - top)) / 2;
    top -= pad;
    bottom += pad;
  }
  const spots = placed.map((block, i) => block.at.get(reports[i].id)!);
  const y = spots.length ? (spots[0].y + spots[spots.length - 1].y) / 2 : (top + bottom) / 2 - h / 2 + a;
  const at = new Map<string, Spot>([[person.id, { x, y }]]);
  placed.forEach((block) => block.at.forEach((spot, id) => at.set(id, spot)));
  const barsFrom = x + COLUMN + (reports.length ? CARD + 14 : 0);
  const bars = groups.map((group, i) => ({ key: `${person.id}-${group.label}`, group, x: barsFrom + i * (BAR + 8), y: top, h: bottom - top }));

  return {
    at,
    bars: [...placed.flatMap((block) => block.bars), ...bars],
    top: Math.min(top, y - a),
    bottom: Math.max(bottom, y - a + h),
  };
}

/** Left to right chart. Boxes size to their text; they are measured, then placed and joined. */
function Diagram({ chart, editing, onOpen, fit, actions }: { chart: Chart; editing: boolean; onOpen: Open; fit: boolean; actions: Actions }) {
  const scroll = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [heights, setHeights] = useState<Record<string, Size>>({});
  const [zoom, setZoom] = useState(1);

  const seen = new Set<string>();
  /* Each top position gets its own tree, stacked below the one before. */
  const roots = chart.people.filter((p) => !p.parent);
  const stacked = roots.reduce<Block[]>((done, root) => {
    const block = arrange(chart, root, 0, (id) => heights[id] ?? UNMEASURED, seen);
    const last = done[done.length - 1];
    const by = (last ? last.bottom + 16 : 0) - block.top;
    return [...done, shift(block, by)];
  }, []);
  /* The logo sits top left. Move the chart below it when a first column box, or its connector, would run underneath. */
  const placed = new Map(stacked.flatMap((tree) => [...tree.at]));
  const collides = chart.people.some((p) => {
    const spot = placed.get(p.id);
    if (!spot || spot.x > 0) return false;
    return [spot.y - (heights[p.id] ?? UNMEASURED).a, ...chart.reportsOf(p.id).map((report) => placed.get(report.id)?.y ?? LOGO)].some((y) => y < LOGO);
  });
  const trees = collides ? stacked.map((tree) => shift(tree, LOGO)) : stacked;
  const spots = new Map(trees.flatMap((tree) => [...tree.at]));
  const bars = trees.flatMap((tree) => tree.bars);
  const width = Math.max(...[...spots.values()].map((spot) => spot.x + CARD), ...bars.map((bar) => bar.x + BAR)) + 8;
  const tall = trees.length ? trees[trees.length - 1].bottom : 0;
  /* Connectors are drawn from the final positions, so they always meet their boxes. */
  const lines = chart.people.flatMap((p) => {
    const from = spots.get(p.id);
    if (!from) return [];
    const to = chart.reportsOf(p.id).flatMap((report) => spots.get(report.id) ?? []).sort((a, b) => a.y - b.y);
    const side = bars.filter((bar) => GROUPS[p.id]?.some((group) => bar.key === `${p.id}-${group.label}`));
    /* Side bars are joined from the last box on each row, so no line runs across a box. */
    const ends = side.length ? (to.length ? to : [from]) : [];
    return [
      to.length ? bracket(from, to) : "",
      ...ends.map((spot) => `M${spot.x + CARD} ${spot.y}H${side[0].x}`),
      ...side.slice(1).map((bar) => `M${bar.x - 8} ${from.y}H${bar.x}`),
    ];
  }).join("");

  useEffect(() => {
    const box = scroll.current;
    const content = stage.current;
    if (!box || !content) return;
    const measure = () => {
      const next: Record<string, Size> = {};
      content.querySelectorAll<HTMLElement>("[data-node]").forEach((el) => {
        const plate = el.querySelector<HTMLElement>(`.${styles.cardName}`);
        next[el.dataset.node!] = { h: el.offsetHeight, a: plate ? plate.offsetTop + plate.offsetHeight / 2 : el.offsetHeight / 2 };
      });
      setHeights((old) => (Object.keys(next).every((id) => old[id]?.h === next[id].h && old[id]?.a === next[id].a) ? old : next));
      /* The page view shrinks to its width; the enlarged view grows to fill it. Past the limits it scrolls. */
      if (box.clientWidth) {
        const ratio = (box.clientWidth - 8) / width;
        setZoom(fit ? Math.max(0.8, Math.min(1, ratio)) : Math.max(1, Math.min(1.5, ratio)));
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    content.querySelectorAll("[data-node]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [fit, width, chart.edits]);

  return (
    <div ref={scroll} className={styles.scroll}>
      <div ref={stage} className={styles.stage} role="group" aria-label="MET Travel & Tours organizational chart" style={{ width, height: tall, zoom }}>
        <svg className={styles.lines} width={width} height={tall} aria-hidden="true">
          <path d={lines} />
        </svg>
        <Image src={metLogo} alt="" className={styles.chartLogo} />
        {chart.people.map((p) => {
          const spot = spots.get(p.id);
          return spot && (
            <div key={p.id} data-node={p.id} className={styles.place} style={{ left: spot.x, top: spot.y - (heights[p.id] ?? UNMEASURED).a, width: CARD }}>
              <Card p={p} chart={chart} editing={editing} onOpen={onOpen} />
              {actions && <MemberMenu label={person(p)} className={`${styles.more} ${editing ? styles.moreShown : ""}`} onEdit={() => actions.onEdit(p.id)} onRemove={chart.people.length > 1 ? () => actions.onRemove(p.id) : undefined} />}
            </div>
          );
        })}
        {bars.map((bar) => (
          <span key={bar.key} className={`${styles.bar} ${styles[`${bar.group.tone}Fill`]}`} style={{ left: bar.x, top: bar.y, width: BAR, height: bar.h }}>
            <span>{bar.group.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** The same structure for phones: top to bottom, indented by reporting line. */
function List({ chart, editing, onOpen, actions }: { chart: Chart; editing: boolean; onOpen: Open; actions: Actions }) {
  const branch = (p: Person): ReactNode => {
    const reports = chart.reportsOf(p.id);
    const groups = GROUPS[p.id] ?? [];
    return (
      <li key={p.id}>
        <button type="button" className={styles.seat} aria-label={`${person(p)}, ${p.department}. ${editing ? "Edit" : "View details"}`} onClick={() => onOpen(p.id)}>
          <strong>{p.name}</strong><span>{p.position}</span>
        </button>
        {actions && <MemberMenu label={person(p)} className={styles.seatMore} onEdit={() => actions.onEdit(p.id)} onRemove={chart.people.length > 1 ? () => actions.onRemove(p.id) : undefined} />}
        {(reports.length > 0 || groups.length > 0) && (
          <ul>
            {reports.map(branch)}
            {groups.length > 0 && <li className={styles.groups}>{groups.map((group) => <span key={group.label} className={styles[`${group.tone}Fill`]}>{group.label}</span>)}</li>}
          </ul>
        )}
      </li>
    );
  };
  return (
    <div className={styles.list}>
      <Image src={metLogo} alt="MET Travel & Tours" className={styles.logo} />
      <ul className={styles.roots}>{chart.people.filter((p) => !p.parent).map(branch)}</ul>
    </div>
  );
}

const Item = ({ label, value, wide }: { label: string; value: string; wide?: boolean }) => <div className={`${details.item} ${wide ? details.wide : ""}`}><dt>{label}</dt><dd>{value}</dd></div>;

/**
 * Work details only. Personal information and compliance documents are never
 * rendered here: the portal has no sign-in yet, so they cannot be restricted.
 */
function Details({ p, chart, record, job, onOpen, onEdit, onClose }: { p: Person; chart: Chart; record?: DemoRow; job?: DemoRow; onOpen: Open; onEdit?: () => void; onClose: () => void }) {
  const manager = chart.managerOf(p);
  const chain = chart.chainOf(p);
  const reports = chart.reportsOf(p.id);
  const groups = GROUPS[p.id]?.map((group) => group.label) ?? [];
  const duties = job?.responsibilities.split("\n").filter(Boolean) ?? [];
  return (
    <Modal title={title(p)} subtitle={vacant(p) ? "Vacant position (MRF)" : p.position} onClose={onClose}
      icon={vacant(p) ? <UserPlus size={18} aria-hidden="true" /> : <span className={styles.initials}>{initials(p.name)}</span>}
      footer={onEdit && <button type="button" className={details.btnPrimary} onClick={onEdit}>Edit</button>}>
      <div className={styles.profile}>
        {chain.length > 1 && (
          <nav className={styles.chain} aria-label="Reporting line">
            {chain.map((step, i) => (
              <span key={step.id}>
                {i > 0 && <ChevronRight size={13} aria-hidden="true" />}
                {step.id === p.id ? <b>{title(step)}</b> : <button type="button" onClick={() => onOpen(step.id)}>{title(step)}</button>}
              </span>
            ))}
          </nav>
        )}
        <dl className={details.grid}>
          <Item label={isDivision(p) ? "Unit" : "Name"} value={vacant(p) ? "Not yet filled" : p.name} />
          <Item label="Position" value={p.position} />
          <Item label="Department" value={p.department} />
          <Item label="Reports to" value={manager ? title(manager) : "No reporting line shown"} />
          {record && <>
            <Item label="Employee ID" value={record.code || "Not recorded"} />
            <Item label="Employment type" value={record.employment || "Not recorded"} />
            <Item label="Date hired" value={record.hire || "Not recorded"} />
            <Item label="Work email" value={record.email || "Not recorded"} />
            <div className={details.item}><dt>Status</dt><dd><StatusBadge status={record.status} /></dd></div>
          </>}
        </dl>
        {job && (
          <section>
            <h3>About the role</h3>
            <p>{job.summary}</p>
            {duties.length > 0 && <ul className={styles.duties}>{duties.map((duty) => <li key={duty}>{duty}</li>)}</ul>}
          </section>
        )}
        {reports.length > 0 && (
          <section>
            <h3>Direct reports ({reports.length})</h3>
            <div className={styles.reports}>
              {reports.map((report) => (
                <button key={report.id} type="button" onClick={() => onOpen(report.id)}>
                  <span><strong>{title(report)}</strong><small>{vacant(report) ? "Vacant position" : report.position}</small></span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}
        {groups.length > 0 && (
          <section>
            <h3>Also in this team</h3>
            <div className={styles.tags}>{groups.map((group) => <span key={group}>{group}</span>)}</div>
          </section>
        )}
        <p className={styles.restricted}>Personal information and compliance documents are restricted to authorized staff and are not shown in this chart.</p>
      </div>
    </Modal>
  );
}

/** Adds a member when no position is given, otherwise edits it. */
function Editor({ p, chart, onClose }: { p?: Person; chart: Chart; onClose: () => void }) {
  const [name, setName] = useState(!p || vacant(p) ? "" : p.name);
  const [position, setPosition] = useState(p?.position ?? "");
  const [department, setDepartment] = useState(p?.department ?? "");
  const [parent, setParent] = useState(p?.parent ?? "");
  const [errors, setErrors] = useState<{ position?: string; department?: string; parent?: string }>({});
  const [failed, setFailed] = useState("");
  /* Nobody can report to themselves or to someone below them. */
  const choices = chart.people.filter((other) => !p || !chart.chainOf(other).some((step) => step.id === p.id));
  const needsManager = p ? Boolean(p.parent) : chart.people.length > 0;

  const save = (e: FormEvent) => {
    e.preventDefault();
    const next = {
      position: position.trim() ? undefined : "Position / designation is required.",
      department: p || department.trim() ? undefined : "Department is required.",
      parent: p || !needsManager || parent ? undefined : "Reporting manager is required.",
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    const id = p?.id ?? `member-${crypto.randomUUID()}`;
    const saved = chart.edits.find((edit) => edit.id === id);
    const changed = department.trim() !== (p?.department ?? "");
    const stored = chart.saveEdits([...chart.edits.filter((edit) => edit.id !== id), {
      id,
      name: name.trim() || "MRF",
      position: position.trim(),
      department: changed ? department.trim() : saved?.department ?? "",
      parent,
    }]);
    if (stored) onClose();
    else setFailed("Browser storage unavailable; changes not saved.");
  };

  return (
    <Modal title={p ? "Edit position" : "Add person"} subtitle={p ? title(p) : "Add a member to the organizational chart."} onClose={onClose}>
      <form className={forms.stack} onSubmit={save} noValidate>
        <div className={forms.fields}>
          <label>Name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Leave blank if vacant" maxLength={80} /></label>
          <label>Position / designation *<input required value={position} aria-invalid={Boolean(errors.position)} onChange={(e) => { setPosition(e.target.value); setErrors((old) => ({ ...old, position: undefined })); }} maxLength={90} />{errors.position && <p role="alert" className={forms.fieldError}>{errors.position}</p>}</label>
          <label>Department{p ? "" : " *"}<input required={!p} value={department} aria-invalid={Boolean(errors.department)} onChange={(e) => { setDepartment(e.target.value); setErrors((old) => ({ ...old, department: undefined })); }} maxLength={80} />{errors.department && <p role="alert" className={forms.fieldError}>{errors.department}</p>}</label>
          {needsManager && (
            <label>Reports to{p ? "" : " *"}
              <Select value={parent} aria-invalid={Boolean(errors.parent)} onChange={(e) => { setParent(e.target.value); setErrors((old) => ({ ...old, parent: undefined })); }}>
                {!p && <option value="">Select manager</option>}
                {choices.map((other) => <option key={other.id} value={other.id}>{vacant(other) ? other.position : `${other.name} · ${other.position}`}</option>)}
              </Select>
              {errors.parent && <p role="alert" className={forms.fieldError}>{errors.parent}</p>}
            </label>
          )}
        </div>
        <p className={forms.muted}>Changes apply to this chart only and are saved in this browser. HR records are not changed.</p>
        {failed && <p role="alert" className={forms.msgError}>{failed}</p>}
        <div className={`${forms.actions} ${forms.formActions}`}>
          <button type="button" onClick={onClose}>Cancel</button>
          <button className={forms.primary}>{p ? "Save changes" : "Add person"}</button>
        </div>
      </form>
    </Modal>
  );
}

/** Confirms a removal, and asks who takes over any direct reports. */
function RemoveDialog({ p, chart, onClose }: { p: Person; chart: Chart; onClose: () => void }) {
  const reports = chart.reportsOf(p.id);
  const isReport = (id: string) => reports.some((report) => report.id === id);
  /* Anyone deeper than a direct report would end up reporting to their own subordinate. */
  const choices = chart.people.filter((other) => other.id !== p.id && (isReport(other.id) || !chart.chainOf(other).some((step) => step.id === p.id)));
  const [successor, setSuccessor] = useState(p.parent || reports[0]?.id || "");
  const [failed, setFailed] = useState("");
  const groups = GROUPS[p.id]?.map((group) => group.label) ?? [];
  const confirm = () => {
    if (chart.remove(p, successor)) onClose();
    else setFailed("Browser storage unavailable; changes not saved.");
  };
  return (
    <Modal title="Remove member?" size="sm" variant="confirm" icon={<TriangleAlert size={20} aria-hidden="true" />} onClose={onClose}
      footer={<><button type="button" className={dialogs.cancel} onClick={onClose}>Cancel</button><button type="button" className={dialogs.danger} onClick={confirm}>Remove</button></>}>
      <div className={forms.stack}>
        <p className={dialogs.message}>Remove {person(p)} from the organizational chart? HR records are not changed.</p>
        {reports.length > 0 && (
          <label>Reassign {plural(reports.length, "direct report")} to
            <Select value={successor} onChange={(e) => setSuccessor(e.target.value)}>
              {choices.map((other) => <option key={other.id} value={other.id}>{`${title(other)} · ${isReport(other.id) ? "direct report, moves up" : vacant(other) ? "Vacant position" : other.position}`}</option>)}
            </Select>
          </label>
        )}
        {groups.length > 0 && <p className={dialogs.message}>The team labels beside this position ({groups.join(", ")}) are removed with it.</p>}
        {failed && <p role="alert" className={forms.msgError}>{failed}</p>}
      </div>
    </Modal>
  );
}

export function OrgChart({ enlarged, onCloseEnlarged, canEdit, editing, adding, onCloseAdd }: { enlarged: boolean; onCloseEnlarged: () => void; canEdit: boolean; editing: boolean; adding: boolean; onCloseAdd: () => void }) {
  const chart = useChart();
  const [jobs] = useJobs();
  const [selected, setSelected] = useState("");
  const [edited, setEdited] = useState("");
  const [removing, setRemoving] = useState("");
  const leaving = chart.people.find((p) => p.id === removing);
  const actions: Actions = canEdit ? { onEdit: setEdited, onRemove: setRemoving } : undefined;
  const current = chart.people.find((p) => p.id === selected);
  const target = chart.people.find((p) => p.id === edited);
  /* An employee record only applies while the box still names that person. */
  const record = current ? chart.records.find((r) => r.id === current.employee && r.name === current.name) : undefined;
  /* The saved position wins; otherwise a job description with the same title. Unwritten drafts are left out. */
  const job = current ? jobs.find((row) => (record ? ids(record.positions || "").includes(row.id) : row.title === current.position) && row.summary !== "Job description pending review.") : undefined;
  const open: Open = editing ? setEdited : setSelected;

  const reset = async () => {
    if (await confirmDialog("Restore the original chart? Every saved change to it is removed.")) chart.saveEdits([]);
  };

  return (
    <>
      {editing && chart.edits.length > 0 && <button type="button" className={styles.reset} onClick={reset}>Restore original chart</button>}
      <div className={styles.wide}>
        <Diagram chart={chart} editing={editing} onOpen={open} fit actions={actions} />
      </div>
      <List chart={chart} editing={editing} onOpen={open} actions={actions} />
      {enlarged && (
        <Modal title="Organizational Chart" subtitle="MET Travel & Tours Corp." size="xl" icon={<Maximize2 size={18} aria-hidden="true" />} onClose={onCloseEnlarged}>
          <Diagram chart={chart} editing={editing} onOpen={open} fit={false} actions={actions} />
        </Modal>
      )}
      {current && !editing && <Details p={current} chart={chart} record={record} job={job} onOpen={setSelected} onEdit={canEdit ? () => { setSelected(""); setEdited(current.id); } : undefined} onClose={() => setSelected("")} />}
      {target && canEdit && <Editor key={target.id} p={target} chart={chart} onClose={() => setEdited("")} />}
      {adding && canEdit && <Editor chart={chart} onClose={onCloseAdd} />}
      {leaving && canEdit && <RemoveDialog key={leaving.id} p={leaving} chart={chart} onClose={() => setRemoving("")} />}
    </>
  );
}
