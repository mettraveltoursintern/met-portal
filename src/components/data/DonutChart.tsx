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
  /** Ring diameter in px — defaults to 120. */
  size?: number;
  /** Formats each segment's legend value — defaults to a rounded percentage of the total. */
  formatValue?: (segment: DonutSegment, total: number) => string;
}

function defaultFormatValue(segment: DonutSegment, total: number) {
  return `${total > 0 ? Math.round((segment.value / total) * 100) : 0}%`;
}

/**
 * Lightweight ring chart via conic-gradient (no charting library) —
 * one main chart, per master brief 4.3 ("at most one main chart near
 * the top"). Segment colors are passed in so callers can stay within
 * MET's palette.
 */
export function DonutChart({
  segments,
  centerLabel,
  centerValue,
  size = 120,
  formatValue = defaultFormatValue,
}: DonutChartProps) {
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
  const holeSize = Math.round(size * 0.7);
  const scale = size / 120;
  const dotSize = Math.round(8 * scale);

  return (
    <div className={styles.wrap}>
      <div
        className={styles.ring}
        style={{ background: `conic-gradient(${gradient})`, width: size, height: size }}
      >
        <div className={styles.hole} style={{ width: holeSize, height: holeSize }}>
          <span className={styles.value} style={{ fontSize: Math.round(size * 0.125) }}>
            {centerValue}
          </span>
          <span className={styles.label} style={{ fontSize: Math.round(size * 0.0875) }}>
            {centerLabel}
          </span>
        </div>
      </div>
      <ul className={styles.legend} style={{ gap: Math.round(10 * scale) }}>
        {segments.map((s) => (
          <li key={s.label}>
            <span className={styles.legendLabel} style={{ fontSize: Math.round(11.5 * scale) }}>
              {s.label}
            </span>
            <span className={styles.legendValueRow}>
              <span
                className={styles.dot}
                style={{ background: s.color, width: dotSize, height: dotSize }}
                aria-hidden="true"
              />
              <span className={styles.legendValue} style={{ fontSize: Math.round(15 * scale) }}>
                {formatValue(s, total)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
