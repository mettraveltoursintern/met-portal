/**
 * Plan-versus-actual arithmetic shared by every executive summary.
 * Pure functions only, so the numbers can be tested without rendering anything.
 */

/** What "over plan" means: spending over a budget is bad, revenue over a forecast is good. */
export type Basis = "spend" | "revenue" | "completion";
export type Tone = "over" | "under" | "even" | "none";

export interface Comparison {
  /** actual − plan. Null when there is no plan to compare against. */
  variance: number | null;
  /** actual as a percentage of plan, one decimal. Null when there is no plan. */
  percent: number | null;
  tone: Tone;
  /** Words as well as colour, so the meaning never depends on colour alone. */
  label: string;
}

const LABELS: Record<Basis, Record<Exclude<Tone, "none">, string>> = {
  spend: { over: "Over budget", under: "Under budget", even: "On budget" },
  revenue: { over: "Above plan", under: "Below plan", even: "On plan" },
  completion: { over: "Ahead", under: "Behind", even: "On track" },
};

/** Rounds to centavos, so 0.1 + 0.2 never shows as 0.30000000000000004. */
export const roundMoney = (n: number) => Math.round(n * 100) / 100;

/** Adds amounts in whole centavos to avoid floating-point drift. */
export const sum = (values: number[]) => values.reduce((n, v) => n + Math.round(v * 100), 0) / 100;

export const php = (n: number) =>
  "PHP " + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const count = (n: number) => n.toLocaleString("en-PH", { maximumFractionDigits: 0 });

/** Prefixes + or − (a true minus sign) so a variance is readable without colour. */
export function signed(n: number, format: (n: number) => string = php) {
  if (Math.abs(n) < 0.005) return format(0);
  return (n > 0 ? "+" : "\u2212") + format(Math.abs(n));
}

export function compare(plan: number | null, actual: number, basis: Basis): Comparison {
  if (plan === null || !Number.isFinite(plan) || plan <= 0) return { variance: null, percent: null, tone: "none", label: "No plan" };
  const variance = roundMoney(actual - plan);
  const tone: Tone = variance === 0 ? "even" : variance > 0 ? "over" : "under";
  return { variance, percent: Math.round((actual / plan) * 1000) / 10, tone, label: LABELS[basis][tone as Exclude<Tone, "none">] };
}

/** Plan minus actual. Null when there is no plan. */
export function remaining(plan: number | null, actual: number) {
  return plan === null || !Number.isFinite(plan) || plan <= 0 ? null : roundMoney(plan - actual);
}

/** Width of a progress bar fill: never below 0 or above 100, so an overspend fills the track and stops. */
export const fill = (percent: number | null) => (percent === null || !Number.isFinite(percent) ? 0 : Math.max(0, Math.min(100, percent)));

export interface SummaryRow {
  plan: number | null;
  actual: number;
  /** Overrides plan − actual when the source already holds commitments back. */
  remaining?: number | null;
}

/**
 * Totals across rows. Actuals with no plan still count toward the total actual
 * (unplanned spend is still spend) and are reported separately as `unplanned`.
 */
export function totals(rows: SummaryRow[]) {
  const planned = rows.filter((r) => r.plan !== null && r.plan > 0);
  const plan = sum(planned.map((r) => r.plan as number));
  const actual = sum(rows.map((r) => r.actual));
  const unplanned = sum(rows.filter((r) => r.plan === null || r.plan <= 0).map((r) => r.actual));
  const left = planned.length
    ? sum(planned.map((r) => (r.remaining !== undefined && r.remaining !== null ? r.remaining : roundMoney((r.plan as number) - r.actual))))
    : null;
  return { plan: planned.length ? plan : null, actual, unplanned, remaining: left };
}

/* ---- Chart helpers -------------------------------------------------------- */

