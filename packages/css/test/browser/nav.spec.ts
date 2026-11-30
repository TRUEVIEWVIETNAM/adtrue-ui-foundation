import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const load = async (page: Page, c: string, f = "basic.html", js = true, width = 1280) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(harnessUrl(c, f, { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("tabs arrow keys move selection and show panel", async ({ page }) => {
  await load(page, "tabs");
  const tabs = page.locator(".at-tabs__tab");
  await expect(page.locator(".at-tabs__list")).toHaveAttribute("role", "tablist");
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".at-tabs__panel").nth(1)).toBeVisible();
  await expect(page.locator(".at-tabs__panel").first()).toBeHidden();
  await page.keyboard.press("End");
  await expect(tabs.last()).toBeFocused();
});

test("no-JS tabs are links with aria-current", async ({ page }) => {
  await load(page, "tabs", "basic.html", false);
  await expect(page.locator(".at-tabs__tab").first()).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".at-tabs__tab").first()).toHaveAttribute("href", /tab=/);
});

test("tabs list scrolls horizontally inside itself at 360", async ({ page }) => {
  await load(page, "tabs", "longtext.html", false, 360);
  const list = page.locator(".at-tabs__list");
  expect(await list.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("pagination shows a summary under 600px", async ({ page }) => {
  await load(page, "pagination", "basic.html", false, 360);
  await expect(page.locator(".at-pagination__summary")).toBeVisible();
  await expect(page.locator(".at-pagination__list")).toBeHidden();
});

test("tree expands with ArrowRight and collapses with ArrowLeft", async ({ page }) => {
  await load(page, "tree");
  const group = page.locator(".at-tree__label").nth(1);
  await expect(page.locator(".at-tree")).toHaveAttribute("role", "tree");
  await group.focus();
  await expect(group).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("ArrowRight");
  await expect(group).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(group).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("ArrowUp");
  await expect(page.locator(".at-tree__leaf").nth(1)).toBeFocused();
  await page.keyboard.press("Home");
  await expect(page.locator(".at-tree [role='treeitem']").first()).toBeFocused();
});

test("command palette opens with Ctrl+K and filters without diacritics", async ({ page }) => {
  await load(page, "command-palette");
  await page.keyboard.press("Control+k");
  const dlg = page.locator("dialog.at-command");
  await expect(dlg).toBeVisible();
  await expect(page.locator(".at-command__input")).toBeFocused();
  await page.keyboard.type("tong quan");
  await expect(page.locator(".at-command__option")).toHaveCount(1);
  await expect(page.locator(".at-command__option").first()).toContainText("Tổng quan");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator(".at-command__input")).toHaveAttribute("aria-activedescendant", /.+/);
  await page.keyboard.press("Escape");
  await expect(dlg).toBeHidden();
});

test("no-JS command trigger is a link to search", async ({ page }) => {
  await load(page, "command-palette", "basic.html", false);
  await expect(page.locator(".at-command__trigger")).toHaveAttribute("href", /search/);
});
