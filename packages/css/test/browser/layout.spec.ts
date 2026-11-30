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

const openAuth = async (page: import("@playwright/test").Page, width: number) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(harnessUrl("auth-layout", "basic.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("auth layout: brand panel left at 1280, hidden under 768", async ({ page }) => {
  await openAuth(page, 1280);
  const root = (await page.locator(".at-auth").boundingBox())!;
  const brand = (await page.locator(".at-auth__brand").boundingBox())!;
  const main = (await page.locator(".at-auth__main").boundingBox())!;
  expect(brand.x).toBeLessThan(main.x);
  expect(brand.width / root.width).toBeGreaterThan(0.3);
  await openAuth(page, 360);
  const b = await page.locator(".at-auth__brand").boundingBox();
  expect(b === null || b.height <= 120).toBe(true);
  const m = (await page.locator(".at-auth__main").boundingBox())!;
  const r = (await page.locator(".at-auth").boundingBox())!;
  expect(Math.abs(m.width - r.width)).toBeLessThanOrEqual(1);
});

test("auth brand uses the sidebar navy", async ({ page }) => {
  await openAuth(page, 1280);
  const [bg, token] = await page.locator(".at-auth__brand").evaluate((el) => {
    const probe = document.createElement("div");
    probe.style.backgroundColor = "var(--at-color-sidebar-bg)";
    el.append(probe);
    const t = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return [getComputedStyle(el).backgroundColor, t];
  });
  expect(bg).toBe(token);
});
