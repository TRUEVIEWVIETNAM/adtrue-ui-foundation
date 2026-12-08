import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));
const tokens = JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "..", "tokens", "dist", "tokens.json"), "utf8"));

for (const theme of ["light", "dark"] as const) {
  test(`series colors resolve to chart tokens (${theme})`, async ({ page }) => {
    await page.goto(harnessUrl("chart", "basic.html", { js: false, theme }));
    await page.waitForSelector("main[data-ready]", { state: "attached" });
    const colors = await page.evaluate(() =>
      [1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
        const el = document.createElement("span");
        el.className = `at-chart-series-${n}`;
        document.querySelector(".at-chart")!.append(el);
        return getComputedStyle(el).getPropertyValue("--series-color").trim();
      }),
    );
    expect(colors).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => tokens[`color-chart-${n}`][theme]));
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`status classes resolve to the filled status tokens (${theme})`, async ({ page }) => {
    await page.goto(harnessUrl("chart", "basic.html", { js: false, theme }));
    await page.waitForSelector("main[data-ready]", { state: "attached" });
    const statuses = ["success", "warning", "danger", "info"];
    const colors = await page.evaluate((names) =>
      names.map((s) => {
        const el = document.createElement("span");
        el.className = `at-chart-status-${s}`;
        document.querySelector(".at-chart")!.append(el);
        return getComputedStyle(el).getPropertyValue("--series-color").trim();
      }), statuses);
    expect(colors).toEqual(statuses.map((s) => tokens[`color-${s}-filled`][theme]));
  });
}

test.describe("adtrue-chart.js (Chart.js with the AdTRUE theme)", () => {
  const setup = async (page: import("@playwright/test").Page) => {
    await page.goto(harnessUrl("chart", "basic.html", { js: false, theme: "light" }));
    await page.waitForSelector("main[data-ready]", { state: "attached" });
    await page.addScriptTag({ url: "/adtrue-ui/adtrue-chart.js" });
    return page.evaluate(() => {
      const box = document.querySelector(".at-chart__canvas")!;
      box.innerHTML = '<canvas id="c"></canvas>';
      const w = window as unknown as { AdtrueChart: { create: (c: HTMLCanvasElement, cfg: unknown) => unknown }; chart: unknown };
      w.chart = w.AdtrueChart.create(document.getElementById("c") as HTMLCanvasElement, {
        type: "bar",
        data: { labels: ["T2", "T3"], datasets: [{ label: "Lượt phát", data: [1200, 3400] }, { label: "Mục tiêu", data: [2000, 2000], backgroundColor: "#123456" }] },
      });
      return true;
    });
  };
  const state = (page: import("@playwright/test").Page) =>
    page.evaluate(() => {
      const c = (window as unknown as { chart: { data: { datasets: { backgroundColor: string }[] }; options: { scales: { x: { ticks: { color: string } } } } } }).chart;
      const css = getComputedStyle(document.getElementById("c")!);
      return {
        first: c.data.datasets[0].backgroundColor,
        second: c.data.datasets[1].backgroundColor,
        tick: c.options.scales.x.ticks.color,
        token1: css.getPropertyValue("--at-color-chart-1").trim(),
        muted: css.getPropertyValue("--at-color-text-muted").trim(),
        font: (window as unknown as { AdtrueChart: { Chart: { defaults: { font: { family: string } } } } }).AdtrueChart.Chart.defaults.font.family,
      };
    });

  test("series, ticks and font come from the tokens; a colour the project set is kept", async ({ page }) => {
    await setup(page);
    const s = await state(page);
    expect(s.first).toBe(s.token1);
    expect(s.second).toBe("#123456");
    expect(s.tick).toBe(s.muted);
    expect(s.font).toContain("Inter");
  });

  test("switching to dark mode recolours the chart", async ({ page }) => {
    await setup(page);
    const light = await state(page);
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await page.waitForTimeout(100);
    const dark = await state(page);
    expect(dark.token1).not.toBe(light.token1);
    expect(dark.first).toBe(dark.token1);
    expect(dark.tick).toBe(dark.muted);
  });
});

