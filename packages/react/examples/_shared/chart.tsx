import { seriesClass } from "@adtrue/react";

export const chartLegend = [
  { label: "Lượt phát", series: 1 as const },
  { label: "Kế hoạch", series: 2 as const },
];

const bars = [
  [10, 40, 60],
  [50, 18, 82],
  [90, 55, 45],
  [130, 10, 90],
  [170, 30, 70],
];
const days = ["T2", "T3", "T4", "T5", "T6"];

/** Demo bar chart (SVG) used by the chart examples. */
export function DemoBars() {
  return (
    <svg viewBox="0 0 210 120" width="100%" height="100%" aria-hidden="true" focusable="false">
      {bars.map(([x, y, h]) => (
        <rect key={x} className={seriesClass(1)} x={x} y={y} width={24} height={h} rx={3} />
      ))}
      {days.map((d, i) => (
        <text key={d} className="at-chart__axis" x={22 + i * 40} y={116} textAnchor="middle">{d}</text>
      ))}
    </svg>
  );
}
