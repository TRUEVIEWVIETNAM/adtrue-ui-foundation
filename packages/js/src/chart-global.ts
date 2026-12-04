// adtrue-chart.js: Chart.js 4 (MIT) bundled with the AdTRUE theme, for pages without a bundler.
//   <script src="/adtrue-ui/adtrue-chart.js" defer></script>
//   AdtrueChart.create(canvas, { type: "bar", data: { labels, datasets: [{ label, data }] } });
import Chart from "chart.js/auto";
import type { ChartConfiguration } from "chart.js";
import { alpha, applyAdtrueTheme, chartColor, createChart, type AtColor } from "./chart";

const AdtrueChart = {
  /** Chart.js itself, for plugins and anything the shortcut does not cover. */
  Chart,
  create: (canvas: HTMLCanvasElement, config: ChartConfiguration) => createChart(Chart, canvas, config),
  applyTheme: (el?: Element) => applyAdtrueTheme(Chart, el),
  /** Colour of a series (1–8) or a status ("success" | "warning" | "danger" | "info") under the current theme. */
  color: (name: AtColor, el?: Element) => chartColor(name, el),
  /** Colour of series n (1–8). */
  series: (n: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, el?: Element) => chartColor(n, el),
  /** A colour at opacity a, e.g. for area fills: alpha(color("info"), 0.16). */
  alpha,
};

(globalThis as unknown as { AdtrueChart: typeof AdtrueChart }).AdtrueChart = AdtrueChart;
export default AdtrueChart;
