/* One way to show and read dates and times in the interface. Stored values keep their own formats. */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const pad = (n: number) => String(n).padStart(2, "0");

export const isIsoDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
export const isIsoMonth = (v: string) => /^\d{4}-\d{2}$/.test(v);

/** "2026-12-15" shows as "Dec 15, 2026". Anything else is returned unchanged. */
export function formatDate(iso: string) {
  if (!isIsoDate(iso)) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** "2026-12" shows as "Dec 2026". */
export function formatMonth(iso: string) {
  if (!isIsoMonth(iso)) return iso;
  const [y, m] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

const validDay = (y: number, m: number, d: number) => {
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};
const monthIndex = (name: string) => { const n = name.toLowerCase(); return n.length >= 3 ? LONG.findIndex((long) => long.startsWith(n)) : -1; };

/** Reads typed dates: "Dec 15, 2026", "15 Dec 2026", "12/15/2026" (month first) and "2026-12-15". */
export function parseDateText(text: string, kind: "date" | "month" = "date"): string | null {
  const s = text.trim();
  if (kind === "month") {
    let m = /^(\d{4})-(\d{1,2})$/.exec(s);
    if (m && +m[2] >= 1 && +m[2] <= 12) return `${m[1]}-${pad(+m[2])}`;
    m = /^([A-Za-z]{3,9})\.?,?\s+(\d{4})$/.exec(s);
    if (m && monthIndex(m[1]) >= 0) return `${m[2]}-${pad(monthIndex(m[1]) + 1)}`;
    m = /^(\d{1,2})\/(\d{4})$/.exec(s);
    return m && +m[1] >= 1 && +m[1] <= 12 ? `${m[2]}-${pad(+m[1])}` : null;
  }
  let y = 0, mo = 0, d = 0;
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(s);
  if (m) [y, mo, d] = [+m[1], +m[2], +m[3]];
  else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) [mo, d, y] = [+m[1], +m[2], +m[3]];
  else if ((m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/.exec(s))) [y, mo, d] = [+m[3], monthIndex(m[1]) + 1, +m[2]];
  else if ((m = /^(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/.exec(s))) [y, mo, d] = [+m[3], monthIndex(m[2]) + 1, +m[1]];
  return y && mo >= 1 && validDay(y, mo, d) ? `${y}-${pad(mo)}-${pad(d)}` : null;
}

export type Clock = { hour: number; minute: number };

/** Reads "9:30 am", "09:30 AM", "9.30pm", "14:30" and "14:30:15" into a 24-hour clock. */
export function parseTimeText(text: string): Clock | null {
  const m = /^(\d{1,2})[:.](\d{2})(?::\d{2})?\s*([AaPp])?\.?[Mm]?\.?$/.exec(text.trim());
  if (!m) return null;
  let hour = +m[1];
  const minute = +m[2];
  if (minute > 59) return null;
  if (m[3]) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (m[3].toLowerCase() === "p" ? 12 : 0);
  }
  return hour < 24 ? { hour, minute } : null;
}

/** 9:30 in the morning shows as "09:30 AM". */
export function formatTime(clock: Clock) {
  return `${pad(clock.hour % 12 || 12)}:${pad(clock.minute)} ${clock.hour < 12 ? "AM" : "PM"}`;
}

/** Shows a stored time ("8:01 AM", "14:30") as "08:01 AM"; text that is not a time is returned unchanged. */
export function displayTime(text: string) {
  const clock = parseTimeText(text);
  return clock ? formatTime(clock) : text;
}
