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

const loadSticky = async (page: import("@playwright/test").Page, width = 800) => {
  await page.setViewportSize({ width, height: 600 });
  await page.goto(harnessUrl("table", "sticky-first-col.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const cellX = (page: import("@playwright/test").Page, sel: string) => page.locator(sel).evaluate((e) => e.getBoundingClientRect().left);

test("sticky first col: select and name columns stay while the table scrolls sideways", async ({ page }) => {
  await loadSticky(page);
  const wrap = page.locator(".at-table-wrap");
  const first = "tbody tr:first-child";
  const [sel0, name0, third0] = [await cellX(page, `${first} td:nth-child(1)`), await cellX(page, `${first} th, ${first} td:nth-child(2)`), await cellX(page, `${first} > :nth-child(3)`)];
  const max = await wrap.evaluate((w) => w.scrollWidth - w.clientWidth);
  expect(max).toBeGreaterThan(200);
  await wrap.evaluate((w) => (w.scrollLeft = 200));
  // within 1px: a stuck cell sits on the wrapper edge, over the table's 1px border
  expect(Math.abs((await cellX(page, `${first} td:nth-child(1)`)) - sel0)).toBeLessThanOrEqual(1);
  expect(Math.abs((await cellX(page, `${first} > :nth-child(2)`)) - name0)).toBeLessThanOrEqual(1);
  expect(Math.abs((await cellX(page, `${first} > :nth-child(3)`)) - (third0 - 200))).toBeLessThanOrEqual(1);
  // The name column starts right where the select column ends: neither covers the other.
  const selRight = await page.locator(`${first} > :nth-child(1)`).evaluate((e) => e.getBoundingClientRect().right);
  expect(Math.abs((await cellX(page, `${first} > :nth-child(2)`)) - selRight)).toBeLessThanOrEqual(1);
});

test("sticky first col + sticky header: the corner cell stays on top of both", async ({ page }) => {
  await loadSticky(page);
  const wrap = page.locator(".at-table-wrap");
  await wrap.evaluate((w) => {
    w.scrollTop = 200;
    w.scrollLeft = 200;
  });
  const corner = page.locator("thead tr > :nth-child(2)");
  const box = (await corner.boundingBox())!;
  const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("th")?.textContent?.trim(), [box.x + box.width / 2, box.y + box.height / 2]);
  expect(hit).toBe((await corner.textContent())!.trim());
  // the header row is still at the top of the scroll area
  const wrapTop = (await wrap.boundingBox())!.y;
  expect(Math.abs(box.y - wrapTop)).toBeLessThanOrEqual(1);
});

test("sticky first col: phones (360px) stack the table as cards, nothing sticky", async ({ page }) => {
  await loadSticky(page, 360);
  expect(await page.locator("tbody tr:first-child > :nth-child(2)").evaluate((e) => getComputedStyle(e).position)).not.toBe("sticky");
});

test("sticky first col: a DataTable toolbar and bulk bar inside the wrapper do not scroll sideways", async ({ page }) => {
  await loadSticky(page);
  await page.evaluate(() => {
    const wrap = document.querySelector(".at-table-wrap")!;
    wrap.insertAdjacentHTML("afterbegin", '<div class="at-table__toolbar" id="tb">Cột</div><div class="at-table__bulk" id="bk">Đã chọn 2</div>');
  });
  const x = (id: string) => page.locator(`#${id}`).evaluate((e) => e.getBoundingClientRect().left);
  const [tb0, bk0] = [await x("tb"), await x("bk")];
  await page.locator(".at-table-wrap").evaluate((w) => (w.scrollLeft = 200));
  expect(Math.abs((await x("tb")) - tb0)).toBeLessThanOrEqual(1);
  expect(Math.abs((await x("bk")) - bk0)).toBeLessThanOrEqual(1);
});

// Spec 2026-12-04-transcoder-feedback-1.8 §1: a table inside a flush card has no border of its own.
const box = (page: import("@playwright/test").Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { top: s.borderTopWidth, left: s.borderLeftWidth, radius: s.borderTopLeftRadius };
  });

for (const theme of ["light", "dark"] as const) {
  test(`table in a flush card: no double border, no nested radius (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(harnessUrl("card", "table.html", { js: false, theme }));
    await page.waitForSelector("main[data-ready]", { state: "attached" });
    expect(await box(page, ".at-card--flush .at-table")).toEqual({ top: "0px", left: "0px", radius: "0px" });
    expect((await box(page, ".at-card--flush .at-table thead th:first-child")).radius).toBe("0px");
    expect((await box(page, ".at-card--flush .at-table thead th:last-child")).radius).toBe("0px");
    expect((await box(page, ".at-card--flush")).top).toBe("1px");
  });
}

test("table outside a card keeps its border and radius", async ({ page }) => {
  await load(page, false);
  expect(await box(page, ".at-table")).toEqual({ top: "1px", left: "1px", radius: "8px" });
});
