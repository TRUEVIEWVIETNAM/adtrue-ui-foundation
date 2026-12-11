import { Chart, ChartCell, ChartCells } from "@adtrue/react";
import type { CSSProperties } from "react";

const days = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const hours = Array.from({ length: 24 }, (_, h) => h);
const pad = (n: number) => String(n).padStart(2, "0");
/** Level 0–4 by hour of day, one step lower at the weekend. */
const level = (d: number, h: number) => {
  const base = h < 6 ? 0 : h < 9 ? 2 : h < 12 ? 3 : h < 14 ? 4 : h < 18 ? 3 : h < 21 ? 4 : 1;
  return d >= 5 ? Math.max(0, base - 1) : base;
};
const plays = [0, 40, 120, 260, 480];

export default function Example() {
  return (
    <Chart
      type="heatmap"
      title="Lượt phát theo giờ"
      titleId="hm-t"
      meta="Tuần này"
      legend={[
        { level: 0, label: "0" },
        { level: 1, label: "1–99" },
        { level: 2, label: "100–199" },
        { level: 3, label: "200–399" },
        { level: 4, label: "400 trở lên" },
      ]}
    >
      <ChartCells style={{ "--at-chart-cols": 24 } as CSSProperties} aria-hidden="true">
        <span className="at-chart__axis" />
        {hours.map((h) => (
          <span key={h} className="at-chart__axis">{h % 3 === 0 ? pad(h) : null}</span>
        ))}
        {days.map((day, d) => [
          <span key={day} className="at-chart__axis">{day}</span>,
          ...hours.map((h) => <ChartCell key={`${day}-${h}`} data-level={level(d, h)} title={`${day} ${pad(h)}:00: ${plays[level(d, h)]} lượt`} />),
        ])}
      </ChartCells>
      <div className="at-sr-only">
        <table>
          <caption>Lượt phát theo giờ, tuần này</caption>
          <tbody>
            <tr><th scope="col">Ngày</th>{hours.map((h) => <th key={h} scope="col">{pad(h)}:00</th>)}</tr>
            {days.map((day, d) => (
              <tr key={day}><th scope="row">{day}</th>{hours.map((h) => <td key={h}>{plays[level(d, h)]}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </Chart>
  );
}
