/** Demo bar chart in percentage units (no viewBox): axis text keeps its real size at any width. */
export const WEEK: [string, number][] = [["T2", 1120], ["T3", 1260], ["T4", 980], ["T5", 1540], ["T6", 1310], ["T7", 1350], ["CN", 860]];

export function DemoBars({ data = WEEK }: { data?: [string, number][] }) {
  const top = Math.max(...data.map(([, v]) => v)) * 1.1;
  const slot = 100 / data.length;
  const f = (n: number) => `${n.toFixed(2)}%`;
  return (
    <svg width="100%" height="100%" aria-hidden="true" focusable="false">
      {data.map(([d, v], i) => {
        const h = (v / top) * 80;
        return <rect key={d} className="at-chart-series-1" x={f(slot * i + slot * 0.2)} y={f(85 - h)} width={f(slot * 0.6)} height={f(h)} rx={3} />;
      })}
      {data.map(([d], i) => (
        <text key={d} className="at-chart__axis" x={f(slot * i + slot * 0.2 + slot * 0.3)} y="96%" textAnchor="middle">{d}</text>
      ))}
    </svg>
  );
}
