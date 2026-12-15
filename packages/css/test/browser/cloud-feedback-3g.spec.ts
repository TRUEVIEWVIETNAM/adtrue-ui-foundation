import { expect, test, type Page } from "@playwright/test";
import { contrastRatio } from "../../../tokens/src/contrast";
import { harnessUrl } from "./harness";

// AdTRUE Cloud feedback batch 3, group G: at-preset (spec 2026-12-15-cloud-feedback-batch3g-design.md).

const open = async (page: Page, file: string, opts: { width?: number; js?: boolean; theme?: "light" | "dark" } = {}) => {
  await page.setViewportSize({ width: opts.width ?? 1280, height: 800 });
  await page.goto(harnessUrl("preset", file, { js: opts.js ?? false, theme: opts.theme ?? "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
/** Without JS the block stays hidden (data-at-js-only): show it to measure the CSS; no transitions while measuring. */
const reveal = (page: Page) =>
  page.evaluate(() => {
    document.querySelectorAll<HTMLElement>(".at-preset[hidden]").forEach((e) => (e.hidden = false));
    const s = document.createElement("style");
    s.textContent = ".at-preset__item { transition: none !important; }";
    document.head.append(s);
  });
/** 36px is the minimum: an item with a hint grows to two lines, and items of a row share its height. Measure a row without hints. */
const dropHint = (page: Page) => page.evaluate(() => document.querySelectorAll(".at-preset__hint").forEach((h) => h.remove()));
const css = (page: Page, sel: string, prop: string) => page.locator(sel).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);
const height = async (page: Page, sel: string) => (await page.locator(sel).first().boundingBox())!.height;
/** A colour (or the value of a token) as #rrggbb; color-mix() and light-dark() resolve through a canvas. */
const hex = (page: Page, value: string) =>
  page.evaluate((v) => {
    const s = document.createElement("span");
    s.style.color = v;
    document.body.append(s);
    const c = document.createElement("canvas").getContext("2d")!;
    c.fillStyle = getComputedStyle(s).color;
    s.remove();
    c.fillRect(0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
  }, value);
const colour = async (page: Page, sel: string, prop: string) => hex(page, await css(page, sel, prop));
const ITEM = ".at-preset__item";
const PRESSED = '.at-preset__item[aria-pressed="true"]';
const pressFirst = (page: Page) => page.locator(ITEM).first().evaluate((e) => e.setAttribute("aria-pressed", "true"));

test.describe("preset: looks like buttons on the DS scale", () => {
  test("items are 36px, 32px with --sm, at least 52px as tiles, 44px on phones; radius md", async ({ page }) => {
    await open(page, "basic.html");
    await reveal(page);
    await dropHint(page);
    expect(await height(page, ITEM)).toBe(36);
    expect(await css(page, ITEM, "border-radius")).toBe(await css(page, ":root", "--at-radius-md").then((v) => v.trim()));
    await open(page, "states.html");
    await reveal(page);
    expect(await height(page, `.at-preset--sm ${ITEM}`)).toBe(32);
    await open(page, "tiles.html");
    await reveal(page);
    expect(await height(page, ITEM)).toBeGreaterThanOrEqual(52);
    expect(await css(page, ".at-preset--tiles .at-preset__list", "display")).toBe("grid");
    await open(page, "basic.html", { width: 375 });
    await reveal(page);
    await dropHint(page);
    expect(await height(page, ITEM)).toBe(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test("an unmatched item is a default button: input border, surface, grey hover", async ({ page }) => {
    await open(page, "basic.html");
    await reveal(page);
    const item = `${ITEM}:nth-child(2)`;
    expect(await colour(page, item, "border-top-color")).toBe(await hex(page, "var(--at-color-border-input)"));
    expect(await colour(page, item, "background-color")).toBe(await hex(page, "var(--at-color-surface)"));
    await page.locator(item).hover();
    await expect.poll(() => colour(page, item, "background-color")).toBe(await hex(page, "var(--at-color-surface-hover)"));
    expect(await css(page, `${item} .at-preset__check`, "display")).toBe("none");
  });

  test("the matching item: primary-light, primary border, a tick, never filled", async ({ page }) => {
    await open(page, "basic.html");
    await reveal(page);
    await pressFirst(page);
    expect(await colour(page, PRESSED, "background-color")).toBe(await hex(page, "var(--at-color-primary-light)"));
    expect(await colour(page, PRESSED, "border-top-color")).toBe(await hex(page, "var(--at-color-primary)"));
    expect(await colour(page, PRESSED, "background-color")).not.toBe(await hex(page, "var(--at-color-primary-filled)"));
    expect(await css(page, `${PRESSED} .at-preset__check`, "display")).not.toBe("none");
  });

  for (const theme of ["light", "dark"] as const) {
    test(`text and hint reach 4.5:1, plain and matching (${theme})`, async ({ page }) => {
      await open(page, "basic.html", { theme });
      await reveal(page);
      await pressFirst(page);
      for (const item of [PRESSED, `${ITEM}:nth-child(2)`]) {
        const bg = await colour(page, item, "background-color");
        expect(contrastRatio(await colour(page, item, "color"), bg), `${item} text`).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(await colour(page, `${item} .at-preset__hint`, "color"), bg), `${item} hint`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  test("--inline puts the label on the row of buttons", async ({ page }) => {
    await open(page, "inline.html");
    await reveal(page);
    const label = (await page.locator(".at-preset--inline .at-preset__label").boundingBox())!;
    const first = (await page.locator(`.at-preset--inline ${ITEM}`).first().boundingBox())!;
    expect(Math.abs(label.y + label.height / 2 - (first.y + first.height / 2))).toBeLessThanOrEqual(8);
    expect(first.x).toBeGreaterThan(label.x + label.width - 1);
  });
});

test.describe("preset behavior fills the fields and follows them", () => {
  const values = (page: Page) =>
    page.evaluate(() => {
      const w = window as unknown as { applied: unknown[]; fired: string[] };
      return { applied: w.applied, fired: w.fired };
    });
  const listen = (page: Page) =>
    page.evaluate(() => {
      const w = window as unknown as { applied: unknown[]; fired: string[] };
      w.applied = [];
      w.fired = [];
      document.addEventListener("at:apply", (e) => w.applied.push((e as CustomEvent).detail));
      for (const t of ["input", "change"]) document.addEventListener(t, (e) => w.fired.push(`${t}:${(e.target as HTMLInputElement).name}`), true);
    });
  const pressed = (page: Page, sel = ".at-preset") => page.locator(`${sel} .at-preset__item`).evaluateAll((els) => els.map((e) => e.getAttribute("aria-pressed")));

  test("shown with JS; every button has aria-pressed and the one matching the fields is true", async ({ page }) => {
    await open(page, "basic.html", { js: true });
    await expect(page.locator(".at-preset")).toBeVisible();
    expect(await pressed(page)).toEqual(["true", "false", "false", "false"]);
  });

  test("no JS: the block stays hidden", async ({ page }) => {
    await open(page, "basic.html");
    await expect(page.locator(".at-preset")).toBeHidden();
  });

  test("date pickers: the shown text and the ISO value both change; input, change and at:apply fire; focus stays", async ({ page }) => {
    await open(page, "basic.html", { js: true });
    await listen(page);
    const next = page.locator(".at-preset__item", { hasText: "Tháng sau" });
    await next.click();
    await expect(page.locator("#pr-1-start")).toHaveValue("01/01/2027");
    await expect(page.locator('input[name="start"]')).toHaveValue("2027-01-01");
    await expect(page.locator("#pr-1-end")).toHaveValue("31/01/2027");
    await expect(page.locator('input[name="end"]')).toHaveValue("2027-01-31");
    expect(await pressed(page)).toEqual(["false", "false", "true", "false"]);
    await expect(next).toBeFocused();
    const { applied, fired } = await values(page);
    expect(applied).toEqual([{ values: { start: "2027-01-01", end: "2027-01-31" } }]);
    expect(fired).toEqual(expect.arrayContaining(["input:start", "change:start", "input:end", "change:end"]));
  });

  test("editing a field by hand turns the match off; typing it back turns it on", async ({ page }) => {
    await open(page, "basic.html", { js: true });
    const start = page.locator("#pr-1-start");
    await start.fill("16/12/2026");
    await start.press("Tab");
    expect(await pressed(page)).toEqual(["false", "false", "false", "false"]);
    await start.fill("15/12/2026");
    await start.press("Tab");
    expect(await pressed(page)).toEqual(["true", "false", "false", "false"]);
  });

  test("a date range picker gets both keys at once; a button with only `to` keeps `from`", async ({ page }) => {
    await open(page, "basic.html", { js: true });
    await page.locator("main").evaluate((m) =>
      m.insertAdjacentHTML(
        "beforeend",
        '<form id="rf"><div class="at-preset" role="group" aria-label="Khoảng" data-at-preset data-at-js-only hidden><div class="at-preset__list">' +
          '<button class="at-preset__item" type="button" data-at-preset-values=\'{"from":"2027-02-01","to":"2027-02-28"}\'><span class="at-preset__body">Tháng 2</span></button>' +
          '<button class="at-preset__item" type="button" data-at-preset-values=\'{"to":"2027-03-31"}\'><span class="at-preset__body">Đến hết tháng 3</span></button></div></div>' +
          '<fieldset class="at-daterange" data-at-daterange><legend class="at-daterange__legend">Khoảng ngày</legend><label class="at-daterange__label" for="rf-from">Từ</label><input class="at-input at-daterange__from" id="rf-from" type="date" name="from" value="2027-01-10"><label class="at-daterange__label" for="rf-to">Đến</label><input class="at-input at-daterange__to" id="rf-to" type="date" name="to" value="2027-01-20"></fieldset></form>',
      ),
    );
    await page.locator("#rf").evaluate((f) => (window as unknown as { AdtrueUI: { init: (n: Node) => void } }).AdtrueUI.init(f));
    await page.locator("#rf .at-preset__item").first().click();
    await expect(page.locator('#rf input[name="from"]')).toHaveValue("2027-02-01");
    await expect(page.locator('#rf input[name="to"]')).toHaveValue("2027-02-28");
    await expect(page.locator("#rf-from")).toHaveValue("01/02/2027");
    await page.locator("#rf .at-preset__item").nth(1).click();
    await expect(page.locator('#rf input[name="from"]')).toHaveValue("2027-02-01");
    await expect(page.locator('#rf input[name="to"]')).toHaveValue("2027-03-31");
    expect(await pressed(page, "#rf .at-preset")).toEqual(["false", "true"]);
  });

  test("time pickers: Sáng sets 06:00 and 12:00", async ({ page }) => {
    await open(page, "tiles.html", { js: true });
    await page.locator(".at-preset__item", { hasText: "Sáng" }).click();
    await expect(page.locator('input[name="from_time"]')).toHaveValue("06:00");
    await expect(page.locator('input[name="to_time"]')).toHaveValue("12:00");
    expect(await pressed(page)).toEqual(["false", "true", "false", "false"]);
  });

  test("checkbox groups: T2–T6 ticks five days; order does not matter; one fewer turns it off", async ({ page }) => {
    await open(page, "inline.html", { js: true });
    expect(await pressed(page)).toEqual(["false", "true", "false"]);
    await page.locator(".at-preset__item", { hasText: "T7, CN" }).click();
    const checked = () => page.locator('input[name="days"]:checked').evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
    expect(await checked()).toEqual(["6", "7"]);
    expect(await pressed(page)).toEqual(["false", "false", "true"]);
    // Ticked by hand in another order: still a match.
    const day = (name: string) => page.locator("label.at-checkbox", { hasText: name });
    await day("Chủ nhật").click();
    await day("Chủ nhật").click();
    expect(await pressed(page)).toEqual(["false", "false", "true"]);
    await day("Thứ bảy").click();
    expect(await pressed(page)).toEqual(["false", "false", "false"]);
  });

  test("a plain number input and a disabled item", async ({ page }) => {
    await open(page, "states.html", { js: true });
    await page.locator(".at-preset--sm .at-preset__item", { hasText: "Tối đa" }).click();
    await expect(page.locator('input[name="volume"]')).toHaveValue("100");
    await page.locator(".at-preset__item", { hasText: "2 năm" }).click({ force: true });
    await expect(page.locator('input[name="contract_end"]')).toHaveValue("2027-06-30");
  });

  test("two blocks on the same field: a click in one recomputes the other", async ({ page }) => {
    await open(page, "basic.html", { js: true });
    await page.locator("form").first().evaluate((f) => {
      f.insertAdjacentHTML(
        "beforeend",
        '<div class="at-preset" id="second" role="group" aria-label="Khác" data-at-preset data-at-js-only hidden><div class="at-preset__list"><button class="at-preset__item" type="button" data-at-preset-values=\'{"start":"2027-01-01"}\'><span class="at-preset__body">Đầu năm</span></button></div></div>',
      );
      (window as unknown as { AdtrueUI: { init: (n: Node) => void } }).AdtrueUI.init(f);
    });
    expect(await pressed(page, "#second")).toEqual(["false"]);
    await page.locator(".at-preset__item", { hasText: "Tháng sau" }).click();
    expect(await pressed(page, "#second")).toEqual(["true"]);
  });
});

test("multi-select and combobox fields are filled through the component, so what they show follows", async ({ page }) => {
  await open(page, "basic.html", { js: true });
  await page.locator("main").evaluate((m) => {
    m.insertAdjacentHTML(
      "beforeend",
      '<form id="mf"><div class="at-preset" role="group" aria-label="Vùng" data-at-preset data-at-js-only hidden><div class="at-preset__list">' +
        '<button class="at-preset__item" type="button" data-at-preset-values=\'{"regions":["Hà Nội","Đà Nẵng"],"location":"dn-1"}\'><span class="at-preset__body">Miền Bắc và Trung</span></button></div></div>' +
        '<div class="at-multiselect" data-at-multiselect><select class="at-multiselect__native" aria-label="Khu vực" name="regions" multiple><option>Hà Nội</option><option>TP.HCM</option><option>Đà Nẵng</option></select></div>' +
        '<div class="at-combobox" data-at-combobox><select class="at-input at-combobox__native" aria-label="Vị trí" name="location"><option value="" selected>Gõ để tìm…</option><option value="hn-1">Vincom Bà Triệu · LED 01</option><option value="dn-1">Big C Đà Nẵng · LCD 12</option></select></div></form>',
    );
    (window as unknown as { AdtrueUI: { init: (n: Node) => void } }).AdtrueUI.init(m.querySelector("#mf")!);
  });
  await page.locator("#mf .at-preset__item").click();
  await expect(page.locator("#mf .at-multiselect .at-tag__label")).toHaveText([/Hà Nội/, /Đà Nẵng/]);
  await expect(page.locator("#mf .at-combobox__input")).toHaveValue("Big C Đà Nẵng · LCD 12");
  await expect(page.locator("#mf .at-preset__item")).toHaveAttribute("aria-pressed", "true");
});
