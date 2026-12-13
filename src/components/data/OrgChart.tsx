"use client";
import { useState } from "react";
import Image from "next/image";
import { Maximize2 } from "lucide-react";
import metLogo from "@/assets/met-logo-transparent.png";
import { Modal } from "@/components/ui/Modal";
import { useEmployees } from "@/lib/demo/hr";
import styles from "./OrgChart.module.css";
import details from "./RecordDetails.module.css";

/** One position. `role` is split into the lines shown on the chart. "MRF" marks a position still to be filled. */
type Seat = { name: string; role: string[]; x: number; y: number; department: string; employee?: string };
/** A group beside the chart that is not a single position. */
type Bar = { label: string[]; tone: "brand" | "teal"; x: number; y: number; h: number };
type Team = { lead: Seat; officers: Seat[]; then?: Seat; bars: Bar[] };

const W = 142;
const BAR = 38;
const COL = { ceo: 4, coo: 158, head: 340, lead: 522, officer: 704, last: 874, bar: 1040, partner: 1090 };

const ceo: Seat = { name: "Amirhossein Moghaddasi", role: ["CEO"], x: COL.ceo, y: 283, department: "Executive Management" };
const coo: Seat = { name: "Fatemeh Moghaddasi", role: ["COO"], x: COL.coo, y: 283, department: "Executive Management" };
const operations: Seat = { name: "Rizza Grace Narra", role: ["MET Travel and", "Tours Corp."], x: COL.head, y: 314, department: "MET Travel and Tours Corp." };
const heads: Seat[] = [
  { name: "Evangeline Garcia", role: ["Head of HR and Admin"], x: COL.head, y: 190, department: "HR & Admin", employee: "garcia-e" },
  { name: "Bobby Decena", role: ["Finance"], x: COL.head, y: 252, department: "Finance", employee: "decena-b" },
  operations,
  { name: "Alvin Fadul", role: ["Quality and Compliance"], x: COL.head, y: 380, department: "Quality and Compliance" },
];
const teams: Team[] = [
  {
    lead: { name: "MRF", role: ["Booking & Ticketing", "Supervisor"], x: COL.lead, y: 72, department: "Booking & Ticketing" },
    officers: [
      { name: "MRF", role: ["Airline Reservations &", "Ticketing Officer"], x: COL.officer, y: 8, department: "Booking & Ticketing" },
      { name: "MRF", role: ["Hotel & Travel", "Reservations Officer"], x: COL.officer, y: 72, department: "Booking & Ticketing" },
      { name: "MRF", role: ["Visa & Travel", "Documentation Officer"], x: COL.officer, y: 136, department: "Booking & Ticketing" },
    ],
    bars: [{ label: ["Interns"], tone: "teal", x: COL.last, y: 8, h: 180 }],
  },
  {
    lead: { name: "MRF", role: ["Tours & Events", "Operations Supervisor"], x: COL.lead, y: 255, department: "Tours & Events" },
    officers: [
      { name: "MRF", role: ["Educational Tour", "Operations Officer"], x: COL.officer, y: 222, department: "Tours & Events" },
      { name: "MRF", role: ["Corporate & Leisure Tour", "Operations Officer"], x: COL.officer, y: 288, department: "Tours & Events" },
    ],
    then: { name: "MRF", role: ["Tour Coordinators"], x: COL.last, y: 255, department: "Tours & Events" },
    bars: [
      { label: ["Interns"], tone: "brand", x: COL.bar, y: 196, h: 152 },
      { label: ["External Service Partners"], tone: "teal", x: COL.partner, y: 196, h: 152 },
    ],
  },
  {
    lead: { name: "MRF", role: ["Ground Transport &", "Logistics Coordinator"], x: COL.lead, y: 384, department: "Ground Transport & Logistics" },
    officers: [{ name: "MRF", role: ["Dispatch and Drivers"], x: COL.officer, y: 384, department: "Ground Transport & Logistics" }],
    bars: [
      { label: ["Interns"], tone: "brand", x: COL.last, y: 361, h: 80 },
      { label: ["External", "Transport", "Providers"], tone: "teal", x: COL.last + 50, y: 361, h: 80 },
    ],
  },
  {
    lead: { name: "MRF", role: ["Operations Support", "Coordinator"], x: COL.lead, y: 493, department: "Operations Support" },
    officers: [
      { name: "MRF", role: ["Travel Assistance Officer"], x: COL.officer, y: 462, department: "Operations Support" },
      { name: "MRF", role: ["Trip Documentation &", "Reports Assistant"], x: COL.officer, y: 524, department: "Operations Support" },
    ],
    bars: [{ label: ["Interns"], tone: "brand", x: COL.last, y: 456, h: 122 }],
  },
  {
    lead: { name: "Sales and Marketing Department", role: ["Separate Division"], x: COL.lead, y: 602, department: "Sales and Marketing" },
    officers: [],
    bars: [],
  },
];

