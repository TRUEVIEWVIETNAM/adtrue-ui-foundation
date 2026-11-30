import { expect, test } from "@playwright/test";

test("component page table of contents lists its sections", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/dialog/");
  const toc = page.locator("starlight-toc nav a");
  expect(await toc.count()).toBeGreaterThanOrEqual(5);
  await expect(toc.filter({ hasText: "Ví dụ" })).toHaveCount(1);
});

test("light/dark buttons of an example sit on one line", async ({ page }) => {
  await page.goto("/components/dialog/");
  const tops = await page.locator(".at-doc-example").first().locator("[data-doc-theme]").evaluateAll((bs) => bs.map((b) => Math.round(b.getBoundingClientRect().top)));
  expect(tops).toHaveLength(2);
  expect(tops[0]).toBe(tops[1]);
});

test("use / avoid columns start at the same height", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/components/dialog/");
  const tops = await page.locator(".at-doc-usage > div").evaluateAll((ds) => ds.map((d) => Math.round(d.firstElementChild!.getBoundingClientRect().top)));
  expect(tops[0]).toBe(tops[1]);
});
