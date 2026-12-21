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

// Image preview open on image 2 (spec 2026-12-18-components-3d-design.md §2): the dialog only exists once opened.
for (const theme of ["light", "dark"] as const) {
  for (const width of [360, 1280]) {
    test(`@visual image-preview open ${theme} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(harnessUrl("image-preview", "basic.html", { js: true, theme }));
      await page.waitForSelector("main[data-ready]", { state: "attached" });
      await page.locator("[data-at-preview]").nth(1).click();
      await page.waitForFunction(() => document.querySelector("dialog.at-image-preview")?.getAttribute("data-state") === null);
      await expect(page).toHaveScreenshot(`image-preview-open-${theme}-${width}.png`, { animations: "disabled", maxDiffPixelRatio: 0.002 });
    });
  }
}

// Mentions with its list open after "@nguy" (spec 2026-12-18-components-3e-design.md §5): the list only exists once typed.
for (const theme of ["light", "dark"] as const) {
  for (const width of [360, 1280]) {
    test(`@visual mentions open ${theme} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(harnessUrl("mentions", "basic.html", { js: true, theme }));
      await page.waitForSelector("main[data-ready]", { state: "attached" });
      await page.locator(".at-mentions__input").pressSequentially("Nhờ @nguy");
      await page.keyboard.press("ArrowDown");
      await page.waitForFunction(() => document.querySelector(".at-mentions__listbox")?.hasAttribute("data-at-placed"));
      await expect(page).toHaveScreenshot(`mentions-open-${theme}-${width}.png`, { animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.002 });
    });
  }
}

// Result as the 403 / 404 / 500 page (spec 2026-12-18-own-components-review-design.md §3.1).
for (const theme of ["light", "dark"] as const) {
  for (const width of [360, 1280]) {
    test(`@visual result http-errors ${theme} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(harnessUrl("result", "http-errors.html", { js: true, theme }));
      await page.waitForSelector("main[data-ready]", { state: "attached" });
      await expect(page).toHaveScreenshot(`result-http-errors-${theme}-${width}.png`, { fullPage: true, animations: "disabled", maxDiffPixelRatio: 0.002 });
    });
  }
}
