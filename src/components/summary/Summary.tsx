import type { ReactNode } from "react";
import { compare, fill, shareOf, trend, type Basis } from "@/lib/executive-summary";
import styles from "./Summary.module.css";

/*
  Executive summary, dashboard-card style: a figures card (key metrics divided by hairlines,
  each with a delta pill), then a chart card and a list card side by side.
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

export function Card({ title, subtitle, aside, children }: { title: string; subtitle?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.card}>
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

/** The key figures, divided by hairlines; the clip hides the dividers on the outer edges however the row wraps. */
export function KpiRow({ children, label = "Key figures" }: { children: ReactNode; label?: string }) {
  return (
    <div className={styles.kpiClip}>
      <dl className={styles.kpis} aria-label={label}>{children}</dl>
    </div>
  );
}

export function Kpi({ label, value, delta, note, tone, wrap = false }: { label: string; value: ReactNode; delta?: ReactNode; note?: ReactNode; tone?: "bad"; wrap?: boolean }) {
  return (
    <div className={styles.kpi}>
      <dt>{label}</dt>
      <dd className={styles.kpiLine}>
        <span className={styles.kpiValue} data-tone={tone} data-wrap={wrap || undefined}>{value}</span>
        {delta}
      </dd>
      {note && <dd className={styles.kpiNote}>{note}</dd>}
    </div>
  );
}

/** Small bordered pill with a direction mark: green when welcome, red when not, grey when neutral. */
export function Delta({ tone, dir, children }: { tone: "good" | "bad" | "neutral"; dir?: "up" | "down"; children: ReactNode }) {
  return (
    <span className={styles.delta} data-tone={tone}>
      {children}
      {dir && <i className={styles.tri} data-dir={dir} aria-hidden="true" />}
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
export function TrendDelta({ series, basis }: { series: { period: string; value: number }[]; basis: Basis }) {
  const t = trend(series);
  if (t.direction === "none" || t.percent === null) return null;
  if (t.direction === "flat") return <Delta tone="neutral">0%</Delta>;
  const bad = basis === "spend" ? t.direction === "up" : t.direction === "down";
  return <Delta tone={bad ? "bad" : "good"} dir={t.direction === "up" ? "up" : "down"}>{t.percent > 0 ? "+" : "\u2212"}{Math.abs(t.percent)}%</Delta>;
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
export function ColumnChart({ columns, average, name, max, height = 190 }: {
  columns: Column[]; average?: { value: number; label: string }; name: string; max?: number; height?: number;
}) {
  if (columns.length === 0) return null;
  const top = Math.max(max ?? 0, ...columns.map((c) => c.value), average?.value ?? 0, 1);
  const h = (v: number) => fill(((v > 0 ? v : 0) / top) * 100);
  return (
    <figure className={styles.chart} style={{ minHeight: height }} role="img" aria-label={`${name}: ${columns.map((c) => `${c.label} ${c.display ?? c.value}`).join(", ")}${average ? `. ${average.label}` : ""}`}>
      <div className={styles.plot} data-avg={(average && average.value > 0) || undefined}>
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
        {average && average.value > 0 && (
          <div className={styles.avg} style={{ bottom: `calc((100% - 36px) * ${h(average.value) / 100} + 36px)` }}>
            <span className={styles.avgTag}>{average.label}</span>
          </div>
        )}
      </div>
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
export function TintList({ items, group }: { items: ListItem[]; group?: string }) {
  return (
    <div className={styles.listWrap}>
      {group && <p className={styles.listGroup}>{group}</p>}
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

/** A P&L statement: each line with its share of the first line drawn as a slim bar. */
export function Statement({ lines, format, base, name }: { lines: StatementLine[]; format: (n: number) => string; base: number; name: string }) {
  return (
    <dl className={styles.statement} aria-label={name}>
      {lines.map((l) => {
        const share = l.amount === null || base <= 0 ? null : shareOf(Math.abs(l.amount), base);
        return (
          <div key={l.key} className={styles.sLine} data-kind={l.kind ?? "line"}>
            <dt>
              {l.kind === "less" && <span className={styles.op} aria-label="less">{"\u2212"}</span>}
              <span>{l.label}{l.note && <span className={styles.sNote}>{l.note}</span>}</span>
            </dt>
            <dd className={styles.sBar} aria-hidden="true">{share !== null && <span style={{ width: fill(share) + "%" }} data-tone={l.kind === "total" ? (l.bad ? "over" : "done") : l.kind === "less" ? "firm" : "used"} />}</dd>
            <dd className={styles.sShare}>{share === null ? "" : `${share}%`}</dd>
            <dd className={styles.sAmount} data-bad={l.bad || undefined}>{l.amount === null ? "Incomplete" : format(l.amount)}</dd>
          </div>
        );
      })}
    </dl>
  );
}
