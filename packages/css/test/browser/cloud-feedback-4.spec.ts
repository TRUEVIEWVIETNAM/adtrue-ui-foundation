import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

// AdTRUE Cloud feedback batch 4 (spec 2026-12-21-cloud-feedback-batch4-design.md).

const open = async (page: Page, component: string, file: string, opts: { width?: number; js?: boolean; theme?: "light" | "dark" } = {}) => {
  await page.setViewportSize({ width: opts.width ?? 1280, height: 800 });
  await page.goto(harnessUrl(component, file, { js: opts.js ?? false, theme: opts.theme ?? "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test.describe("preset tiles on phones (93)", () => {
  test("two columns in a 282px list; a pressed tile keeps its label on one line", async ({ page }) => {
    await open(page, "preset", "tiles.html", { width: 375, js: true });
    const list = page.locator(".at-preset--tiles .at-preset__list").first();
    await list.evaluate((e) => ((e as HTMLElement).style.width = "282px"));
    expect(await list.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length)).toBe(2);
    const tile = list.locator(".at-preset__item", { hasText: "Chiều" });
    await tile.evaluate((e) => e.setAttribute("aria-pressed", "true"));
    expect(await tile.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    const labelLines = await tile.locator(".at-preset__body").evaluate((e) => {
      const r = document.createRange();
      r.selectNodeContents(e.firstChild!);
      return r.getClientRects().length;
    });
    expect(labelLines).toBe(1);
  });
});

test.describe("inline edit says Saved in the page's language (96)", () => {
  for (const [name, html, wrapper, said] of [
    ["en", "en", null, "Saved"],
    ["ja", "ja", null, "Saved"],
    ["no lang", null, null, "Đã lưu"],
    ["a vi part of an en page", "en", "vi", "Đã lưu"],
  ] as const) {
    test(name, async ({ page }) => {
      await open(page, "inline-edit", "basic.html", { js: true });
      const root = page.locator(".at-inline-edit").first();
      await root.evaluate(
        (el, [html, wrapper]) => {
          document.querySelectorAll("[lang]").forEach((e) => e.removeAttribute("lang"));
          if (html) document.documentElement.lang = html;
          if (wrapper) el.parentElement!.lang = wrapper;
        },
        [html, wrapper] as const,
      );
      await root.locator(".at-inline-edit__edit").click();
      await root.evaluate((el) => (window as any).AdtrueUI.setValue(el, "Tên mới"));
      await expect(root.locator("[aria-live]")).toHaveText(said);
    });
  }
});

test.describe("table bottom corners (100)", () => {
  /** Bottom-left radius of the row's first cell and bottom-right radius of its last cell. */
  const corners = (page: Page, row: string) =>
    page
      .locator(row)
      .first()
      .evaluate((tr) => [getComputedStyle(tr.firstElementChild!).borderBottomLeftRadius, getComputedStyle(tr.lastElementChild!).borderBottomRightRadius]);
  const LAST = ".at-table tbody > tr:last-child";

  test("the last row follows the table's corners, the row before it does not", async ({ page }) => {
    await open(page, "table", "basic.html");
    expect(await corners(page, LAST)).toEqual(["8px", "8px"]);
    expect(await corners(page, ".at-table tbody > tr:nth-last-child(2)")).toEqual(["0px", "0px"]);
  });
  test("with a total row only the total row is rounded", async ({ page }) => {
    await open(page, "table", "summary.html");
    expect(await corners(page, LAST)).toEqual(["0px", "0px"]);
    expect(await corners(page, ".at-table__summary tr:last-child")).toEqual(["8px", "8px"]);
  });
  test("a hidden detail row at the end leaves the corners to the row shown last", async ({ page }) => {
    await open(page, "table", "basic.html");
    await page.locator(".at-table tbody").first().evaluate((b) => b.insertAdjacentHTML("beforeend", '<tr class="at-table__detail" hidden><td colspan="9">x</td></tr>'));
    expect(await corners(page, ".at-table tbody > tr:nth-last-child(2)")).toEqual(["8px", "8px"]);
    await page.locator(".at-table__detail").evaluate((d) => d.removeAttribute("hidden"));
    expect(await corners(page, ".at-table tbody > tr:nth-last-child(2)")).toEqual(["0px", "0px"]);
    expect(await corners(page, LAST)).toEqual(["8px", "8px"]);
  });
  test("several hidden rows at the end leave the corners to the row shown last", async ({ page }) => {
    await open(page, "table", "basic.html");
    await page.locator(".at-table tbody").first().evaluate((b) => [...b.children].slice(-2).forEach((tr) => ((tr as HTMLElement).hidden = true)));
    const shown = page.locator(".at-table").first().locator("tbody > tr:not([hidden])").last();
    expect(await shown.evaluate((tr) => [getComputedStyle(tr.firstElementChild!).borderBottomLeftRadius, getComputedStyle(tr.lastElementChild!).borderBottomRightRadius])).toEqual(["8px", "8px"]);
    expect(await shown.evaluate((tr) => getComputedStyle(tr.lastElementChild!).borderBottomWidth)).toBe("0px");
  });
  test("closed detail at the end: the row shown last has no line of its own on the table's border", async ({ page }) => {
    await open(page, "table", "expandable.html", { js: true });
    const line = (row: string) => page.locator(`.at-table tbody > ${row}`).evaluate((tr) => getComputedStyle(tr.lastElementChild!).borderBottomWidth);
    await expect(page.locator("#cp-grab-detail")).toBeHidden();
    expect(await line("#cp-grab")).toBe("0px");
    expect(await line("#cp-nb")).toBe("1px");
    await page.locator("#cp-grab .at-table__expand").click();
    await expect(page.locator("#cp-grab-detail")).toBeVisible();
    expect(await line("#cp-grab-detail")).toBe("0px");
  });
  test("one empty cell across the table rounds both corners", async ({ page }) => {
    await open(page, "table", "basic.html");
    await page.locator(".at-table tbody").first().evaluate((b) => (b.innerHTML = '<tr><td class="at-table__empty" colspan="9">Chưa có dữ liệu</td></tr>'));
    expect(await corners(page, LAST)).toEqual(["8px", "8px"]);
  });
  for (const wrap of [false, true]) {
    test(`square in a flush card${wrap ? " through at-table-wrap" : ""}`, async ({ page }) => {
      await open(page, "table", "basic.html");
      await page
        .locator(".at-table")
        .first()
        .evaluate((t, wrap) => {
          const card = document.createElement("section");
          card.className = "at-card at-card--flush";
          document.querySelector("main")!.append(card);
          const w = document.createElement("div");
          w.className = "at-table-wrap";
          if (wrap) card.append(w);
          (wrap ? w : card).append(t);
        }, wrap);
      expect(await corners(page, `.at-card--flush ${LAST}`)).toEqual(["0px", "0px"]);
      await page.locator(".at-card--flush .at-table").evaluate((t) => t.classList.add("at-table--no-stack"));
      expect(await corners(page, `.at-card--flush ${LAST}`)).toEqual(["0px", "0px"]);
    });
  }
  test("square in the shipped flush card (at-card__body around at-table-wrap)", async ({ page }) => {
    await open(page, "table", "in-card.html");
    await expect(page.locator(".at-card--flush > .at-card__body > .at-table-wrap > .at-table")).toHaveCount(1);
    expect(await corners(page, `.at-card--flush ${LAST}`)).toEqual(["0px", "0px"]);
    await page.locator(".at-card--flush .at-card__body").evaluate((b) => b.replaceChildren(b.querySelector(".at-table")!));
    expect(await corners(page, `.at-card--flush > .at-card__body > ${LAST}`)).toEqual(["0px", "0px"]);
  });
  test("phones: a stacked table's cells stay square, --no-stack is rounded", async ({ page }) => {
    await open(page, "table", "basic.html", { width: 375 });
    expect(await corners(page, LAST)).toEqual(["0px", "0px"]);
    await page.locator(".at-table").first().evaluate((t) => t.classList.add("at-table--no-stack"));
    expect(await corners(page, LAST)).toEqual(["8px", "8px"]);
  });
});
