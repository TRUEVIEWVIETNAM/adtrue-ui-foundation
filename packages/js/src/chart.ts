// Chart.js with the AdTRUE theme (spec 2026-12-04-transcoder-feedback-1.7 §5).
// Colours, font and number format come from the --at-* tokens of the canvas; when the colour scheme changes
// (prefers-color-scheme or data-theme on any ancestor), every chart made here is recoloured.
// Chart.js is passed in, so this module works with the bundled adtrue-chart.js and with a project's own chart.js.
import type { Chart as ChartType, ChartConfiguration } from "chart.js";

type ChartCtor = typeof ChartType;
type AnyChart = ChartType;

const SERIES = 8;
/** Datasets whose colours this module set (a colour the project set is left alone). */
const themed = new WeakMap<object, { background: boolean; border: boolean }>();
const charts = new Set<AnyChart>();
let watching = false;

const token = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(`--at-${name}`).trim();

/** Colours and font read from the tokens that apply to `el`. */
function palette(el: Element) {
  return {
    series: Array.from({ length: SERIES }, (_, i) => token(el, `color-chart-${i + 1}`)),
    text: token(el, "color-text"),
    muted: token(el, "color-text-muted"),
    border: token(el, "color-border"),
    surface: token(el, "color-surface"),
    font: token(el, "font-sans") || "Inter, sans-serif",
    size: parseFloat(token(el, "font-size-xs")) || 12,
  };
}

/** Sets Chart.defaults from the tokens of the document: font, text colour, grid colour, tooltip, vi-VN numbers. */
export function applyAdtrueTheme(Chart: ChartCtor, el: Element = document.documentElement): void {
  const p = palette(el);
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
}

/** Applies the theme of the canvas to one chart: series colours (unless set by the project), ticks, grid, legend. */
function paint(chart: AnyChart): void {
  const p = palette(chart.canvas);
  chart.data.datasets.forEach((ds, i) => {
    const d = ds as unknown as Record<string, unknown>;
    let mine = themed.get(ds);
    if (!mine) {
      mine = { background: d.backgroundColor === undefined, border: d.borderColor === undefined };
      themed.set(ds, mine);
    }
    const color = p.series[i % SERIES];
    if (mine.background) d.backgroundColor = color;
    if (mine.border) d.borderColor = color;
  });
  const o = chart.options as unknown as Record<string, any>;
  for (const axis of Object.values<any>(o.scales ?? {})) {
    axis.ticks = { ...(axis.ticks ?? {}), color: p.muted };
    axis.grid = { ...(axis.grid ?? {}), color: p.border };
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
        c.update("none");
      }
    });
  };
  window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener("change", repaint);
  new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"], subtree: true });
}

/** Creates a Chart.js chart on `canvas` with the AdTRUE theme; it follows light / dark changes by itself. */
export function createChart(Chart: ChartCtor, canvas: HTMLCanvasElement, config: ChartConfiguration): AnyChart {
  applyAdtrueTheme(Chart);
  watch(Chart);
  const chart = new Chart(canvas, config);
  // Scales exist once the chart is built: theme them, then draw without animation.
  paint(chart);
  chart.update("none");
  charts.add(chart);
  return chart;
}
