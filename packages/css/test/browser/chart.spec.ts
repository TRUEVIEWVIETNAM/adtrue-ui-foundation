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
