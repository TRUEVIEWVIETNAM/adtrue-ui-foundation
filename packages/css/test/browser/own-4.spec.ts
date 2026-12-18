import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

// Spec 2026-12-18-own-components-review-design.md: step 4 (result replaces error-page).
const load = async (page: Page, c: string, file = "basic.html", theme: "light" | "dark" = "light") => {
  await page.goto(harnessUrl(c, file, { js: true, theme }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const style = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { fontSize: s.fontSize, fontWeight: s.fontWeight, color: s.color };
  });

test.describe("result with an error code (§3.1)", () => {
  test("http-errors example: 403, 404, 500 with an h1 title each", async ({ page }) => {
    await load(page, "result", "http-errors.html");
    await expect(page.locator(".at-result__code")).toHaveText(["403", "404", "500"]);
    await expect(page.locator(".at-result:has(> .at-result__code) > h1.at-result__title")).toHaveCount(3);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`the code looks like at-error-page__code (${theme})`, async ({ page }) => {
      await load(page, "error-page", "basic.html", theme);
      const old = await style(page, ".at-error-page__code");
      await load(page, "result", "http-errors.html", theme);
      expect(await style(page, ".at-result__code")).toEqual(old);
    });
  }

  test("a result with a code takes the error page layout; one without keeps its own", async ({ page }) => {
    await load(page, "error-page");
    const old = await page.locator(".at-error-page").first().evaluate((el) => {
      const s = getComputedStyle(el);
      return { minHeight: s.minHeight, gap: s.rowGap, padding: s.padding };
    });
    await load(page, "result", "http-errors.html");
    const now = await page.locator(".at-result").first().evaluate((el) => {
      const s = getComputedStyle(el);
      return { minHeight: s.minHeight, gap: s.rowGap, padding: s.padding };
    });
    expect(now).toEqual(old);
    await load(page, "result");
    const plain = await page.locator(".at-result").first().evaluate((el) => getComputedStyle(el).rowGap);
    expect(plain).toBe("12px");
  });

  test("no horizontal overflow at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await load(page, "result", "http-errors.html");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
});
