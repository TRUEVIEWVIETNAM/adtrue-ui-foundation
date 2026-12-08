// Chart.js with the AdTRUE theme (spec 2026-12-04-transcoder-feedback-1.7 §5).
// Colours, font and number format come from the --at-* tokens of the canvas; when the colour scheme changes
// (prefers-color-scheme or data-theme on any ancestor), every chart made here is recoloured.
// Chart.js is passed in, so this module works with the bundled adtrue-chart.js and with a project's own chart.js.
import type { Chart as ChartType, ChartConfiguration } from "chart.js";
import { installDateAdapter } from "./chart-date";

export { adtrueDateAdapter, installDateAdapter } from "./chart-date";

type ChartCtor = typeof ChartType;
type AnyChart = ChartType;

const SERIES = 8;
/** Datasets whose colours this module set (a colour the project set is left alone). */
const themed = new WeakMap<object, { background: boolean; border: boolean; hoverBorder: boolean; point: boolean }>();
/** Per chart: the scales whose grid.display the project set (their grid is left alone). */
const ownGrid = new WeakMap<object, Set<string>>();
/** Chart types whose dataset colours go per data point (one colour per slice). */
const PER_POINT = new Set(["doughnut", "pie", "polarArea"]);
const charts = new Set<AnyChart>();
let watching = false;

const token = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(`--at-${name}`).trim();

/** A chart colour by role: series 1–8 (--at-color-chart-n) or a status (--at-color-<status>-filled). */
export type AtColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | "success" | "warning" | "danger" | "info";

declare module "chart.js" {
  interface ControllerDatasetOptions {
    /** AdTRUE colour of the dataset; recoloured when light / dark changes. */
    atColor?: AtColor;
  }
}

/** The colour of `name` under the tokens that apply to `el` (default: the document). */
export function chartColor(name: AtColor, el: Element = document.documentElement): string {
  return token(el, typeof name === "number" ? `color-chart-${name}` : `color-${name}-filled`);
}

/** `color` at opacity `a` as rgba(); accepts #rgb, #rrggbb, rgb() and rgba(). A colour it cannot read is returned as is. */
export function alpha(color: string, a: number): string {
  const c = color.trim();
  let rgb: number[] | undefined;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((x) => x + x).join("") : hex[1];
    rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  } else {
    const fn = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(c);
    if (fn) rgb = [fn[1], fn[2], fn[3]].map(Number);
  }
  return rgb ? `rgba(${rgb.join(", ")}, ${a})` : color;
}

/** Colours and font read from the tokens that apply to `el`. */
function palette(el: Element) {
  return {
    series: Array.from({ length: SERIES }, (_, i) => token(el, `color-chart-${i + 1}`)),
    text: token(el, "color-text"),
    muted: token(el, "color-text-muted"),
    border: token(el, "color-border"),
    surface: token(el, "color-surface"),
    grid: token(el, "color-surface-hover") || token(el, "color-border"),
    font: token(el, "font-sans") || "Inter, sans-serif",
    size: parseFloat(token(el, "font-size-xs")) || 12,
  };
}

const px = (el: Element, name: string, fallback: number) => parseFloat(token(el, name)) || fallback;
const prefersReducedMotion = () =>
  typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/**
 * Sets Chart.defaults from the tokens of the document: font, colours, tooltip, vi-VN numbers, and the AdTRUE look
 * (rounded gapped bars, no axis lines, thin lines without points, rounded tooltip, 500ms load animation). Defaults only:
 * options a project sets on a chart win.
 */