/** Connectors meet a seat at the middle of its name block. */
const mid = (seat: Seat) => seat.y + 17;

/** One line in, a rounded bracket, one line out to each seat. */
function bracket(fromX: number, fromY: number, trunk: number, seats: Seat[]) {
  const ys = seats.map(mid);
  const toX = seats[0].x;
  if (ys.length === 1 && ys[0] === fromY) return `M${fromX} ${fromY}H${toX}`;
  const top = ys[0], bottom = ys[ys.length - 1];
  const inner = ys.slice(1, -1).map((y) => `M${trunk} ${y}H${toX}`).join("");
  return `M${fromX} ${fromY}H${trunk}M${toX} ${top}H${trunk + 12}Q${trunk} ${top} ${trunk} ${top + 12}V${bottom - 12}Q${trunk} ${bottom} ${trunk + 12} ${bottom}H${toX}${inner}`;
}

const links = [
  bracket(COL.coo + W, mid(coo), 320, heads),
  bracket(COL.head + W, mid(operations), 502, teams.map((t) => t.lead)),
  ...teams.flatMap(({ lead, officers, then, bars }) => {
    if (!officers.length) return [];
    const y = mid(lead);
    const end = bars[bars.length - 1] ?? then;
    return [bracket(lead.x + W, y, 684, officers), `M${officers.length > 1 ? 684 : COL.officer + W} ${y}H${end.x}`];
  }),
];

const holders = [ceo, coo, ...heads];
/** Who each position reports to, following the lines on the chart. */
const reportsTo = new Map<Seat, Seat>([
  [coo, ceo],
  ...heads.map((head): [Seat, Seat] => [head, coo]),
  ...teams.flatMap(({ lead, officers, then }): [Seat, Seat][] => [
    [lead, operations],
    ...[...officers, ...(then ? [then] : [])].map((seat): [Seat, Seat] => [seat, lead]),
  ]),
]);
const seats = [...holders, ...teams.flatMap((t) => [t.lead, ...t.officers, ...(t.then ? [t.then] : [])])];

const vacant = (seat: Seat) => seat.name === "MRF";
const isDivision = (seat: Seat) => seat.name === "Sales and Marketing Department";
const position = (seat: Seat) => seat.role.join(" ");
const title = (seat: Seat) => (vacant(seat) ? position(seat) : seat.name);
const person = (seat: Seat) => (vacant(seat) ? `Vacant: ${position(seat)}` : `${seat.name}, ${position(seat)}`);

/** Geometry is drawn on a 1132 × 650 canvas; CSS scales it with `--u`. */
const at = (x: number, y: number, width: number, height?: number) => ({
  left: `calc(var(--u) * ${x})`,
  top: `calc(var(--u) * ${y})`,
  width: `calc(var(--u) * ${width})`,
  ...(height ? { height: `calc(var(--u) * ${height})` } : {}),
});

type Open = (seat: Seat) => void;

function Card({ seat, department, onOpen }: { seat: Seat; department: string; onOpen: Open }) {
  return (
    <button type="button" className={`${styles.card} ${seat.y < 80 ? styles.tipBelow : ""}`} style={at(seat.x, seat.y, W)} aria-label={`${person(seat)}, ${department}. View details`} onClick={() => onOpen(seat)}>
      <span className={`${styles.cardName} ${seat.name.length > 24 ? styles.long : ""}`}>{seat.name}</span>
      <span className={styles.cardRole}>{seat.role.map((line) => <span key={line}>{line}</span>)}</span>
      <span className={styles.tip} aria-hidden="true">
        <strong>{vacant(seat) ? "Vacant position" : seat.name}</strong>
        <span>{position(seat)}</span>
        <span>{department}</span>
      </span>
    </button>
  );
}

