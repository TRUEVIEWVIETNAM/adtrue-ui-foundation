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
  await page.locator("[data-at-table]").evaluate((w) => w.setAttribute("data-at-sort", "client"));
  const th = page.locator("th[data-col='name']");
  const before = await names(page);
  await th.locator(".at-table__sort").click();
  await expect(th).toHaveAttribute("aria-sort", "ascending");
  expect(await names(page)).toEqual([...before].sort((a, b) => a.localeCompare(b, "vi")));
  await th.locator(".at-table__sort").click();
  await expect(th).toHaveAttribute("aria-sort", "descending");
  expect(await names(page)).toEqual([...before].sort((a, b) => b.localeCompare(a, "vi")));
});

test("default sort follows the link", async ({ page }) => {
  await load(page, true);
  await page.locator("th[data-col='name'] .at-table__sort").click();
  await expect(page).toHaveURL(/[?&]sort=name/);
});

test("client sort without data-col follows the link", async ({ page }) => {
  await load(page, true);
  await page.locator("[data-at-table]").evaluate((w) => w.setAttribute("data-at-sort", "client"));
  await page.locator("th[data-col='name']").evaluate((th) => th.removeAttribute("data-col"));
  await page.locator(".at-table__sort").first().click();
  await expect(page).toHaveURL(/[?&]sort=name/);
});

