import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const load = async (page: Page, c: string, f = "basic.html", js = true) => {
  await page.goto(harnessUrl(c, f, { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("menu keyboard: ArrowDown opens and focuses first item, Esc closes and returns focus", async ({ page }) => {
  await load(page, "dropdown-menu");
  const trigger = page.locator(".at-menu__trigger").first();
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator(".at-menu").first()).toHaveAttribute("open", "");
  await expect(page.locator(".at-menu__item").first()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator(".at-menu__item").nth(1)).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.locator(".at-menu").first().locator(".at-menu__item").last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".at-menu").first()).not.toHaveAttribute("open", "");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("click outside closes the menu", async ({ page }) => {
  await load(page, "dropdown-menu");
  await page.locator(".at-menu__trigger").first().click();
  await expect(page.locator(".at-menu").first()).toHaveAttribute("open", "");
  await page.mouse.click(5, 5);
  await expect(page.locator(".at-menu").first()).not.toHaveAttribute("open", "");
});

test("no-JS menu opens via details", async ({ page }) => {
  await load(page, "dropdown-menu", "basic.html", false);
  await page.locator(".at-menu__trigger").first().click();
  await expect(page.locator(".at-menu__content").first()).toBeVisible();
});

test("dialog traps focus and restores to trigger", async ({ page }) => {
  await load(page, "dialog");
  const trigger = page.locator("[data-at-dialog-open]").first();
  await trigger.click();
  const dialog = page.locator("dialog.at-dialog").first();
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("focus falls back to main when trigger was removed", async ({ page }) => {
  await load(page, "dialog");
  await page.locator("[data-at-dialog-open]").first().click();
  await page.evaluate(() => document.querySelector("[data-at-dialog-open]")!.remove());
  await page.locator("[data-at-dialog-close]").first().click();
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("MAIN");
});

test("reduced motion: dialog and drawer open with 0s transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const c of ["dialog", "drawer"]) {
    await load(page, c);
    await page.locator("[data-at-dialog-open]").first().click();
    const d = page.locator(`dialog.at-${c}`).first();
    await expect(d).toBeVisible();
    expect(await d.evaluate((el) => getComputedStyle(el).transitionDuration.split(",").every((v) => v.trim() === "0s"))).toBe(true);
  }
});

test("confirm focuses the cancel button first", async ({ page }) => {
  await load(page, "confirm");
  await page.locator("[data-at-dialog-open]").first().click();
  await expect(page.locator(".at-confirm [data-at-dialog-close]").first()).toBeFocused();
});

test("tooltip shows on focus and hides on Escape", async ({ page }) => {
  await load(page, "tooltip");
  const trigger = page.locator(".at-tooltip button").first();
  const tip = page.locator(".at-tooltip__content").first();
  await trigger.focus();
  await expect(tip).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
});

test("toast auto-dismisses after 5s and pauses on hover", async ({ page }) => {
  await load(page, "toast");
  await page.clock.install();
  await page.evaluate(() => (window as any).AdtrueUI.toast({ message: "Đã lên lịch phát", status: "success" }));
  const toast = page.locator(".at-toast", { hasText: "Đã lên lịch phát" });
  await expect(toast).toBeVisible();
  await toast.hover();
  await page.clock.fastForward(6000);
  await expect(toast).toBeVisible();
  await page.mouse.move(1, 1);
  await page.clock.fastForward(6000);
  await expect(toast).toHaveCount(0);
});
