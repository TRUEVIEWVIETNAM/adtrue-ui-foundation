import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { screenPages } from "../apps/demo-html/screens";

const BASE = "http://localhost:4500";
const BASE_UI = "http://localhost:4501/ui";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

for (const path of ["/", "/interactive"]) {
  test(`axe: demo-next ${path}`, async ({ page }) => {
    await page.goto(BASE + path);
    await page.waitForLoadState("networkidle");
    // Same standard as the component tests: WCAG 2 A/AA rules.
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });
}

test("demo-next: menu opens from the keyboard", async ({ page }) => {
  await page.goto(BASE + "/interactive");
  await page.waitForLoadState("networkidle");
  const trigger = page.locator(".at-menu__trigger").first();
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".at-menu").first()).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(page.locator(".at-menu").first()).not.toHaveAttribute("open", "");
});

test("demo-next: dialog opens and closes", async ({ page }) => {
  await page.goto(BASE + "/interactive");
  await page.waitForLoadState("networkidle");
  await page.locator("[data-at-dialog-open]").first().click();
  const dialog = page.locator("dialog.at-dialog[open]");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("demo-next: date picker picks a date", async ({ page }) => {
  await page.goto(BASE + "/interactive");
  await page.waitForLoadState("networkidle");
  // The Date picker example, not the first date field of the page (Preset fills two of its own).
  const dp = page.locator("#date-picker .at-datepicker").first();
  await dp.locator(".at-datepicker__toggle").click();
  await dp.locator('[data-date="2026-11-12"]').click();
  await expect(dp.locator(".at-datepicker__input")).toHaveValue("12/11/2026");
  await expect(dp.locator("input[data-at-iso]")).toHaveValue("2026-11-12");
});

test("demo-next: icons load under basePath /ui", async ({ page }) => {
  const failed: string[] = [];
  page.on("response", (r) => r.status() >= 400 && failed.push(r.url()));
  await page.goto(BASE_UI + "/interactive");
  await page.waitForLoadState("networkidle");
  const hrefs = await page.locator("svg.at-icon use").evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute("href")!.split("#")[0]))]);
  expect(hrefs.length).toBeGreaterThan(0);
  for (const h of hrefs) {
    const res = await page.request.get(new URL(h, page.url()).href);
    expect(res.status(), h).toBe(200);
    expect(await res.text()).toContain("at-icon-calendar-month");
  }
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain("Inter");
  expect(failed).toEqual([]);
});

for (const p of screenPages) {
  test(`axe: demo-next screen ${p.id}`, async ({ page }) => {
    await page.goto(`${BASE}/screens/${p.id}`);
    await page.waitForLoadState("networkidle");
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });
}