/** The chart as drawn: left to right, scales with its container. */
function Diagram({ departmentOf, onOpen }: { departmentOf: (seat: Seat) => string; onOpen: Open }) {
  return (
    <div className={styles.canvas}>
      <div className={styles.stage} role="group" aria-label="MET Travel & Tours organizational chart">
        <svg className={styles.lines} viewBox="0 0 1132 650" aria-hidden="true"><path d={links.join("")} /></svg>
        <span className={styles.stageLogo} style={at(4, 70, 240, 150)}><Image src={metLogo} alt="" /></span>
        {seats.map((seat) => <Card key={`${seat.x}-${seat.y}`} seat={seat} department={departmentOf(seat)} onOpen={onOpen} />)}
        {teams.flatMap((t) => t.bars).map((bar) => (
          <span key={`${bar.x}-${bar.y}`} className={`${styles.bar} ${styles[`${bar.tone}Fill`]}`} style={at(bar.x, bar.y, BAR, bar.h)}>
            <span>{bar.label.map((line) => <span key={line}>{line}</span>)}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** The same structure for phones: top to bottom, indented by reporting line. */
function List({ departmentOf, onOpen }: { departmentOf: (seat: Seat) => string; onOpen: Open }) {
  const row = (seat: Seat) => (
    <button type="button" className={styles.seat} aria-label={`${person(seat)}, ${departmentOf(seat)}. View details`} onClick={() => onOpen(seat)}>
      <strong>{seat.name}</strong><span>{position(seat)}</span>
    </button>
  );
  return (
    <div className={styles.list}>
      <Image src={metLogo} alt="MET Travel & Tours" className={styles.logo} />
      {row(ceo)}
      {row(coo)}
      <ul>
        {heads.map((head) => (
          <li key={head.name}>
            {row(head)}
            {head === operations && (
              <ul>
                {teams.map(({ lead, officers, then, bars }) => (
                  <li key={lead.role[0]}>
                    {row(lead)}
                    {officers.length > 0 && (
                      <ul>
                        {[...officers, ...(then ? [then] : [])].map((seat) => <li key={seat.role[0]}>{row(seat)}</li>)}
                        <li className={styles.groups}>{bars.map((bar) => <span key={bar.label[0]} className={styles[`${bar.tone}Tag`]}>{bar.label.join(" ")}</span>)}</li>
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

const Item = ({ label, value, wide }: { label: string; value: string; wide?: boolean }) => <div className={`${details.item} ${wide ? details.wide : ""}`}><dt>{label}</dt><dd>{value}</dd></div>;

/**
 * Work details only. Personal information and compliance documents are never
 * rendered here: the portal has no sign-in yet, so they cannot be restricted.
 */
function Details({ seat, department, onClose }: { seat: Seat; department: string; onClose: () => void }) {
  const manager = reportsTo.get(seat);
  const reports = seats.filter((other) => reportsTo.get(other) === seat);
  const groups = teams.find((team) => team.lead === seat)?.bars.map((bar) => bar.label.join(" ")) ?? [];
  return (
    <Modal title={title(seat)} subtitle={vacant(seat) ? "Vacant position (MRF)" : position(seat)} size="sm" onClose={onClose}>
      <dl className={details.grid}>
        <Item label={isDivision(seat) ? "Unit" : "Name"} value={vacant(seat) ? "Not yet filled" : seat.name} />
        <Item label="Position" value={position(seat)} />
        <Item label="Department" value={department} />
        <Item label="Reports to" value={manager ? title(manager) : "No reporting line shown"} />
        {reports.length > 0 && <Item label="Direct reports" value={reports.map(title).join("\n")} wide />}
        {groups.length > 0 && <Item label="Also in this team" value={groups.join(", ")} wide />}
      </dl>
      <p className={styles.restricted}>Personal information and compliance documents are restricted to authorized staff and are not shown in this chart.</p>
    </Modal>
  );
}

export function OrgChart({ enlarged, onCloseEnlarged }: { enlarged: boolean; onCloseEnlarged: () => void }) {
  const [records] = useEmployees();
  const [selected, setSelected] = useState<Seat | null>(null);
  /* People with an employee record show the department saved on it. */
  const departmentOf = (seat: Seat) => records.find((record) => record.id === seat.employee)?.department || seat.department;
  return (
    <>
      <div className={`${styles.scroll} ${styles.wide}`}><Diagram departmentOf={departmentOf} onOpen={setSelected} /></div>
      <List departmentOf={departmentOf} onOpen={setSelected} />
      {enlarged && (
        <Modal title="Organizational Chart" subtitle="MET Travel & Tours Corp." size="xl" icon={<Maximize2 size={18} aria-hidden="true" />} onClose={onCloseEnlarged}>
          <div className={`${styles.scroll} ${styles.zoom}`}><Diagram departmentOf={departmentOf} onOpen={setSelected} /></div>
        </Modal>
      )}
      {selected && <Details seat={selected} department={departmentOf(selected)} onClose={() => setSelected(null)} />}
    </>
  );
}
