import { expect, test } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const load = async (page: import("@playwright/test").Page, js: boolean, width = 1280) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(harnessUrl("table", "basic.html", { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const names = (page: import("@playwright/test").Page) =>
  page.locator("tbody tr td[data-label='Màn hình']").evaluateAll((tds) => tds.map((t) => t.textContent!.trim()));

test("stacks into cards at 360 with labels", async ({ page }) => {
  await load(page, false, 360);
  await expect(page.locator(".at-table thead")).toBeHidden();
  const row = page.locator(".at-table tbody tr").first();
  expect(await row.evaluate((r) => getComputedStyle(r).display)).toBe("block");
  const label = await page.locator(".at-table tbody td[data-label='Trạng thái']").first().evaluate((td) => getComputedStyle(td, "::before").content);
  expect(label).toBe('"Trạng thái"');
});

test("no-JS sort is a link", async ({ page }) => {
  await load(page, false);
  await expect(page.locator(".at-table__sort").first()).toHaveAttribute("href", /\?sort=/);
});

test("sort toggles aria-sort asc→desc and reorders rows", async ({ page }) => {
  await load(page, true);
  const th = page.locator("th[data-col='name']");
  const before = await names(page);
  await th.locator(".at-table__sort").click();
  await expect(th).toHaveAttribute("aria-sort", "ascending");
  expect(await names(page)).toEqual([...before].sort((a, b) => a.localeCompare(b, "vi")));
  await th.locator(".at-table__sort").click();
  await expect(th).toHaveAttribute("aria-sort", "descending");
  expect(await names(page)).toEqual([...before].sort((a, b) => b.localeCompare(a, "vi")));
});

test("select all sets indeterminate when partially selected; bulk bar appears", async ({ page }) => {
  await load(page, true);
  const all = page.locator("[data-at-select-all]");
  const bulk = page.locator(".at-table__bulk");
  await expect(bulk).toBeHidden();
  await page.locator("[data-at-select-row]").first().check({ force: true });
  expect(await all.evaluate((e: HTMLInputElement) => e.indeterminate)).toBe(true);
  await expect(page.locator("tbody tr").first()).toHaveAttribute("aria-selected", "true");
  await expect(bulk).toBeVisible();
  await expect(page.locator(".at-table__bulk-count")).toHaveText("1");
  await all.check({ force: true });
  expect(await page.locator("[data-at-select-row]:checked").count()).toBe(3);
  await all.uncheck({ force: true });
  await expect(bulk).toBeHidden();
});

test("column toggle hides a column", async ({ page }) => {
  await load(page, true);
  await page.locator("[data-at-col-toggle='plays']").uncheck({ force: true });
  await expect(page.locator("[data-col='plays']").first()).toBeHidden();
});
