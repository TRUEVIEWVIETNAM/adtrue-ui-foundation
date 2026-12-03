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

test("bottom nav shows on phones only", async ({ page }) => {
  await load(page, "bottom-nav", "basic.html", false, 360);
  await expect(page.locator(".at-bottom-nav")).toBeVisible();
  const box = (await page.locator(".at-bottom-nav").boundingBox())!;
  expect(Math.round(box.y + box.height)).toBe(800);
  expect(Math.round(box.width)).toBe(360);
  await page.setViewportSize({ width: 768, height: 800 });
  await expect(page.locator(".at-bottom-nav")).toBeHidden();
});

test("bottom nav items are at least 44px tall and the current one is primary", async ({ page }) => {
  await load(page, "bottom-nav", "basic.html", false, 360);
  const items = page.locator(".at-bottom-nav__item");
  expect(await items.count()).toBe(5);
  for (const b of await items.all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const current = page.locator('.at-bottom-nav__item[aria-current="page"]');
  await expect(current).toHaveCount(1);
  const [cur, other] = await Promise.all([current.evaluate((e) => getComputedStyle(e).color), items.nth(1).evaluate((e) => getComputedStyle(e).color)]);
  expect(cur).not.toBe(other);
});

test("the last content of the shell is not covered by the bottom nav", async ({ page }) => {
  await load(page, "bottom-nav", "in-shell.html", false, 360);
  // The page must scroll, or the end of it could never sit under the bar.
  expect(await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight)).toBe(true);
  const bottomOfLast = async () => {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const last = (await page.locator("#bn-last").boundingBox())!;
    const nav = (await page.locator(".at-bottom-nav").boundingBox())!;
    return last.y + last.height - nav.y;
  };
  expect(await bottomOfLast()).toBeLessThanOrEqual(0.5);
  // Control: without at-shell--bottom-nav the bar covers the end of the page.
  await page.evaluate(() => document.querySelector(".at-shell")!.classList.remove("at-shell--bottom-nav"));
  expect(await bottomOfLast()).toBeGreaterThan(0.5);
});
