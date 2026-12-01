import { expect, test } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light", "harness sets its own theme"));

test("hover card opens on hover and on keyboard focus, closes on Escape", async ({ page }) => {
  await page.goto(harnessUrl("hover-card", "basic.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const target = page.locator(".at-hover-card__target");
  const dropdown = page.locator(".at-hover-card__dropdown");
  await expect(dropdown).toBeHidden();
  await target.hover();
  await expect(dropdown).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(dropdown).toBeHidden();
  await target.focus();
  await expect(dropdown).toBeVisible();
  await expect(target).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dropdown).toBeHidden();
  await expect(target).toBeFocused();
});

test("loading-overlay layer hidden when aria-busy is removed", async ({ page }) => {
  await page.goto(harnessUrl("loading-overlay", "basic.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const layer = page.locator(".at-loading-overlay__layer");
  await expect(layer).toBeVisible();
  await page.locator(".at-loading-overlay").evaluate((el) => el.removeAttribute("aria-busy"));
  await expect(layer).toBeHidden();
});
