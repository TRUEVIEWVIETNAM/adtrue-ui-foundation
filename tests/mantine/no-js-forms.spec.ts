import { expect, test } from "@playwright/test";
import { harnessUrl } from "../../packages/css/test/browser/harness";

/** New inputs submit the right values without adtrue.js (harness js=0; spec 2026-12-01 §3). */
test.beforeEach(({}, info) => test.skip(info.project.name !== "light", "once"));

async function formData(page: import("@playwright/test").Page, component: string, fill: (page: import("@playwright/test").Page) => Promise<unknown>) {
  await page.goto(harnessUrl(component, "basic.html", { js: false, theme: "light" }));
  await fill(page);
  return page.locator("form").first().evaluate((f) => [...new FormData(f as HTMLFormElement).entries()].map(([k, v]) => `${k}=${v}`));
}

test("number-input submits the number", async ({ page }) => {
  expect(await formData(page, "number-input", (p) => p.locator("input[type=number]").fill("12"))).toContain("plays=12");
});
test("password-input submits what was typed", async ({ page }) => {
  expect(await formData(page, "password-input", (p) => p.locator("input[type=password]").fill("bí-mật-123"))).toContain("password=bí-mật-123");
});
test("pin-input submits the code from one field", async ({ page }) => {
  expect(await formData(page, "pin-input", (p) => p.locator(".at-pin-input__single").fill("123456"))).toContain("otp=123456");
});
test("tags-input submits a comma-joined string", async ({ page }) => {
  expect(await formData(page, "tags-input", (p) => p.locator(".at-tags-input__source").fill("Hà Nội, Đà Nẵng"))).toContain("regions=Hà Nội, Đà Nẵng");
});
test("chip (checkbox) submits the checked values", async ({ page }) => {
  const data = await formData(page, "chip", (p) => p.locator(".at-chip__label", { hasText: "LCD" }).click());
  expect(data.filter((d) => d.startsWith("types="))).toEqual(["types=led", "types=lcd", "types=kiosk"]);
});
test("range-slider submits both bounds", async ({ page }) => {
  expect(await formData(page, "range-slider", async () => {})).toEqual(expect.arrayContaining(["from=8", "to=22"]));
});
test("date-time-picker submits ISO date and time", async ({ page }) => {
  expect(await formData(page, "date-time-picker", async () => {})).toContain("start=2026-12-01T09:30");
});
test("month-picker submits yyyy-mm", async ({ page }) => {
  expect(await formData(page, "month-picker", async () => {})).toContain("month=2026-12");
});
