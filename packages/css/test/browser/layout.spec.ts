import { expect, test } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const open = async (page: import("@playwright/test").Page, width: number, js = false) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(harnessUrl("app-shell", "basic.html", { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("rail at 1024, full sidebar at 1280, drawer under 768", async ({ page }) => {
  await open(page, 1024);
  expect((await page.locator(".at-shell__sidebar").boundingBox())!.width).toBe(64);
  await open(page, 1280);
  expect((await page.locator(".at-shell__sidebar").boundingBox())!.width).toBe(240);
  await open(page, 360);
  await expect(page.locator(".at-shell__sidebar")).toBeHidden();
});

test("nav toggle works without JS (:target)", async ({ page }) => {
  await open(page, 360);
  await page.locator(".at-topbar__menu").click();
  await expect(page.locator(".at-shell__sidebar")).toBeVisible();
  await page.locator(".at-sidebar__close").click();
  await expect(page.locator(".at-shell__sidebar")).toBeHidden();
});

test("with JS the menu toggles data-state and Esc closes, returning focus", async ({ page }) => {
  await open(page, 360, true);
  const menu = page.locator(".at-topbar__menu");
  await menu.click();
  await expect(page.locator(".at-shell")).toHaveAttribute("data-state", "open");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator(".at-shell")).toHaveAttribute("data-state", "closed");
  await expect(menu).toBeFocused();
});
