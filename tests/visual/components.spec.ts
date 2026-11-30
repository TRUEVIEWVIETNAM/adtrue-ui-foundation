import { expect, test } from "@playwright/test";
import { components } from "../../packages/css/src/components";
import { harnessUrl } from "../../packages/css/test/browser/harness";

// Visual regression baselines (macOS rendering). Tagged @visual: CI runs on Linux and skips them.
test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));
test.describe.configure({ mode: "parallel" });

for (const c of components) {
  for (const theme of ["light", "dark"] as const) {
    for (const width of [360, 1280]) {
      test(`@visual ${c.name} ${theme} ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(harnessUrl(c.name, "basic.html", { js: true, theme }));
        await page.waitForSelector("main[data-ready]", { state: "attached" });
        await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))));
        await expect(page).toHaveScreenshot(`${c.name}-${theme}-${width}.png`, { fullPage: true, animations: "disabled", maxDiffPixelRatio: 0.002 });
      });
    }
  }
}