/** Short money for chart labels: PHP 1.2M, PHP 42K, PHP 850. Exact amounts stay in the text beside the chart. */
export function compact(n: number, prefix = "\u20B1") {
  const a = Math.abs(n), sign = n < 0 ? "\u2212" : "";
  if (a >= 1_000_000) return sign + prefix + (Math.round(a / 100_000) / 10).toString().replace(/\.0$/, "") + "M";
  if (a >= 10_000) return sign + prefix + Math.round(a / 1000) + "K";
  if (a >= 1000) return sign + prefix + (Math.round(a / 100) / 10).toString().replace(/\.0$/, "") + "K";
  return sign + prefix + Math.round(a);
}

/** One value per calendar month (YYYY-MM), oldest first. Rows without a valid date are left out, never guessed. */
export function monthSeries(items: { date: string; value: number }[]) {
  const byMonth = new Map<string, number>();
  for (const it of items) {
    if (!/^\d{4}-(0[1-9]|1[0-2])/.test(it.date) || !Number.isFinite(it.value)) continue;
    const key = it.date.slice(0, 7);
    byMonth.set(key, (byMonth.get(key) ?? 0) + Math.round(it.value * 100));
  }
  return [...byMonth.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([period, cents]) => ({ period, value: cents / 100 }));
}

export type Direction = "up" | "down" | "flat" | "none";

/** Latest period against the one before it. Needs two periods; with fewer there is no trend to show. */
export function trend(series: { value: number }[]): { change: number | null; percent: number | null; direction: Direction } {
  if (series.length < 2) return { change: null, percent: null, direction: "none" };
  const last = series[series.length - 1].value, prev = series[series.length - 2].value;
  const change = roundMoney(last - prev);
  const percent = prev > 0 ? Math.round((change / prev) * 1000) / 10 : null;
  return { change, percent, direction: change === 0 ? "flat" : change > 0 ? "up" : "down" };
}

/** Shares of a whole, in percent, never summing past 100. Negative or non-finite parts count as zero. */
export function shares(parts: { key: string; value: number }[], whole?: number) {
  const clean = parts.map((p) => ({ key: p.key, value: Number.isFinite(p.value) && p.value > 0 ? p.value : 0 }));
  const total = Math.max(whole ?? 0, clean.reduce((n, p) => n + p.value, 0));
  if (total <= 0) return clean.map((p) => ({ ...p, percent: 0 }));
  let left = 100;
  return clean.map((p) => {
    const percent = Math.min(left, Math.round((p.value / total) * 1000) / 10);
    left = Math.round((left - percent) * 10) / 10;
    return { ...p, percent };
  });
}

/**
 * Geometry for a bullet bar: the plan is drawn as an outlined region, the actual as a solid bar,
 * with 25% headroom after the plan so an overshoot is visible rather than clipped.
 */
export function bullet(plan: number | null, actual: number, scale?: number) {
  const a = Number.isFinite(actual) && actual > 0 ? actual : 0;
  // With no plan there is no outline; size the bar against `scale` (e.g. the largest actual in the list) so rows stay comparable.
  if (plan === null || !Number.isFinite(plan) || plan <= 0) return { planAt: null as number | null, actualAt: a > 0 ? Math.min(100, Math.round((a / Math.max(a, scale ?? a)) * 1000) / 10) : 0, overAt: null as number | null };
  const max = Math.max(plan * 1.25, a);
  const pct = (v: number) => Math.round((v / max) * 1000) / 10;
  return { planAt: pct(plan), actualAt: pct(a), overAt: a > plan ? pct(plan) : null };
}

/** A part as a percentage of a whole, one decimal. Zero when there is no whole. */
export const shareOf = (value: number, whole: number) => (Number.isFinite(value) && Number.isFinite(whole) && whole > 0 ? Math.round((value / whole) * 1000) / 10 : 0);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-11" → "Nov" (or "Nov 2026" when long). Anything that is not a valid month is returned unchanged. */
export function monthName(period: string, long = false) {
  const m = /^(\d{4})-(\d{2})/.exec(period);
  const i = m ? Number(m[2]) - 1 : -1;
  if (!m || i < 0 || i > 11) return period;
  return long ? `${MONTHS[i]} ${m[1]}` : MONTHS[i];
}
