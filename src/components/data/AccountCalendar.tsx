"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { manilaDate, usePermits } from "@/lib/demo/corporate";
import { legacyLeave, useInterviews, useRequests } from "@/lib/demo/hr";
import { useBookings, useExhibitions, useRates, useVendors } from "@/lib/demo/sourcing";
import styles from "./AccountCalendar.module.css";

type Kind = "expiry" | "leave" | "request" | "event";
type Item = { id: string; date: string; kind: Kind; title: string; detail: string; href: string; minute?: number };

const KINDS: [Kind, string][] = [["expiry", "Expiry"], ["leave", "Leave"], ["request", "Requests & bookings"], ["event", "Events & interviews"]];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const noSubscribe = () => () => {};

/* Calendar dates are plain yyyy-mm-dd strings, worked out in UTC so no time zone can shift a day. */
const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const format = (date: string, options: Intl.DateTimeFormatOptions) => new Date(date + "T00:00:00Z").toLocaleDateString("en-PH", { ...options, timeZone: "UTC" });
const addDays = (date: string, n: number) => new Date(Date.parse(date + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const weekStart = (date: string) => addDays(date, -((new Date(date + "T00:00:00Z").getUTCDay() + 6) % 7)); // weeks start on Monday

/** Minutes after midnight for "14:30" or "2:30 PM"; undefined when a record has no usable time. */
function minuteOf(time = "") {
  const m = /^(\d{1,2}):(\d{2})\s*([AaPp][Mm])?$/.exec(time.trim());
  if (!m) return undefined;
  const hour = m[3] ? (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0) : Number(m[1]);
  return hour < 24 && Number(m[2]) < 60 ? hour * 60 + Number(m[2]) : undefined;
}
const clock = (minute: number) => `${Math.floor(minute / 60) % 12 || 12}${minute % 60 ? ":" + String(minute % 60).padStart(2, "0") : ""} ${minute < 720 ? "AM" : "PM"}`;
/** The time in Manila right now, as minutes after midnight. */
const manilaMinute = () => minuteOf(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit" })) ?? 0;
const everyMinute = (tick: () => void) => { const t = window.setInterval(tick, 60000); return () => window.clearInterval(t); };
const HOUR = 52; // height of one hour in the time grid, matching the CSS

type View = "month" | "week" | "day";
const VIEWS: [View, string][] = [["month", "Month"], ["week", "Week"], ["day", "Day"]];

/** Every scheduled date the portal already holds, as calendar entries. Read-only. */
function useCalendarItems(): Item[] {
  const [permits] = usePermits();
  const [rates] = useRates();
  const [vendors] = useVendors();
  const [requests] = useRequests();
  const [bookings] = useBookings();
  const [interviews] = useInterviews();
  const [exhibitions] = useExhibitions();
  const item = (id: string, date: string, kind: Kind, title: string, detail: string, href: string): Item => ({ id, date, kind, title, detail, href });

  return [
    ...permits.filter((p) => !p.archived).map((p) => item("permit-" + p.id, p.expiry, "expiry", p.title, "Permit expiry", "/corporate/accreditations")),
    ...rates.filter((r) => r.status !== "Inactive").map((r) => item("rate-" + r.id, r.end, "expiry", r.partner, "Contracted rate ends", "/sourcing/rates")),
    ...vendors.filter((v) => v.status !== "Inactive").map((v) => item("vendor-" + v.id, v.expiry, "expiry", v.name, "Supplier contract expiry", "/sourcing/vendors")),
    ...requests.map((r) => item("request-" + r.id, r.target, r.type === "Leave request" ? "leave" : "request", r.filer, `${r.type} · ${r.status}`, "/forms")),
    ...legacyLeave.map((l) => item("leave-" + l.id, l.startDate, "leave", l.employee, `${l.type} leave · ${l.status}`, "/hr/leave-petty-cash")),
    ...bookings.map((b) => item("booking-" + b.id, b.date, "request", b.supplier, `Booking ${b.reference} · ${b.status}`, "/sourcing/procurement")),
    ...interviews.map((i) => item("interview-" + i.id, i.date, "event", i.interviewer, `Interview at ${i.time} · ${i.status}`, "/hr/recruitment")).map((x, n) => ({ ...x, minute: minuteOf(interviews[n].time) })),
    ...exhibitions.map((e) => item("exhibition-" + e.id, e.start, "event", e.name, `Exhibition starts · ${e.venue}`, "/sourcing/exhibitions")),
  ].filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.date)).sort((a, b) => (a.minute ?? -1) - (b.minute ?? -1));
}

function Entry({ x, withDate }: { x: Item; withDate?: boolean }) {
  return (
    <li data-kind={x.kind}>
      <Link href={x.href}>
        <strong>{x.title}</strong>
        <span>{withDate ? `${format(x.date, { month: "short", day: "numeric" })} · ` : ""}{x.detail}</span>
      </Link>
    </li>
  );
}

/** Hours down the side, one column per date. Records without a time sit in the "All day" row. */
function TimeGrid({ dates, today, on, open }: { dates: string[]; today: string; on: (date: string) => Item[]; open?: (date: string) => void }) {
  const now = useSyncExternalStore(everyMinute, manilaMinute, () => 0);
  const timed = dates.flatMap(on).filter((x) => x.minute !== undefined);
  const from = Math.min(7, ...timed.map((x) => Math.floor(x.minute! / 60)));
  const to = Math.max(19, ...timed.map((x) => Math.ceil(x.minute! / 60) + 1));
  const hours = Array.from({ length: to - from }, (_, i) => from + i);
  const top = (minute: number) => ((minute - from * 60) / 60) * HOUR;

  return (
    <div className={styles.scroller}>
      <div className={styles.timegrid} data-days={dates.length} style={{ gridTemplateColumns: `56px repeat(${dates.length}, minmax(0, 1fr))` }}>
        <span />
        {dates.map((date) => {
          const head = <><span>{format(date, { weekday: "short" })}</span><strong>{Number(date.slice(8))}</strong></>;
          return open
            ? <button key={date} type="button" className={styles.columnHead} data-today={date === today} aria-label={`Open ${format(date, { weekday: "long", month: "long", day: "numeric" })}`} onClick={() => open(date)}>{head}</button>
            : <div key={date} className={styles.columnHead} data-today={date === today}>{head}</div>;
        })}

        <span className={styles.gutter}>All day</span>
        {dates.map((date) => (
          <ul key={date} className={styles.allDay}>
            {on(date).filter((x) => x.minute === undefined).map((x) => <li key={x.id} data-kind={x.kind}><Link href={x.href} title={`${x.title} · ${x.detail}`}>{x.title}</Link></li>)}
          </ul>
        ))}

        <div className={styles.hours} aria-hidden="true">{hours.map((h) => <span key={h} className={styles.gutter}>{clock(h * 60)}</span>)}</div>
        {dates.map((date) => {
          const list = on(date).filter((x) => x.minute !== undefined);
          return (
            <ul key={date} className={styles.slots} style={{ height: hours.length * HOUR }}>
              {list.map((x) => {
                // Entries starting within the same hour share the column width.
                const together = list.filter((o) => Math.abs(o.minute! - x.minute!) < 60);
                return (
                  <li key={x.id} data-kind={x.kind} style={{ top: top(x.minute!), left: `${(together.indexOf(x) / together.length) * 100}%`, width: `${100 / together.length}%` }}>
                    <Link href={x.href} title={`${x.title} · ${x.detail}`}><strong>{x.title}</strong><span>{clock(x.minute!)}</span></Link>
                  </li>
                );
              })}
              {date === today && now >= from * 60 && now <= to * 60 && <li className={styles.now} style={{ top: top(now) }} aria-label={`Now, ${clock(now)}`} />}
            </ul>
          );
        })}
      </div>
    </div>
  );
}

/** Month, week and day views of the schedule. */
export function AccountCalendar() {
  // Today is read in the browser only, so server and client markup match.
  const today = useSyncExternalStore(noSubscribe, manilaDate, () => "");
  const items = useCalendarItems();
  const [view, setView] = useState<View>("month");
  const [picked, setPicked] = useState("");
  if (!today) return null;

  const selected = picked || today;
  const [year, month] = selected.split("-").map(Number);
  const first = iso(year, month - 1, 1);
  const lead = (new Date(first + "T00:00:00Z").getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const days = Array.from({ length: Math.ceil((lead + length) / 7) * 7 }, (_, i) => iso(year, month - 1, i - lead + 1));
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart(selected), i));
  const on = (date: string) => items.filter((x) => x.date === date);
  const upcoming = items.filter((x) => x.date > today && x.date !== selected).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const move = (by: number) => setPicked(view === "month" ? iso(year, month - 1 + by, 1) : addDays(selected, view === "week" ? by * 7 : by));
  const title = view === "month" ? format(first, { month: "long", year: "numeric" })
    : view === "week" ? `${format(week[0], { month: "short", day: "numeric" })} – ${format(week[6], { month: "short", day: "numeric", year: "numeric" })}`
    : format(selected, { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <section className={styles.wrap} data-view={view} aria-label="Shared demo calendar">
      <div className={styles.calendar}>
        <div className={styles.head}>
          <h2 aria-live="polite">{title}</h2>
          <div className={styles.views} role="group" aria-label="Calendar view">
            {VIEWS.map(([v, label]) => <button key={v} type="button" aria-pressed={v === view} onClick={() => setView(v)}>{label}</button>)}
          </div>
          <button type="button" className={styles.today} onClick={() => setPicked("")}>Today</button>
          <button type="button" className={styles.arrow} aria-label={`Previous ${view}`} onClick={() => move(-1)}><ChevronLeft size={17} aria-hidden="true" /></button>
          <button type="button" className={styles.arrow} aria-label={`Next ${view}`} onClick={() => move(1)}><ChevronRight size={17} aria-hidden="true" /></button>
        </div>

        {view === "month" && (
          <div className={styles.grid}>
            {WEEKDAYS.map((d) => <span key={d} className={styles.weekday} aria-hidden="true">{d}</span>)}
            {days.map((date) => {
              const list = on(date);
              return (
                <button key={date} type="button" className={styles.day} data-outside={!date.startsWith(first.slice(0, 7))} data-today={date === today}
                  aria-pressed={date === selected} aria-current={date === today ? "date" : undefined}
                  aria-label={`${format(date, { month: "long", day: "numeric", year: "numeric" })}, ${list.length} ${list.length === 1 ? "item" : "items"}`}
                  onClick={() => setPicked(date)}>
                  <span className={styles.number}>{Number(date.slice(8))}</span>
                  {list.slice(0, 2).map((x) => <span key={x.id} className={styles.chip} data-kind={x.kind}>{x.minute === undefined ? "" : `${clock(x.minute)} `}{x.title}</span>)}
                  {list.length > 2 && <span className={styles.more}>+{list.length - 2} more</span>}
                  <span className={styles.dots} aria-hidden="true">{list.slice(0, 3).map((x) => <i key={x.id} data-kind={x.kind} />)}</span>
                </button>
              );
            })}
          </div>
        )}

        {view === "week" && <TimeGrid dates={week} today={today} on={on} open={(date) => { setPicked(date); setView("day"); }} />}
        {view === "day" && <TimeGrid dates={[selected]} today={today} on={on} />}

        <ul className={styles.legend}>{KINDS.map(([k, label]) => <li key={k} data-kind={k}>{label}</li>)}</ul>
        {view !== "month" && <p className={styles.note}>Shared fictional portal records, not a personal or permission-scoped calendar. Do not enter real employee or client information.</p>}
      </div>

      {view === "month" && (
        <div className={styles.agenda}>
          <div>
            <h3>{selected === today ? "Today" : format(selected, { weekday: "long" })}<small>{format(selected, { month: "long", day: "numeric" })}</small></h3>
            {on(selected).length ? <ul className={styles.list}>{on(selected).map((x) => <Entry key={x.id} x={x} />)}</ul>
              : <p>Nothing on this date.</p>}
          </div>
          <div>
            <h3>Upcoming</h3>
            {upcoming.length ? <ul className={styles.list}>{upcoming.map((x) => <Entry key={x.id} x={x} withDate />)}</ul>
              : <p>Nothing coming up.</p>}
          </div>
          <p>Shared fictional portal records, not a personal or permission-scoped calendar. Do not enter real employee or client information.</p>
        </div>
      )}
    </section>
  );
}
