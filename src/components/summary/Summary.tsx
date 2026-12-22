"use client";
import { createElement, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AlarmClock, Banknote, CalendarClock, ChartLine, ChartNoAxesColumn, CircleCheck, CircleMinus, CirclePause, Coins, Copy, EllipsisVertical, FileCheck, Gauge, HandCoins, Hourglass, Lock, PiggyBank, Receipt, Scale, Target, TrendingUp, Wallet, type LucideIcon } from "lucide-react";
import { compact, compare, fill, shareOf, trend, type Basis } from "@/lib/executive-summary";
import styles from "./Summary.module.css";

/*
  Executive summary, dashboard-card style: a row of compact KPI cards (label and delta pill on top,
  the figure, then a supporting line), then a chart card and a list card side by side.
  Colours and type are the existing MET tokens; tints come from the MET secondary palette.
*/

export type Tint = "mint" | "ice" | "pink" | "plain";

/* ---- Layout ----------------------------------------------------------------- */

export function Dashboard({ children, label }: { children: ReactNode; label: string }) {
  return <section className={styles.dashboard} aria-label={label}>{children}</section>;
}

/** Two cards side by side: the wider chart card first, the list card second. Stacks on narrow screens. */
export function Pair({ children }: { children: ReactNode }) {
  return <div className={styles.pair}>{children}</div>;
}

/** A titled card. `plain` drops the card surface, for a heading over a row of KPI cards. */
export function Card({ title, subtitle, aside, plain = false, children }: { title: string; subtitle?: ReactNode; aside?: ReactNode; plain?: boolean; children: ReactNode }) {
  return (
    <div className={plain ? styles.plain : styles.card}>
      <header className={styles.cardHead}>
        <div>
          <h2 className={styles.cardTitle}>{title}</h2>
          {subtitle && <p className={styles.cardSub}>{subtitle}</p>}
        </div>
        {aside && <div className={styles.cardAside}>{aside}</div>}
      </header>
      {children}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className={styles.note}>{children}</p>;
}

/* ---- Figures ------------------------------------------------------------------ */

/** The key figures as a row of compact, equal cards that wraps on narrow screens. */
export function KpiRow({ children, label = "Key figures", dense = false }: { children: ReactNode; label?: string; dense?: boolean }) {
  return <dl className={styles.kpis} data-dense={dense || undefined} aria-label={label}>{children}</dl>;
}

/**
 * The same KPI cards outside a summary dashboard, for the figures that sit above a register or list.
 * Denser (icon beside the label) so a short row of figures does not push the records down.
 */
export function KpiStrip({ items, label = "Summary" }: { items: { label: string; value: ReactNode; note?: ReactNode }[]; label?: string }) {
  return (
    <div className={styles.scope}>
      <KpiRow dense label={label}>{items.map((i) => <Kpi key={i.label} label={i.label} value={i.value} note={i.note} />)}</KpiRow>
    </div>
  );
}

/** A plain icon for each kind of figure, picked from its label; a page can pass its own. */
const KPI_ICONS: [RegExp, LucideIcon][] = [
  [/variance/i, Scale], [/deduction/i, CircleMinus], [/net result/i, Coins], [/profit/i, ChartLine], [/overdue/i, AlarmClock],
  [/blocked|hold/i, CirclePause], [/progress/i, Gauge], [/completed/i, CircleCheck], [/schedule/i, CalendarClock],
  [/awaiting|pending|outstanding/i, Hourglass], [/collected/i, HandCoins], [/reserved/i, Lock], [/committed/i, FileCheck],
  [/remaining|available/i, PiggyBank], [/net pay|gross pay|released/i, Banknote], [/expected|forecast/i, Target],
  [/revenue|sales|realised/i, TrendingUp], [/allocated|^budget$/i, Wallet], [/used|spend|posted|expense/i, Receipt],
];
const iconFor = (label: string) => KPI_ICONS.find(([re]) => re.test(label))?.[1] ?? ChartNoAxesColumn;

/**
 * KPI card: round icon and a menu along the top, then the label, the figure and a supporting line.
 * The first card in a row is filled with MET pink.
 */
export function Kpi({ label, value, delta, note, tone, wrap = false, icon }: { label: string; value: ReactNode; delta?: ReactNode; note?: ReactNode; tone?: "bad"; wrap?: boolean; icon?: LucideIcon }) {
  return (
    <div className={styles.kpi}>
      <dt className={styles.kpiLabel}><span className={styles.kpiIcon} aria-hidden="true">{createElement(icon ?? iconFor(label), { size: 24, strokeWidth: 2.2 })}</span>{label}</dt>
      <dd className={styles.kpiValue} data-kpi-value="" data-tone={tone} data-wrap={wrap || undefined}>{value}</dd>
      {(delta || note) && <dd className={styles.kpiFoot}>{delta}{note && <span className={styles.kpiNote}>{note}</span>}</dd>}
      <dd className={styles.kpiMenuSlot}><KpiMenu label={label} /></dd>
    </div>
  );
}

/** The card's menu: copy the figure as shown. */
function KpiMenu({ label }: { label: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", close); document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [open]);
  function copy() {
    const card = box.current?.closest("dl > div");
    const figure = card?.querySelector("dd[data-kpi-value]") as HTMLElement | null;
    const text = label + ": " + (figure?.innerText ?? "");
    navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => { setCopied(false); setOpen(false); }, 900); }, () => setOpen(false));
  }
  return (
    <div className={styles.kpiMenu} ref={box}>
      <button type="button" className={styles.kpiMenuBtn} aria-label={"More for " + label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}><EllipsisVertical size={16} aria-hidden="true" /></button>
      {open && <div className={styles.kpiMenuList} role="menu"><button type="button" role="menuitem" onClick={copy}><Copy size={14} aria-hidden="true" />{copied ? "Copied" : "Copy figure"}</button></div>}
    </div>
  );
}