export function applyAdtrueTheme(Chart: ChartCtor, el: Element = document.documentElement): void {
  const p = palette(el);
  const reduced = prefersReducedMotion();
  installDateAdapter();
  const set = (scope: string, values: Record<string, unknown>) => (Chart.defaults as unknown as { set: (s: string, v: object) => void }).set(scope, values);
  set("animation", { duration: reduced ? 0 : 500, easing: "easeOutQuart" });
  set("datasets.bar", { borderRadius: px(el, "radius-xs", 4), borderSkipped: "start", maxBarThickness: 28, categoryPercentage: 0.7, barPercentage: 0.85 });
  set("datasets.line", { borderWidth: 2, pointRadius: 0, pointHoverRadius: 4, pointHoverBorderWidth: 2, tension: 0.35 });
  set("datasets.doughnut", { borderWidth: 2 });
  set("scale", { border: { display: false }, ticks: { padding: 8, maxRotation: 0, autoSkipPadding: 12 } });
  set("scales.linear", { ticks: { maxTicksLimit: 5 } });
  const overrides = Chart.overrides as unknown as Record<string, Record<string, unknown> | undefined>;
  // Tooltips show for the whole column / x position, not only on a hit (bars are thin, so a hit is hard to aim).
  if (overrides.line) overrides.line.interaction = { mode: "index", intersect: false };
  if (overrides.bar) overrides.bar.interaction = { mode: "index", intersect: false };
  // Chart.js eases tooltips and hover states over 400ms, which reads as lag; keep a short, quiet transition.
  set("transitions.active", { animation: { duration: reduced ? 0 : 120 } });
  // Custom transition for theme switches: recolours in 120ms (0ms under reduced motion) without activating hover styles.
  set("transitions.recolor", { animation: { duration: reduced ? 0 : 120 } });
  if (overrides.doughnut) overrides.doughnut.cutout = "68%";
  Chart.defaults.font.family = p.font;
  Chart.defaults.font.size = p.size;
  Chart.defaults.color = p.muted;
  Chart.defaults.borderColor = p.border;
  Chart.defaults.locale = "vi-VN";
  const tooltip = Chart.defaults.plugins.tooltip;
  tooltip.backgroundColor = p.surface;
  tooltip.titleColor = p.text;
  tooltip.bodyColor = p.text;
  tooltip.borderColor = p.border;
  tooltip.borderWidth = 1;
  tooltip.cornerRadius = px(el, "radius-md", 8);
  tooltip.padding = { x: 12, y: 8 } as never;
  tooltip.usePointStyle = true;
  tooltip.boxPadding = 4;
  tooltip.animation = { duration: reduced ? 0 : 120 } as never;
}

/** Applies the theme of the canvas to one chart: series colours (unless set by the project), ticks, grid, legend. */
/** Dataset colours from the tokens that apply to `el`; runs before the chart is built too, so the first frame is in colour. */
function paintData(data: { datasets?: object[] } | undefined, chartType: string, el: Element): void {
  const p = palette(el);
  (data?.datasets ?? []).forEach((ds, i) => {
    const d = ds as unknown as Record<string, unknown>;
    let mine = themed.get(ds);
    if (!mine) {
      mine = { background: d.backgroundColor === undefined, border: d.borderColor === undefined, hoverBorder: d.pointHoverBorderColor === undefined, point: d.pointBackgroundColor === undefined };
      themed.set(ds, mine);
    }
    const type = (d.type as string | undefined) ?? chartType;
    const at = d.atColor as AtColor | undefined;
    const color = at !== undefined ? chartColor(at, el) : p.series[i % SERIES];
    if (PER_POINT.has(type)) {
      // One colour per slice, a surface-coloured gap between slices.
      if (mine.background) d.backgroundColor = at !== undefined ? color : ((d.data as unknown[] | undefined) ?? []).map((_, j) => p.series[j % SERIES]);
      if (mine.border) d.borderColor = p.surface;
      return;
    }
    const area = type === "line" && d.fill !== undefined && d.fill !== false;
    if (mine.background) d.backgroundColor = area ? alpha(color, 0.16) : color;
    if (mine.border) d.borderColor = color;
    if (mine.hoverBorder && type === "line") d.pointHoverBorderColor = p.surface;
    // Points and the tooltip swatch of an area series keep the full colour, not the 16% fill.
    if (mine.point && area) d.pointBackgroundColor = color;
  });
}

