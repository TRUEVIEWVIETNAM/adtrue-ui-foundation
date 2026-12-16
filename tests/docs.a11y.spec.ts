import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { GUIDE_ORDER } from "../guides/order";
import { KIND_DIR } from "../tools/guides/src/types";

const PAGES = [
  "/",
  "/foundations/colors/",
  "/foundations/typography/",
  "/foundations/states/",
  "/vi/foundations/states/",
  "/foundations/spacing/",
  "/foundations/icons/",
  "/ai/",
  "/vi/foundations/colors/",
  "/components/button/",
  "/components/table/",
  "/components/dialog/",
  "/vi/components/button/",
  "/screens/dashboard/",
  "/screens/assistant/",
  "/vi/screens/list/",
];

for (const path of PAGES) {
  test(`axe wcag2aa: ${path}`, async ({ page }) => {
    await page.goto(path);
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const summary = result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
    expect(summary).toEqual([]);
  });
}

// Guide pages: a "don't" demo shows a mistake on purpose (a missing label…), so axe skips those demos only.
const GUIDE_PATHS = [
  "ui-patterns/",
  "scenarios/",
  ...Object.entries(GUIDE_ORDER).flatMap(([kind, ids]) => ids.map((id) => `${KIND_DIR[kind as keyof typeof KIND_DIR]}/${id}/`)),
];
// Every guide page in both locales.
const GUIDE_PAGES = GUIDE_PATHS.flatMap((p) => [`/${p}`, `/vi/${p}`]);
for (const path of GUIDE_PAGES) {
  test(`axe wcag2aa: ${path}`, async ({ page }) => {
    await page.goto(path);
    // Open dialogs in demos fade in (@starting-style): measure contrast once their transitions end
    // (transitions only: skeleton and spinner animations never finish).
    await page.evaluate(() =>
      Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))),
    );
    const result = await new AxeBuilder({ page }).exclude("[data-at-dont] .at-doc-demo").withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
  });
}

test("the axe exclusion only covers don't demos", async ({ page }) => {
  await page.goto("/ui-patterns/navigation/");
  expect(await page.locator("[data-at-dont] .at-doc-demo").count()).toBeGreaterThan(0);
  expect(await page.locator(".at-doc-demo").count()).toBeGreaterThan(await page.locator("[data-at-dont] .at-doc-demo").count());
});

test("axe wcag2aa at 360px: /foundations/colors/", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/foundations/colors/");
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
});
