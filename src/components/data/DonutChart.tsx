import styles from "./DonutChart.module.css";

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  centerLabel: string;
  centerValue: string;
}

/**
 * Lightweight ring chart via conic-gradient (no charting library) —
 * one main chart, per master brief 4.3 ("at most one main chart near
 * the top"). Segment colors are passed in so callers can stay within
 * MET's palette.
 */
export function DonutChart({ segments, centerLabel, centerValue }: DonutChartProps) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const { stops } = segments.reduce<{ stops: string[]; cursor: number }>(
    (acc, s) => {
      const start = (acc.cursor / total) * 360;
      const nextCursor = acc.cursor + s.value;
      const end = (nextCursor / total) * 360;
      return { stops: [...acc.stops, `${s.color} ${start}deg ${end}deg`], cursor: nextCursor };
    },
    { stops: [], cursor: 0 },
  );
  const gradient = stops.join(", ");

  return (
    <div className={styles.wrap}>
      <div className={styles.ring} style={{ background: `conic-gradient(${gradient})` }}>
        <div className={styles.hole}>
          <span className={styles.value}>{centerValue}</span>
          <span className={styles.label}>{centerLabel}</span>
        </div>
      </div>
      <ul className={styles.legend}>
        {segments.map((s) => (
          <li key={s.label}>
            <span className={styles.dot} style={{ background: s.color }} aria-hidden="true" />
            {s.label}
            <span className={styles.legendValue}>
              {total > 0 ? Math.round((s.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
