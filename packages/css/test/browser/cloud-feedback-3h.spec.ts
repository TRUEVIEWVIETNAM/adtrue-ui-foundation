import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

// AdTRUE Cloud feedback batch 3, group H (spec 2026-12-15-cloud-feedback-batch3h-design.md).

const open = async (page: Page, component: string, file: string, opts: { width?: number; js?: boolean; theme?: "light" | "dark" } = {}) => {
  await page.setViewportSize({ width: opts.width ?? 1280, height: 800 });
  await page.goto(harnessUrl(component, file, { js: opts.js ?? false, theme: opts.theme ?? "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const css = (page: Page, sel: string, prop: string) => page.locator(sel).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);
const height = async (page: Page, sel: string) => (await page.locator(sel).first().boundingBox())!.height;

test.describe("quick filter: one swipeable row on phones by default (85)", () => {
  test("eight items stay on one row at 375px; --wrap wraps them", async ({ page }) => {
    await open(page, "quick-filter", "basic.html", { width: 375 });
    const list = ".at-quick-filter__list";
    expect(await css(page, list, "flex-wrap")).toBe("nowrap");
    expect(await css(page, list, "overflow-x")).toBe("auto");
    expect(await height(page, list)).toBeLessThan(2 * (await height(page, ".at-quick-filter__item")));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.locator(".at-quick-filter").first().evaluate((e) => e.classList.add("at-quick-filter--wrap"));
    expect(await css(page, list, "flex-wrap")).toBe("wrap");
    expect(await height(page, list)).toBeGreaterThan(2 * (await height(page, ".at-quick-filter__item")));
  });
  test("from 768px the row wraps as before", async ({ page }) => {
    await open(page, "quick-filter", "basic.html", { width: 1280 });
    expect(await css(page, ".at-quick-filter__list", "flex-wrap")).toBe("wrap");
  });
  test("a row with a more menu keeps wrapping, so the menu is never cut", async ({ page }) => {
    await open(page, "quick-filter", "more.html", { width: 375 });
    expect(await css(page, ".at-quick-filter__list", "flex-wrap")).toBe("wrap");
    expect(await css(page, ".at-quick-filter__list", "overflow-x")).toBe("visible");
  });
});

test.describe("swatch takes any colour (86)", () => {
  test("--at-swatch-on sets the tick colour; the custom example uses an old #hex", async ({ page }) => {
    await open(page, "swatch", "custom.html");
    const items = page.locator(".at-swatch__item");
    expect(await items.first().getAttribute("style")).toContain("#6b3ff2");
    const yellow = page.locator(".at-swatch__item", { hasText: "Vàng" });
    await yellow.locator("input").check({ force: true });
    expect(await yellow.evaluate((e) => getComputedStyle(e, "::after").borderRightColor)).toBe("rgb(0, 0, 0)");
  });
});

test.describe("metric hint and clickable cards (87)", () => {
  test("at-metric__hint is a neutral muted line", async ({ page }) => {
    await open(page, "metric", "link.html");
    const hint = ".at-metric__hint";
    expect(await css(page, hint, "font-size")).toBe("12px");
    expect(await css(page, hint, "color")).toBe(await css(page, ".at-metric__label", "color"));
  });
  test("a card that is a link is not underlined and shows hover", async ({ page }) => {
    await open(page, "metric", "link.html");
    const card = page.locator("a.at-card").first();
    expect(await card.evaluate((e) => getComputedStyle(e).textDecorationLine)).toBe("none");
    expect(await card.locator(".at-metric__value").evaluate((e) => getComputedStyle(e).textDecorationLine)).toBe("none");
    const before = await card.evaluate((e) => getComputedStyle(e).backgroundColor);
    await card.hover();
    await expect.poll(() => card.evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe(before);
  });
});

/** Open the drawer of drawer/basic.html as a modal over a tall page, with a tall body (optionally wrapped in a form). */
const tallDrawer = (page: Page, form: boolean) =>
  page.evaluate((wrap) => {
    document.querySelector("main")!.insertAdjacentHTML("beforeend", "<div id=\"tall\"></div>");
    (document.querySelector("#tall") as HTMLElement).style.blockSize = "3000px";
    const d = document.querySelector<HTMLDialogElement>("dialog.at-drawer")!;
    d.querySelector(".at-drawer__body")!.insertAdjacentHTML("beforeend", "<p>Bộ lọc</p>".repeat(120));
    if (wrap) {
      const f = document.createElement("form");
      f.method = "dialog";
      f.append(...d.children);
      d.append(f);
    }
    d.style.transition = "none";
    d.showModal();
  }, form);

test.describe("drawer keeps its header and footer in view (91)", () => {
  for (const form of [false, true]) {
    test(`a long body scrolls, the footer stays on screen${form ? " (form inside)" : ""}`, async ({ page }) => {
      await open(page, "drawer", "basic.html");
      await tallDrawer(page, form);
      const footer = (await page.locator(".at-drawer__footer").boundingBox())!;
      expect(footer.y + footer.height).toBeLessThanOrEqual(800 + 1);
      expect(footer.y).toBeGreaterThan(0);
      const body = page.locator(".at-drawer__body");
      expect(await body.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
      expect(await css(page, ".at-drawer__body", "overflow-y")).toBe("auto");
    });
  }
  test("a drawer shown in the page flow (no modal) is not cut", async ({ page }) => {
    await open(page, "drawer", "basic.html");
    await page.evaluate(() => {
      const d = document.querySelector<HTMLDialogElement>("dialog.at-drawer")!;
      d.querySelector(".at-drawer__body")!.insertAdjacentHTML("beforeend", "<p>Bộ lọc</p>".repeat(60));
      d.show();
    });
    const body = page.locator(".at-drawer__body");
    expect(await body.evaluate((e) => e.scrollHeight <= e.clientHeight)).toBe(true);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
  });
});

test.describe("an open modal stops the page behind from scrolling (92)", () => {
  test("wheel over the backdrop does not scroll the page; closing gives scrolling back", async ({ page }) => {
    await open(page, "drawer", "basic.html");
    await tallDrawer(page, false);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
    await page.mouse.move(100, 400);
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.evaluate(() => document.querySelector<HTMLDialogElement>("dialog.at-drawer")!.close());
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
  });
  test("a dialog locks the page too", async ({ page }) => {
    await open(page, "dialog", "basic.html");
    await page.evaluate(() => document.querySelector<HTMLDialogElement>("dialog.at-dialog")!.showModal());
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
    expect(await css(page, ".at-dialog", "overscroll-behavior-y")).toBe("contain");
  });
});