test("column chooser marked data-at-js-only shows once JS runs", async ({ page }) => {
  await load(page, true);
  await expect(page.locator(".at-table__columns")).toBeVisible();
  await load(page, false);
  await expect(page.locator(".at-table__toolbar")).toBeHidden();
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

// Spec 2026-12-04-transcoder-feedback-1.8.1 §1: stacked (< 768px) rows in a flush card are a flat list, not cards in a card.
test("stacked table in a flush card at 360: flat rows aligned with the header, no gap at the bottom", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto(harnessUrl("card", "table.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const rows = page.locator(".at-card--flush .at-table tbody tr");
  const n = await rows.count();
  expect(n).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < n; i++) {
    const s = await rows.nth(i).evaluate((el) => {
      const c = getComputedStyle(el);
      return { left: c.borderLeftWidth, top: c.borderTopWidth, radius: c.borderTopLeftRadius, mb: c.marginBottom, bottom: c.borderBottomWidth };
    });
    expect({ left: s.left, top: s.top, radius: s.radius, mb: s.mb }).toEqual({ left: "0px", top: "0px", radius: "0px", mb: "0px" });
    expect(s.bottom).toBe(i === n - 1 ? "0px" : "1px");
  }
  const x = (sel: string) => page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().left);
  expect(Math.abs((await x(".at-card--flush .at-table tbody tr td")) - (await x(".at-card--flush .at-card__title")))).toBeLessThanOrEqual(1);
  const gap = await page.locator(".at-card--flush").first().evaluate((card) => card.getBoundingClientRect().bottom - card.querySelector("tbody tr:last-child")!.getBoundingClientRect().bottom);
  expect(gap).toBeLessThanOrEqual(1);
});

test("stacked table outside a card keeps its row cards at 360", async ({ page }) => {
  await load(page, false, 360);
  const s = await page.locator(".at-table tbody tr").first().evaluate((el) => ({ left: getComputedStyle(el).borderLeftWidth, radius: getComputedStyle(el).borderTopLeftRadius }));
  expect(s).toEqual({ left: "1px", radius: "8px" });
});

// Spec 2026-12-04-transcoder-feedback-1.8.1 §2: a stat strip in a flush card has no frame of its own.
test("stat strip in a flush card has no frame; outside a card it keeps it", async ({ page }) => {
  await page.goto(harnessUrl("stat-strip", "basic.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const outside = await box(page, ".at-stats");
  expect(outside).toEqual({ top: "1px", left: "1px", radius: "8px" });
  await page.evaluate(() => {
    const strip = document.querySelector(".at-stats")!.cloneNode(true) as HTMLElement;
    strip.id = "in-card";
    const card = document.createElement("section");
    card.className = "at-card at-card--flush";
    card.innerHTML = '<header class="at-card__header"><h2 class="at-card__title">Tổng quan</h2></header>';
    card.append(strip);
    document.querySelector("main")!.append(card);
  });
  expect(await box(page, "#in-card")).toEqual({ top: "0px", left: "0px", radius: "0px" });
});

test("a wide scrolling table with an sr-only header does not widen the page", async ({ page }) => {
  await load(page, false, 1024);
  for (const [name, wrapAttrs, tableCls] of [
    ["no-stack", "", "at-table--no-stack"],
    ["sticky-first-col", "", "at-table--sticky-first-col"],
    ["sticky-last-col", "", "at-table--sticky-last-col"],
    ["product overflow-x", ' style="overflow-x:auto"', ""],
  ] as const) {
    const r = await page.evaluate(
      ([wrapAttrs, tableCls]) => {
        const cols = Array.from({ length: 10 }, (_, i) => `<th scope="col" style="min-width:200px">Cột ${i + 1}</th>`).join("");
        const cells = Array.from({ length: 10 }, (_, i) => `<td data-label="Cột ${i + 1}">Giá trị ${i + 1}</td>`).join("");
        document.querySelector("main")!.innerHTML =
          `<div class="at-table-wrap"${wrapAttrs}><table class="at-table ${tableCls}" style="width:2000px"><caption class="at-sr-only">Bảng rộng</caption>` +
          `<thead><tr>${cols}<th class="at-table__actions" scope="col"><span class="at-sr-only">Thao tác</span></th></tr></thead>` +
          `<tbody><tr>${cells}<td class="at-table__actions"></td></tr></tbody></table></div>`;
        return { scroll: document.documentElement.scrollWidth, inner: document.documentElement.clientWidth };
      },
      [wrapAttrs, tableCls] as const,
    );
    expect(r.scroll, name).toBeLessThanOrEqual(r.inner);
  }
});

// Sticky last column: the actions column stays at the right edge while a wide table scrolls sideways.
const loadStickyLast = async (page: import("@playwright/test").Page, width = 800) => {
  await page.setViewportSize({ width, height: 700 });
  await page.goto(harnessUrl("table", "sticky-last-col.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const cellRight = (page: import("@playwright/test").Page, sel: string) => page.locator(sel).evaluate((e) => e.getBoundingClientRect().right);

test("sticky last col: the actions column stays at the right edge while the table scrolls sideways", async ({ page }) => {
  await loadStickyLast(page);
  const wrap = page.locator(".at-table-wrap");
  const max = await wrap.evaluate((w) => w.scrollWidth - w.clientWidth);
  expect(max).toBeGreaterThan(150);
  const wrapRight = await wrap.evaluate((w) => w.getBoundingClientRect().left + w.clientWidth);
  const last = "tbody tr:first-child > :last-child";
  // pinned to the visible right edge before scrolling (within the table's 1px border)
  expect(Math.abs((await cellRight(page, last)) - wrapRight)).toBeLessThanOrEqual(1);
  expect(Math.abs((await cellRight(page, "thead tr > :last-child")) - wrapRight)).toBeLessThanOrEqual(1);
  const second0 = await cellX(page, "tbody tr:first-child > :nth-child(2)");
  await wrap.evaluate((w) => (w.scrollLeft = 150));
  expect(Math.abs((await cellRight(page, last)) - wrapRight)).toBeLessThanOrEqual(1);
  expect(Math.abs((await cellX(page, "tbody tr:first-child > :nth-child(2)")) - (second0 - 150))).toBeLessThanOrEqual(1);
  // the actions cell covers the cells scrolling under it and has a divider on its left
  const box = (await page.locator(last).boundingBox())!;
  const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("td")?.className, [box.x + 4, box.y + box.height / 2]);
  expect(hit).toContain("at-table__actions");
  expect(await page.locator(last).evaluate((e) => getComputedStyle(e).borderLeftWidth)).toBe("1px");
  expect(await page.locator(last).evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
  // the table scrolls instead of breaking a date in the middle: one line, like the header
  const dateCell = page.locator("tbody tr:first-child td[data-label='Bắt đầu']");
  expect(await dateCell.evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects().length; })).toBe(1);
});

test("sticky last col: phones (360px) stack the table as cards, nothing sticky", async ({ page }) => {
  await loadStickyLast(page, 360);
  expect(await page.locator("tbody tr:first-child > :last-child").evaluate((e) => getComputedStyle(e).position)).not.toBe("sticky");
});
