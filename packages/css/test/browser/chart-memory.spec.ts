// A destroyed chart must not stay referenced by the AdTRUE theme (final review of 1.8.0): pages stay open for hours
// and dashboards refresh with chart.destroy() + AdtrueChart.create().
import { expect, test } from "@playwright/test";
import { harnessUrl } from "./harness";

test.use({ launchOptions: { args: ["--js-flags=--expose-gc"] } });
test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

test("a destroyed chart is let go (no theme change needed)", async ({ page }) => {
  await page.goto(harnessUrl("chart", "basic.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  await page.addScriptTag({ url: "/adtrue-ui/adtrue-chart.js" });
  await page.evaluate(() => {
    const box = document.querySelector(".at-chart__canvas")!;
    box.innerHTML = '<canvas id="c"></canvas>';
    const w = window as unknown as { AdtrueChart: { create: (c: HTMLCanvasElement, cfg: unknown) => { destroy: () => void } }; ref?: WeakRef<object> };
    const chart = w.AdtrueChart.create(document.getElementById("c") as HTMLCanvasElement, { type: "bar", data: { labels: ["a"], datasets: [{ data: [1] }] } });
    w.ref = new WeakRef(chart);
    chart.destroy();
  });
  const alive = await page.evaluate(async () => {
    const w = window as unknown as { ref: WeakRef<object>; gc: () => void };
    for (let i = 0; i < 5; i++) {
      await new Promise((r) => setTimeout(r, 50));
      w.gc();
    }
    return w.ref.deref() !== undefined;
  });
  expect(alive).toBe(false);
});