// Spec 2026-12-04-transcoder-feedback-1.8 §2, §3, §5: colour helpers, atColor, default look, time axis.
type Page = import("@playwright/test").Page;
const open = async (page: Page) => {
  await page.goto(harnessUrl("chart", "basic.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  await page.addScriptTag({ url: "/adtrue-ui/adtrue-chart.js" });
};
/** Creates a chart from a config (functions not allowed) on a fresh canvas; it is window.chart. */
const make = (page: Page, config: unknown) =>
  page.evaluate((cfg) => {
    const box = document.querySelector(".at-chart__canvas")!;
    box.innerHTML = '<canvas id="c" width="600" height="300"></canvas>';
    const w = window as unknown as { AdtrueChart: { create: (c: HTMLCanvasElement, cfg: unknown) => unknown }; chart: unknown };
    w.chart = w.AdtrueChart.create(document.getElementById("c") as HTMLCanvasElement, cfg);
    return true;
  }, config);
const cssVar = (page: Page, name: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);
const toDark = async (page: Page) => {
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await page.waitForTimeout(100);
};

test.describe("AdtrueChart colour helpers and atColor", () => {
  test("color(), series() and alpha()", async ({ page }) => {
    await open(page);
    const r = await page.evaluate(() => {
      const A = (window as unknown as { AdtrueChart: { color: (n: unknown) => string; series: (n: number) => string; alpha: (c: string, a: number) => string } }).AdtrueChart;
      return { danger: A.color("danger"), info: A.color("info"), two: A.series(2), three: A.color(3), a: A.alpha("#3b82f6", 0.16), rgb: A.alpha("rgb(1, 2, 3)", 0.5), bad: A.alpha("nope", 0.5) };
    });
    expect(r.danger).toBe(await cssVar(page, "--at-color-danger-filled"));
    expect(r.info).toBe(await cssVar(page, "--at-color-info-filled"));
    expect(r.two).toBe(await cssVar(page, "--at-color-chart-2"));
    expect(r.three).toBe(await cssVar(page, "--at-color-chart-3"));
    expect(r.a).toBe("rgba(59, 130, 246, 0.16)");
    expect(r.rgb).toBe("rgba(1, 2, 3, 0.5)");
    expect(r.bad).toBe("nope");
  });

  test("atColor paints a dataset and follows light / dark", async ({ page }) => {
    await open(page);
    await make(page, { type: "bar", data: { labels: ["T2"], datasets: [{ label: "Lỗi", data: [3], atColor: "danger" }, { label: "Kế hoạch", data: [5], atColor: 4 }] } });
    const read = () => page.evaluate(() => (window as unknown as { chart: { data: { datasets: { backgroundColor: string }[] } } }).chart.data.datasets.map((d) => d.backgroundColor));
    expect(await read()).toEqual([await cssVar(page, "--at-color-danger-filled"), await cssVar(page, "--at-color-chart-4")]);
    await toDark(page);
    expect(await read()).toEqual([await cssVar(page, "--at-color-danger-filled"), await cssVar(page, "--at-color-chart-4")]);
  });
});

test.describe("AdtrueChart default look", () => {
  type C = {
    scales: Record<string, { options: { grid: { display: boolean; color: string }; border: { display: boolean } } }>;
    data: { datasets: { backgroundColor: unknown; borderColor: unknown }[] };
    getDatasetMeta: (i: number) => { data: { width: number; options: Record<string, unknown> }[] };
  };
  const read = <T,>(page: Page, fn: (c: C) => T) =>
    page.evaluate((src) => new Function("c", `return (${src})(c)`)((window as unknown as { chart: C }).chart), fn.toString()) as Promise<T>;

  test("bar: rounded, gapped, no category grid, no axis border", async ({ page }) => {
    await open(page);
    await make(page, { type: "bar", data: { labels: ["T2", "T3", "T4"], datasets: [{ label: "Job", data: [4, 6, 3] }] } });
    const r = await read(page, (c) => ({
      radius: c.getDatasetMeta(0).data[0].options.borderRadius,
      width: c.getDatasetMeta(0).data[0].width,
      xGrid: c.scales.x.options.grid.display,
      yGrid: c.scales.y.options.grid.display,
      yGridColor: c.scales.y.options.grid.color,
      xBorder: c.scales.x.options.border.display,
      yBorder: c.scales.y.options.border.display,
    }));
    expect(r.radius).toBe(4);
    expect(r.width).toBeLessThanOrEqual(28);
    expect(r.xGrid).toBe(false);
    expect(r.yGrid).not.toBe(false);
    expect(r.yGridColor).toBe(await cssVar(page, "--at-color-surface-hover"));
    expect(r.xBorder).toBe(false);
    expect(r.yBorder).toBe(false);
  });

  test("horizontal bar hides the grid of the category axis", async ({ page }) => {
    await open(page);
    await make(page, { type: "bar", options: { indexAxis: "y" }, data: { labels: ["A", "B"], datasets: [{ data: [1, 2] }] } });
    const r = await read(page, (c) => ({ x: c.scales.x.options.grid.display, y: c.scales.y.options.grid.display }));
    expect(r).toEqual({ x: true, y: false });
  });

  test("doughnut slices get one colour each and a surface border", async ({ page }) => {
    await open(page);
    await make(page, { type: "doughnut", data: { labels: ["1080p", "720p", "4K"], datasets: [{ data: [5, 3, 2] }] } });
    const r = await read(page, (c) => ({ bg: c.data.datasets[0].backgroundColor, border: c.data.datasets[0].borderColor }));
    expect(r.bg).toEqual([await cssVar(page, "--at-color-chart-1"), await cssVar(page, "--at-color-chart-2"), await cssVar(page, "--at-color-chart-3")]);
    expect(r.border).toBe(await cssVar(page, "--at-color-surface"));
  });

  test("line: no points, area fill at 16%", async ({ page }) => {
    await open(page);
    await make(page, { type: "line", data: { labels: ["0h", "2h", "4h"], datasets: [{ label: "H.264", data: [2, 3, 2], fill: "origin" }, { label: "HEVC", data: [3, 4, 5] }] } });
    const r = await read(page, (c) => ({ radius: c.getDatasetMeta(0).data[0].options.radius, hover: c.getDatasetMeta(1).data[0].options.hoverRadius, bg: c.data.datasets[0].backgroundColor, point: (c.data.datasets[0] as unknown as { pointBackgroundColor: string }).pointBackgroundColor }));
    const one = await cssVar(page, "--at-color-chart-1");
    const alpha16 = await page.evaluate((c) => (window as unknown as { AdtrueChart: { alpha: (c: string, a: number) => string } }).AdtrueChart.alpha(c, 0.16), one);
    expect(r.radius).toBe(0);
    expect(r.hover).toBe(4);
    expect(r.bg).toBe(alpha16);
    // Points and the tooltip swatch of an area series keep the full colour.
    expect(r.point).toBe(one);
  });

  test("tooltip is rounded and padded", async ({ page }) => {
    await open(page);
    await make(page, { type: "bar", data: { labels: ["T2"], datasets: [{ data: [1] }] } });
    const t = await page.evaluate(() => {
      const tip = (window as unknown as { AdtrueChart: { Chart: { defaults: { plugins: { tooltip: Record<string, unknown> } } } } }).AdtrueChart.Chart.defaults.plugins.tooltip;
      return { radius: tip.cornerRadius, point: tip.usePointStyle, box: tip.boxPadding };
    });
    expect(t).toEqual({ radius: 8, point: true, box: 4 });
  });

  test("options the project set win, before and after a theme change", async ({ page }) => {
    await open(page);
    await make(page, {
      type: "line",
      options: { scales: { x: { grid: { display: true } } } },
      data: { labels: ["a", "b"], datasets: [{ data: [1, 2], fill: "origin", backgroundColor: "#000000", pointRadius: 3 }] },
    });
    const state = () => read(page, (c) => ({ x: c.scales.x.options.grid.display, bg: c.data.datasets[0].backgroundColor, radius: c.getDatasetMeta(0).data[0].options.radius }));
    expect(await state()).toEqual({ x: true, bg: "#000000", radius: 3 });
    await toDark(page);
    expect(await state()).toEqual({ x: true, bg: "#000000", radius: 3 });
    await make(page, { type: "bar", data: { labels: ["a"], datasets: [{ data: [1], borderRadius: 0 }] } });
    expect(await read(page, (c) => c.getDatasetMeta(0).data[0].options.borderRadius)).toBe(0);
  });
});

test("time axis works without a date library (Intl adapter)", async ({ page }) => {
  await open(page);
  const base = new Date(2026, 11, 4, 8).getTime();
  const points = Array.from({ length: 6 }, (_, i) => ({ x: base + i * 2 * 3600e3, y: 20 + i }));
  await make(page, { type: "line", options: { scales: { x: { type: "time" } } }, data: { datasets: [{ label: "H.264", data: points }] } });
  const label = await page.evaluate(() => {
    const c = (window as unknown as { chart: { scales: { x: { getLabelForValue: (v: number) => string; ticks: { label: string }[] } } } }).chart;
    return { tick: c.scales.x.ticks[0].label, tooltip: c.scales.x.getLabelForValue(new Date(2026, 11, 4, 8).getTime()) };
  });
  expect(label.tick).toMatch(/^\d\d:\d\d$/);
  expect(label.tooltip).toBe("04/12/2026 08:00");
});

test.describe("AdtrueChart draws its colours (pixels, not just options)", () => {
  /** RGB of the canvas just inside the first bar's base. */
  const pixel = (page: Page) =>
    page.evaluate(() => {
      const c = (window as unknown as { chart: { canvas: HTMLCanvasElement; getDatasetMeta: (i: number) => { data: { x: number; base: number }[] } } }).chart;
      const el = c.getDatasetMeta(0).data[0];
      const r = window.devicePixelRatio;
      const d = c.canvas.getContext("2d")!.getImageData(Math.round(el.x * r), Math.round((el.base - 4) * r), 1, 1).data;
      return `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    });
  const bar = { type: "bar", options: { animation: false }, data: { labels: ["T2", "T3"], datasets: [{ data: [3, 4] }] } };

  test("the first frame is already in the series colour", async ({ page }) => {
    await open(page);
    await make(page, bar);
    expect(await pixel(page)).toBe(await cssVar(page, "--at-color-chart-1"));
  });

  test("switching to dark redraws in the dark series colour", async ({ page }) => {
    await open(page);
    await make(page, bar);
    await toDark(page);
    expect(await pixel(page)).toBe(await cssVar(page, "--at-color-chart-1"));
  });
});

test("tooltip and hover react fast; bar tooltips follow the whole column", async ({ page }) => {
  await open(page);
  await make(page, { type: "bar", data: { labels: ["T2"], datasets: [{ data: [1] }] } });
  const r = await page.evaluate(() => {
    const C = (window as unknown as { AdtrueChart: { Chart: { defaults: Record<string, any>; overrides: Record<string, any> } } }).AdtrueChart.Chart;
    return { tip: C.defaults.plugins.tooltip.animation.duration, hover: C.defaults.transitions.active.animation.duration, bar: C.overrides.bar.interaction };
  });
  expect(r.tip).toBeLessThanOrEqual(150);
  expect(r.hover).toBeLessThanOrEqual(150);
  expect(r.bar).toEqual({ mode: "index", intersect: false });
});

test("axis labels stay horizontal on a narrow chart (skipped instead of rotated)", async ({ page }) => {
  await open(page);
  await page.evaluate(() => ((document.querySelector(".at-chart") as HTMLElement).style.width = "300px"));
  const base = new Date(2026, 11, 4).getTime();
  await make(page, { type: "line", options: { maintainAspectRatio: false, scales: { x: { type: "time" } } }, data: { datasets: [{ data: Array.from({ length: 12 }, (_, i) => ({ x: base + i * 7200e3, y: i })) }] } });
  const x = await page.evaluate(() => {
    const c = (window as unknown as { chart: { ctx: CanvasRenderingContext2D; options: { font: { family: string; size: number } }; scales: { x: { labelRotation: number; getPixelForTick: (i: number) => number; ticks: { label: string }[] } } } }).chart;
    const s = c.scales.x;
    const shown = s.ticks.map((t, i) => ({ at: s.getPixelForTick(i), label: t.label })).filter((t) => t.label);
    const gaps = shown.slice(1).map((t, i) => t.at - shown[i].at);
    c.ctx.font = `${c.options.font.size}px ${c.options.font.family}`;
    return { rotation: s.labelRotation, minGap: Math.min(...gaps), labelWidth: Math.max(...shown.map((t) => c.ctx.measureText(t.label).width)) };
  });
  expect(x.rotation).toBe(0);
  // Neighbouring labels keep at least 8px of air between them.
  expect(x.minGap - x.labelWidth).toBeGreaterThanOrEqual(8);
});

test.describe("final review fixes", () => {
  test("horizontal bars: the tooltip names the row under the pointer", async ({ page }) => {
    await open(page);
    await page.evaluate(() => ((document.querySelector(".at-chart") as HTMLElement).style.width = "600px"));
    await make(page, { type: "bar", options: { indexAxis: "y", animation: false, maintainAspectRatio: false }, data: { labels: ["A", "B", "C", "D"], datasets: [{ data: [10, 90, 20, 80] }] } });
    const at = await page.evaluate(() => {
      const c = (window as unknown as { chart: { canvas: HTMLCanvasElement; getDatasetMeta: (i: number) => { data: { x: number; y: number }[] } } }).chart;
      const r = c.canvas.getBoundingClientRect();
      const m = c.getDatasetMeta(0).data;
      return { x: r.left + m[1].x - 5, y: r.top + m[0].y };
    });
    await page.mouse.move(at.x, at.y);
    await page.waitForTimeout(50);
    const title = await page.evaluate(() => (window as unknown as { chart: { tooltip: { title: string[] } } }).chart.tooltip.title);
    expect(title).toEqual(["A"]);
  });
});

test.describe("AdtrueChart load animation", () => {
  test("charts animate on load with a 500ms easeOutQuart default", async ({ page }) => {
    await open(page);
    const initial = await page.evaluate(() => {
      const box = document.querySelector(".at-chart__canvas")!;
      box.innerHTML = '<canvas id="c" width="600" height="300"></canvas>';
      const w = window as unknown as {
        AdtrueChart: {
          Chart: { defaults: { animation: { duration: number; easing: string } } };
          create: (c: HTMLCanvasElement, cfg: unknown) => { getDatasetMeta: (i: number) => { data: { y: number; base: number }[] } };
        };
        chart: unknown;
      };
      const chart = w.AdtrueChart.create(document.getElementById("c") as HTMLCanvasElement, {
        type: "bar",
        data: { labels: ["T2", "T3"], datasets: [{ label: "Job", data: [40, 80] }] },
      });
      w.chart = chart;
      const el = chart.getDatasetMeta(0).data[0];
      return {
        duration: w.AdtrueChart.Chart.defaults.animation.duration,
        easing: w.AdtrueChart.Chart.defaults.animation.easing,
        y: el.y,
        base: el.base,
      };
    });
    expect(initial.duration).toBe(500);
    expect(initial.easing).toBe("easeOutQuart");
    // At frame 0, bar starts at the baseline rather than snapping to its final height.
    expect(Math.abs(initial.y - initial.base)).toBeLessThan(5);

    await page.waitForTimeout(650);
    const settled = await page.evaluate(() => {
      const c = (window as unknown as { chart: { canvas: HTMLCanvasElement; getDatasetMeta: (i: number) => { data: { x: number; y: number; base: number }[] } } }).chart;
      const el = c.getDatasetMeta(0).data[0];
      const r = window.devicePixelRatio;
      const d = c.canvas.getContext("2d")!.getImageData(Math.round(el.x * r), Math.round((el.base - 4) * r), 1, 1).data;
      return {
        y: el.y,
        base: el.base,
        pixel: `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`,
      };
    });
    expect(settled.y).toBeLessThan(settled.base - 20);
    expect(settled.pixel).toBe(await cssVar(page, "--at-color-chart-1"));
  });

  test("doughnut animates on load", async ({ page }) => {
    await open(page);
    const initial = await page.evaluate(() => {
      const box = document.querySelector(".at-chart__canvas")!;
      box.innerHTML = '<canvas id="c" width="300" height="300"></canvas>';
      const w = window as unknown as {
        AdtrueChart: { create: (c: HTMLCanvasElement, cfg: unknown) => { getDatasetMeta: (i: number) => { data: { circumference: number }[] } } };
        chart: unknown;
      };
      const chart = w.AdtrueChart.create(document.getElementById("c") as HTMLCanvasElement, {
        type: "doughnut",
        data: { labels: ["1080p", "720p"], datasets: [{ data: [60, 40] }] },
      });
      w.chart = chart;
      return chart.getDatasetMeta(0).data[0].circumference;
    });
    expect(initial).toBeLessThan(0.5);

    await page.waitForTimeout(650);
    const settled = await page.evaluate(() => (window as unknown as { chart: { getDatasetMeta: (i: number) => { data: { circumference: number }[] } } }).chart.getDatasetMeta(0).data[0].circumference);
    expect(settled).toBeGreaterThan(3);
  });

  test("prefers-reduced-motion: reduce disables load, hover and tooltip animations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    const state = await page.evaluate(() => {
      const box = document.querySelector(".at-chart__canvas")!;
      box.innerHTML = '<canvas id="c" width="600" height="300"></canvas>';
      const w = window as unknown as {
        AdtrueChart: {
          Chart: { defaults: Record<string, any> };
          create: (c: HTMLCanvasElement, cfg: unknown) => { canvas: HTMLCanvasElement; getDatasetMeta: (i: number) => { data: { x: number; y: number; base: number }[] } };
        };
      };
      const chart = w.AdtrueChart.create(document.getElementById("c") as HTMLCanvasElement, {
        type: "bar",
        data: { labels: ["T2", "T3"], datasets: [{ label: "Job", data: [40, 80] }] },
      });
      const el = chart.getDatasetMeta(0).data[0];
      const r = window.devicePixelRatio;
      const d = chart.canvas.getContext("2d")!.getImageData(Math.round(el.x * r), Math.round((el.base - 4) * r), 1, 1).data;
      const C = w.AdtrueChart.Chart;
      return {
        load: C.defaults.animation.duration,
        hover: C.defaults.transitions.active.animation.duration,
        tip: C.defaults.plugins.tooltip.animation.duration,
        y: el.y,
        base: el.base,
        pixel: `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`,
      };
    });
    expect(state.load).toBe(0);
    expect(state.hover).toBe(0);
    expect(state.tip).toBe(0);
    expect(state.y).toBeLessThan(state.base - 20);
    expect(state.pixel).toBe(await cssVar(page, "--at-color-chart-1"));
  });

  test("project animation option overrides the default", async ({ page }) => {
    await open(page);
    await make(page, { type: "bar", options: { animation: { duration: 250 } }, data: { labels: ["T2"], datasets: [{ data: [40] }] } });
    const duration = await page.evaluate(() => (window as unknown as { chart: { options: { animation: { duration: number } } } }).chart.options.animation.duration);
    expect(duration).toBe(250);
  });

  test("theme switch recolours an animated chart quickly", async ({ page }) => {
    await open(page);
    await make(page, { type: "bar", data: { labels: ["T2", "T3"], datasets: [{ data: [30, 40] }] } });
    await page.waitForTimeout(650);
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await page.waitForTimeout(220);
    const pixel = await page.evaluate(() => {
      const c = (window as unknown as { chart: { canvas: HTMLCanvasElement; getDatasetMeta: (i: number) => { data: { x: number; base: number }[] } } }).chart;
      const el = c.getDatasetMeta(0).data[0];
      const r = window.devicePixelRatio;
      const d = c.canvas.getContext("2d")!.getImageData(Math.round(el.x * r), Math.round((el.base - 4) * r), 1, 1).data;
      return `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    });
    expect(pixel).toBe(await cssVar(page, "--at-color-chart-1"));
  });
});