/** Applies the theme of the canvas to one chart: dataset colours (unless set by the project), ticks, grid, legend. */
function paint(chart: AnyChart): void {
  const p = palette(chart.canvas);
  paintData(chart.data, (chart.config as unknown as { type: string }).type, chart.canvas);
  const o = chart.options as unknown as Record<string, any>;
  // The grid of the category axis (the index axis) is off unless the project turned it on.
  const own = ownGrid.get(chart) ?? new Set<string>();
  const indexAxis = o.indexAxis ?? "x";
  for (const [id, axis] of Object.entries<any>(o.scales ?? {})) {
    const scale = (chart.scales as Record<string, { axis?: string } | undefined>)[id];
    axis.ticks = { ...(axis.ticks ?? {}), color: p.muted };
    axis.grid = { ...(axis.grid ?? {}), color: p.grid, ...(!own.has(id) && scale?.axis === indexAxis ? { display: false } : {}) };
    axis.border = { ...(axis.border ?? {}), color: p.border };
  }
  o.plugins ??= {};
  o.plugins.legend = { ...(o.plugins.legend ?? {}), labels: { ...(o.plugins.legend?.labels ?? {}), color: p.text } };
  o.plugins.tooltip = { ...(o.plugins.tooltip ?? {}), backgroundColor: p.surface, titleColor: p.text, bodyColor: p.text, borderColor: p.border, borderWidth: 1 };
}

function watch(Chart: ChartCtor): void {
  if (watching || typeof window === "undefined") return;
  watching = true;
  const repaint = () => {
    // Tokens change in the same frame as the attribute / media change; read them on the next frame.
    requestAnimationFrame(() => {
      applyAdtrueTheme(Chart);
      for (const c of charts) {
        if (!c.canvas?.isConnected) {
          charts.delete(c);
          continue;
        }
        paint(c);
        // Custom "recolor" transition updates shared colours in 120ms / 0ms without activating hover styles or replaying the 500ms load animation.
        c.update("recolor" as never);
      }
    });
  };
  window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener("change", repaint);
  window.matchMedia?.("(prefers-reduced-motion: reduce)").addEventListener("change", () => applyAdtrueTheme(Chart));
  new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"], subtree: true });
}

/** Creates a Chart.js chart on `canvas` with the AdTRUE theme; it follows light / dark changes by itself. */
export function createChart(Chart: ChartCtor, canvas: HTMLCanvasElement, config: ChartConfiguration): AnyChart {
  applyAdtrueTheme(Chart);
  watch(Chart);
  // Chart.js fills config.options.scales with its defaults: read what the project set before building the chart.
  const userScales = ((config.options as { scales?: Record<string, { grid?: { display?: unknown } }> } | undefined)?.scales) ?? {};
  const own = new Set(Object.keys(userScales).filter((id) => userScales[id]?.grid?.display !== undefined));
  paintData(config.data as { datasets?: object[] }, (config as { type: string }).type, canvas);
  const options = (config.options ?? {}) as { indexAxis?: string; interaction?: { axis?: string } };
  // Index-mode tooltips find the column along options.interaction.axis ("x" unless set), not indexAxis:
  // on horizontal bars they would name the wrong row.
  if (options.indexAxis === "y" && options.interaction?.axis === undefined) {
    config.options = { ...options, interaction: { ...options.interaction, axis: "y" } } as typeof config.options;
  }
  // Forget the chart as soon as it is destroyed (dashboards refresh with destroy() + create()).
  config.plugins = [...(config.plugins ?? []), { id: "adtrue-theme", afterDestroy: (c: AnyChart) => void charts.delete(c) }];
  const chart = new Chart(canvas, config);
  ownGrid.set(chart, own);
  // Scales exist once the chart is built: theme them, then run the initial draw (animating unless disabled).
  paint(chart);
  chart.update();
  charts.add(chart);
  return chart;
}