/** Small bordered pill with a direction mark: green when welcome, red when not, grey when neutral. */
export function Delta({ tone, dir, children }: { tone: "good" | "bad" | "neutral"; dir?: "up" | "down"; children: ReactNode }) {
  return (
    <span className={styles.delta} data-tone={tone}>
      {dir && <i className={styles.tri} data-dir={dir} aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Percentage of plan reached, red only when flagged (spend over plan; revenue or work under it). */
export function PlanDelta({ plan, actual, basis, suffix = "", neutral = false }: { plan: number | null; actual: number; basis: Basis; suffix?: string; neutral?: boolean }) {
  const c = compare(plan, actual, basis);
  if (c.percent === null) return <Delta tone="neutral">No plan</Delta>;
  const bad = !neutral && (basis === "spend" ? c.tone === "over" : c.tone === "under");
  const met = !neutral && basis !== "spend" && c.tone !== "under";
  return (
    <Delta tone={bad ? "bad" : met ? "good" : "neutral"} dir={bad ? (basis === "spend" ? "up" : "down") : met && c.tone === "over" ? "up" : undefined}>
      {c.percent.toFixed(1)}%{suffix}
      <span className={styles.srOnly}> ({c.label})</span>
    </Delta>
  );
}

/** Change on the previous month as a delta pill, or null when there is only one month. */
export function TrendDelta({ series, basis, suffix = "" }: { series: { period: string; value: number }[]; basis: Basis; suffix?: string }) {
  const t = trend(series);
  if (t.direction === "none" || t.percent === null) return null;
  if (t.direction === "flat") return <Delta tone="neutral">0%{suffix}</Delta>;
  const bad = basis === "spend" ? t.direction === "up" : t.direction === "down";
  return <Delta tone={bad ? "bad" : "good"} dir={t.direction === "up" ? "up" : "down"}>{t.percent > 0 ? "+" : "\u2212"}{Math.abs(t.percent)}%{suffix}</Delta>;
}

/** The headline figure of a chart card, with its date line and a comparison on the right. */
export function Headline({ value, sub, compare: cmp }: { value: ReactNode; sub?: ReactNode; compare?: ReactNode }) {
  return (
    <div className={styles.headline}>
      <div>
        <p className={styles.headValue}>{value}</p>
        {sub && <p className={styles.headSub}>{sub}</p>}
      </div>
      {cmp && <div className={styles.headCompare}>{cmp}</div>}
    </div>
  );
}

/* ---- Column chart --------------------------------------------------------------- */

export interface Column {
  key: string;
  label: string;
  value: number;
  /** Printed inside the column; defaults to nothing. */
  display?: string;
  highlight?: boolean;
}

/**
 * Soft rounded columns on one scale, the highlighted one in MET pink, its value printed inside,
 * and an optional dashed average line with a tag.
 */
export function ColumnChart({ columns, average, name, max, height = 190, highlightLabel, averageLabel = "Average" }: {
  columns: Column[]; average?: { value: number; label: string }; name: string; max?: number; height?: number;
  /** What the pink column stands for, shown in the legend under the chart. */
  highlightLabel?: string;
  /** What the dashed line stands for. */
  averageLabel?: string;
}) {
  if (columns.length === 0) return null;
  const top = Math.max(max ?? 0, ...columns.map((c) => c.value), average?.value ?? 0, 1);
  const h = (v: number) => fill(((v > 0 ? v : 0) / top) * 100);
  return (
    <figure className={styles.chart} style={{ minHeight: height }} role="img" aria-label={`${name}: ${columns.map((c) => `${c.label} ${c.display ?? c.value}`).join(", ")}${average ? `. ${average.label}` : ""}`}>
      <div className={styles.plot}>
        {columns.map((c) => (
          <div key={c.key} className={styles.col}>
            <div className={styles.colTrack}>
              <span className={styles.colBar} data-on={c.highlight || undefined} style={{ height: `max(${h(c.value)}%, 30px)` }}>
                {c.display && <em>{c.display}</em>}
              </span>
            </div>
            <span className={styles.colLabel} data-on={c.highlight || undefined} title={c.label}>{c.label}</span>
          </div>
        ))}
      </div>
      {(highlightLabel || (average && average.value > 0)) && (
        <figcaption className={styles.legend}>
          {highlightLabel && columns.some((c) => c.highlight) && <span><i className={styles.keyBar} data-on="" aria-hidden="true" />{highlightLabel}</span>}
          {highlightLabel && columns.some((c) => !c.highlight) && <span><i className={styles.keyBar} aria-hidden="true" />Others</span>}
          {average && average.value > 0 && <span className={styles.keyAvg}>{averageLabel}: <strong>{average.label.replace(/^Avg( forecast)? /, "")}</strong></span>}
        </figcaption>
      )}
    </figure>
  );
}

/* ---- Tinted list ------------------------------------------------------------------ */

export interface ListItem {
  key: string;
  title: ReactNode;
  meta?: ReactNode;
  value?: ReactNode;
  badge?: ReactNode;
  tint: Tint;
}

/** Items as soft tinted rows, like a schedule: title and detail on the left, figure and badge on the right. */
export function TintList({ items, group, legend }: { items: ListItem[]; group?: string; legend?: { tint: Tint; label: string }[] }) {
  const used = legend?.filter((l) => items.some((i) => i.tint === l.tint));
  return (
    <div className={styles.listWrap}>
      {group && <p className={styles.listGroup}>{group}</p>}
      {used && used.length > 0 && <p className={styles.legend}>{used.map((l) => <span key={l.tint}><i className={styles.keyTint} data-tint={l.tint} aria-hidden="true" />{l.label}</span>)}</p>}
      <ul className={styles.list}>
        {items.map((i) => (
          <li key={i.key} className={styles.item} data-tint={i.tint}>
            <div className={styles.itemText}>
              <span className={styles.itemTitle}>{i.title}</span>
              {i.meta && <span className={styles.itemMeta}>{i.meta}</span>}
            </div>
            {(i.value || i.badge) && (
              <div className={styles.itemEnd}>
                {i.value && <span className={styles.itemValue}>{i.value}</span>}
                {i.badge}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---- Statement ---------------------------------------------------------------------- */

export interface StatementLine {
  key: string;
  label: string;
  amount: number | null;
  kind?: "line" | "less" | "total";
  note?: string;
  bad?: boolean;
}

/**
 * A P&L statement in one list: each row is its label, a short bar for its size against revenue, its share and
 * its exact amount. Subtotals sit in soft bands. A line that cannot be worked out says so, with the reason.
 */
export function Statement({ lines, format, base, name }: { lines: StatementLine[]; format: (n: number) => string; base: number; name: string }) {
  return (
    <dl className={styles.statement} aria-label={name}>
      {lines.map((l, i) => {
        const kind = l.kind ?? "line";
        const share = l.amount === null || base <= 0 ? null : shareOf(Math.abs(l.amount), base);
        const first = i === 0;
        const tone = first ? "start" : kind === "less" ? "less" : l.bad ? "loss" : "total";
        return (
          <div key={l.key} className={styles.sLine} data-kind={kind} data-bad={l.bad || undefined}>
            <dt className={styles.sLabel}>
              {kind === "less" && <span className={styles.sLess}>Less</span>}
              <span>{l.label}</span>
            </dt>
            {share !== null && <dd className={styles.sTrack} aria-hidden="true"><span className={styles.sBar} data-tone={tone} style={{ width: Math.max(1.5, fill(share)) + "%" }} /></dd>}
            {share !== null && !first && (
              <dd className={styles.sShare} data-over={(share > 100 && kind !== "total") || undefined}>
                {(kind === "total" && (l.amount ?? 0) < 0 ? "\u2212" : "") + share + "%" + (kind === "total" ? " margin" : "")}
              </dd>
            )}
            <dd className={styles.sAmount}>
              {l.amount === null ? <span className={styles.sMissing}>Incomplete</span> : <>{kind === "less" && <span aria-label="minus">{"\u2212"}</span>}{format(l.amount)}</>}
            </dd>
            {l.amount === null && <dd className={styles.sNote}>{l.note ?? "Needs every figure above"}</dd>}
          </div>
        );
      })}
    </dl>
  );
}

/* ---- Line chart ------------------------------------------------------------------------- */

/** Months from several series lined up on one axis; a month a series has no figure for counts as zero. */
export function alignMonths(lists: { period: string; value: number }[][]) {
  const periods = Array.from(new Set(lists.flatMap((l) => l.map((p) => p.period)))).sort();
  return { periods, values: lists.map((l) => periods.map((p) => l.find((x) => x.period === p)?.value ?? 0)) };
}

export interface LineSeries {
  key: string;
  label: string;
  /** "main" is MET pink; "alt" is the MET teal. */
  tone: "main" | "alt";
  values: number[];
}

/** Round axis steps: the top of the scale and the ticks up to it. */
function niceTicks(max: number, whole = false) {
  if (!(max > 0)) return { top: 1, ticks: [0, 1] };
  const rough = max / 4, pow = 10 ** Math.floor(Math.log10(rough)), f = rough / pow;
  let step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * pow;
  if (whole) step = Math.max(1, Math.ceil(step));
  const n = Math.ceil(max / step - 1e-9);
  return { top: step * n, ticks: Array.from({ length: n + 1 }, (_, i) => i * step) };
}

/** A smooth curve through the points that never overshoots between them (monotone cubic). */
function curve(pts: [number, number][]) {
  const n = pts.length;
  if (n < 2) return "";
  const dx = pts.slice(1).map((p, i) => p[0] - pts[i][0]);
  const d = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / dx[i]);
  const m = pts.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], sq = a * a + b * b;
    if (sq > 9) { const t = 3 / Math.sqrt(sq); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  let path = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    path += ` C${pts[i][0] + h},${pts[i][1] + m[i] * h} ${pts[i + 1][0] - h},${pts[i + 1][1] - m[i + 1] * h} ${pts[i + 1][0]},${pts[i + 1][1]}`;
  }
  return path;
}

/**
 * Smooth area lines over time: one or two series, dashed guides with a labelled scale, a legend, and a card
 * that follows the pointer (or keyboard focus) and defaults to the latest month. One month alone is drawn as a column.
 */
export function LineChart({ labels, fullLabels, series, format, name, height = 220, whole = false }: {
  labels: string[]; fullLabels?: string[]; series: LineSeries[]; format: (n: number) => string; name: string; height?: number;
  /** Counts: the scale steps in whole numbers. */
  whole?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const n = labels.length;
  const [hover, setHover] = useState<number | null>(null);
  if (n === 0 || series.length === 0) return null;
  if (n < 2) {
    return <ColumnChart name={name} height={height} columns={[{ key: "only", label: labels[0], value: series[0].values[0], display: whole ? String(series[0].values[0]) : compact(series[0].values[0]), highlight: true }]} />;
  }
  const active = hover ?? n - 1;
  const { top, ticks } = niceTicks(Math.max(...series.flatMap((x) => x.values)), whole);
  const xs = (i: number) => 4 + (i / (n - 1)) * 92;
  const ys = (v: number) => 100 - (Math.max(0, v) / top) * 100;
  const full = fullLabels ?? labels;
  const hiY = Math.min(...series.map((x) => ys(x.values[active])));
  return (
    <figure className={styles.lc} role="img" aria-label={`${name}: ${series.map((x) => `${x.label} ${labels.map((l, i) => `${l} ${whole ? x.values[i] : compact(x.values[i])}`).join(", ")}`).join(". ")}`}>
      <p className={styles.legend}>{series.map((x) => <span key={x.key}><i className={styles.lcKey} data-tone={x.tone} aria-hidden="true" />{x.label}</span>)}</p>
      <div className={styles.lcBody} style={{ height }}>
        <div className={styles.lcY} aria-hidden="true">{ticks.map((t) => <span key={t} style={{ top: ys(t) + "%" }}>{t === 0 ? "0" : compact(t, "")}</span>)}</div>
        <div className={styles.lcPlot} onMouseLeave={() => setHover(null)}>
          {ticks.map((t) => <span key={t} className={styles.lcGuide} style={{ top: ys(t) + "%" }} aria-hidden="true" />)}
          <svg className={styles.lcSvg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              {series.map((x) => (
                <linearGradient key={x.key} id={`${uid}${x.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" className={styles.lcStop} data-tone={x.tone} stopOpacity="0.2" />
                  <stop offset="100%" className={styles.lcStop} data-tone={x.tone} stopOpacity="0" />
                </linearGradient>
              ))}
            </defs>
            {series.map((x) => {
              const pts = x.values.map((v, i) => [xs(i), ys(v)] as [number, number]);
              const line = curve(pts);
              return (
                <g key={x.key}>
                  <path d={`${line} L${pts[n - 1][0]},100 L${pts[0][0]},100 Z`} fill={`url(#${uid}${x.key})`} />
                  <path d={line} className={styles.lcLine} data-tone={x.tone} fill="none" vectorEffect="non-scaling-stroke" />
                </g>
              );
            })}
          </svg>
          {series.map((x) => <i key={x.key} className={styles.lcDot} data-tone={x.tone} style={{ left: xs(active) + "%", top: ys(x.values[active]) + "%" }} aria-hidden="true" />)}
          <div className={styles.lcTip} style={{ left: xs(active) + "%", top: hiY + "%" }} data-side={xs(active) < 22 ? "left" : xs(active) > 78 ? "right" : undefined} data-below={hiY < 48 || undefined} aria-hidden="true">
            <b>{full[active]}</b>
            {series.map((x) => <span key={x.key}><i className={styles.lcKey} data-tone={x.tone} />{x.label}<strong>{format(x.values[active])}</strong></span>)}
          </div>
          {labels.map((l, i) => (
            <button key={l + i} type="button" className={styles.lcHit} style={{ left: `${(xs(i) - 46 / (n - 1) / 1)}%`, width: `${92 / (n - 1)}%` }}
              aria-label={`${full[i]}: ${series.map((x) => `${x.label} ${format(x.values[i])}`).join(", ")}`}
              onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} />
          ))}
        </div>
        <div className={styles.lcX} aria-hidden="true">{labels.map((l, i) => <span key={l + i} data-on={i === active || undefined} style={{ left: xs(i) + "%" }}>{l}</span>)}</div>
      </div>
    </figure>
  );
}

/* ---- Donut ------------------------------------------------------------------------------ */

export interface DonutItem { key: string; label: string; value: number; display: string; detail?: string; /** Overrides the palette colour, e.g. for a status colour. */ color?: string }

/**
 * A segmented ring with a percentage tag on each segment and a legend beside it: colour dot, name, detail and
 * amount. Only for parts of a whole; a segment of zero is listed in the legend but not drawn.
 */
export function Donut({ items, name, center }: { items: DonutItem[]; name: string; center?: { value: string; label: string } }) {
  const total = items.reduce((n, i) => n + Math.max(0, i.value), 0);
  if (total <= 0) return <p className={styles.note}>Nothing to show yet.</p>;
  const R = 38, C = 2 * Math.PI * R, GAP = 15;
  const parts = items.map((it, idx) => {
    const frac = Math.max(0, it.value) / total;
    const start = items.slice(0, idx).reduce((n, x) => n + Math.max(0, x.value), 0) / total;
    return { ...it, idx, frac, start, pct: Math.round(frac * 100) };
  });
  const drawn = parts.filter((p) => p.frac > 0);
  return (
    <figure className={styles.donut} role="img" aria-label={`${name}: ${parts.map((p) => `${p.label} ${p.pct}%`).join(", ")}`}>
      <div className={styles.ring} data-center={center ? "" : undefined}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {drawn.map((p) => {
            const len = Math.max(0.5, p.frac * C - (drawn.length > 1 ? GAP : 0));
            return <circle key={p.key} cx="50" cy="50" r={R} fill="none" strokeWidth="11" strokeLinecap="round" className={styles.seg} data-i={p.idx % 4} style={p.color ? { stroke: p.color } : undefined}
              strokeDasharray={`${len.toFixed(2)} ${C.toFixed(2)}`} transform={`rotate(${(-90 + p.start * 360 + (drawn.length > 1 ? (GAP / C) * 180 : 0)).toFixed(2)} 50 50)`} />;
          })}
        </svg>
        {center && <span className={styles.ringCenter} aria-hidden="true"><b>{center.value}</b>{center.label}</span>}
        {drawn.filter((p) => p.frac >= 0.06).map((p) => {
          const a = (-90 + (p.start + p.frac / 2) * 360) * (Math.PI / 180);
          return <span key={p.key} className={styles.ringTag} style={{ left: (50 + R * Math.cos(a)).toFixed(2) + "%", top: (50 + R * Math.sin(a)).toFixed(2) + "%" }} aria-hidden="true">{p.pct}%</span>;
        })}
      </div>
      <ul className={styles.donutLegend}>
        {parts.map((p) => (
          <li key={p.key}>
            <i className={styles.dot} data-i={p.idx % 4} style={p.color ? { background: p.color } : undefined} aria-hidden="true" />
            <span className={styles.donutName}>{p.label}{p.detail && <small>{p.detail}</small>}</span>
            <span className={styles.donutValue}>{p.display}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
