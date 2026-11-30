import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/foundations/colors/",
  "/foundations/typography/",
  "/foundations/spacing/",
  "/foundations/icons/",
  "/ai/",
  "/en/foundations/colors/",
  "/components/button/",
  "/components/table/",
  "/components/dialog/",
  "/en/components/button/",
  "/screens/dashboard/",
  "/screens/assistant/",
  "/en/screens/list/",
];

for (const path of PAGES) {
  test(`axe wcag2aa: ${path}`, async ({ page }) => {
    await page.goto(path);
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const summary = result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
    expect(summary).toEqual([]);
  });
}

test("axe wcag2aa at 360px: /foundations/colors/", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/foundations/colors/");
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
});
