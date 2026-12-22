"use client";
import { Donut } from "@/components/summary/Summary";

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  centerLabel: string;
  centerValue: string;
  /** Kept for existing callers; the ring now sizes itself. */
  size?: number;
  /** Formats each segment's legend value; defaults to a rounded percentage of the total. */
  formatValue?: (segment: DonutSegment, total: number) => string;
}

/** Ring chart for parts of a whole. A thin wrapper over the shared segmented donut, so every ring looks the same. */
export function DonutChart({ segments, centerLabel, centerValue, formatValue }: DonutChartProps) {
  const total = segments.reduce((n, s) => n + s.value, 0);
  const show = formatValue ?? ((s: DonutSegment, t: number) => `${t > 0 ? Math.round((s.value / t) * 100) : 0}%`);
  return (
    <Donut
      name={`${centerLabel} ${centerValue}`}
      center={{ value: centerValue, label: centerLabel }}
      items={segments.map((s) => ({ key: s.label, label: s.label, value: s.value, display: show(s, total), color: s.color }))}
    />
  );
}
