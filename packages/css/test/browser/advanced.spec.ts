import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const load = async (page: Page, c: string, js = true, f = "basic.html") => {
  await page.goto(harnessUrl(c, f, { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const vi = (d: Date) => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

test("combobox matches without diacritics", async ({ page }) => {
  await load(page, "combobox");
  const input = page.locator(".at-combobox__input").first();
  await expect(input).toHaveAttribute("role", "combobox");
  await input.fill("vincom");
  const opts = page.locator(".at-combobox__option");
  await expect(opts).toHaveCount(1);
  await expect(opts.first()).toContainText("Vincôm");
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant", /.+/);
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue(/Vincôm/);
  await expect(input).toHaveAttribute("aria-expanded", "false");
});

test("multi-select toggles options and Backspace removes the last tag", async ({ page }) => {
  await load(page, "multi-select");
  const input = page.locator(".at-multiselect__input").first();
  await input.click();
  await page.locator(".at-multiselect__option", { hasText: "Hà Nội" }).click();
  await page.locator(".at-multiselect__option", { hasText: "TP.HCM" }).click();
  await expect(page.locator(".at-multiselect .at-tag")).toHaveCount(2);
  expect(await page.locator("select.at-multiselect__native option:checked").count()).toBe(2);
  await input.focus();
  await page.keyboard.press("Backspace");
  await expect(page.locator(".at-multiselect .at-tag")).toHaveCount(1);
});

test("datepicker keyboard navigation and vi-VN format", async ({ page }) => {
  await load(page, "date-picker");
  await page.locator(".at-datepicker__toggle").first().click();
  const cal = page.locator(".at-calendar").first();
  await expect(cal).toBeVisible();
  await expect(cal.locator("[role='grid']")).toBeVisible();
  const first = cal.locator("[role='columnheader']").first();
  await expect(first).toHaveText("T2");
  const focused = page.locator(".at-calendar__day:focus");
  const start = await focused.getAttribute("data-date");
  await page.keyboard.press("ArrowRight");
  const next = new Date(`${start}T00:00:00`);
  next.setDate(next.getDate() + 1);
  await expect(page.locator(".at-calendar__day:focus")).toHaveAttribute("data-date", iso(next));
  await page.keyboard.press("Enter");
  await expect(page.locator(".at-datepicker__input").first()).toHaveValue(vi(next));
  await expect(page.locator(".at-datepicker input[type='hidden']").first()).toHaveValue(iso(next));
  await expect(cal).toBeHidden();
});

test("timepicker lists 15-minute steps", async ({ page }) => {
  await load(page, "time-picker");
  await page.locator(".at-timepicker__input").first().click();
  await expect(page.locator(".at-timepicker__option").nth(1)).toHaveText("00:15");
  await page.locator(".at-timepicker__option", { hasText: "08:30" }).click();
  await expect(page.locator(".at-timepicker__input").first()).toHaveValue("08:30");
});

test("daterange selects range and quick presets", async ({ page }) => {
  await load(page, "date-range-picker");
  await page.locator(".at-daterange__toggle").first().click();
  await page.locator(".at-daterange__preset", { hasText: "7 ngày" }).click();
  const today = new Date();
  const from = new Date(today);
  from.setDate(today.getDate() - 6);
  await expect(page.locator(".at-daterange__from").first()).toHaveValue(vi(from));
  await expect(page.locator(".at-daterange__to").first()).toHaveValue(vi(today));
  await page.locator(".at-daterange__toggle").first().click();
  const days = page.locator(".at-calendar").first().locator(".at-calendar__day:not([data-outside])");
  await days.nth(2).click();
  await days.nth(5).click();
  await expect(page.locator(".at-calendar__day[data-range='middle']")).toHaveCount(2);
});

test("upload rejects oversize file with message", async ({ page }) => {
  await load(page, "file-upload");
  await page.locator(".at-upload__input").first().setInputFiles({ name: "video.mp4", mimeType: "video/mp4", buffer: Buffer.alloc(6 * 1024 * 1024) });
  await expect(page.locator(".at-upload__error").first()).toBeVisible();
  await expect(page.locator(".at-upload__error").first()).toContainText("video.mp4");
  await expect(page.locator(".at-upload__file")).toHaveCount(0);
  await page.locator(".at-upload__input").first().setInputFiles({ name: "anh.png", mimeType: "image/png", buffer: Buffer.alloc(1024) });
  await expect(page.locator(".at-upload__file")).toHaveCount(1);
  await expect(page.locator(".at-upload__error").first()).toBeHidden();
});

test("no-JS fallbacks are native controls", async ({ page }) => {
  for (const [c, sel] of [
    ["combobox", "input[list]"],
    ["multi-select", "select[multiple]"],
    ["date-picker", "input[type='date']"],
    ["time-picker", "input[type='time']"],
    ["date-range-picker", "input[type='date']"],
    ["file-upload", "input[type='file']"],
  ] as const) {
    await load(page, c, false);
    expect(await page.locator(sel).count(), c).toBeGreaterThan(0);
  }
});

test("open popups pass axe (calendar, range, listboxes)", async ({ page }) => {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  const check = async () => {
    const r = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  };
  await load(page, "date-picker");
  await page.locator(".at-datepicker__toggle").first().click();
  await check();
  await load(page, "date-range-picker");
  await page.locator(".at-daterange__toggle").first().click();
  await check();
  await load(page, "combobox");
  await page.locator(".at-combobox__input").first().fill("a");
  await check();
  await load(page, "multi-select");
  await page.locator(".at-multiselect__input").first().click();
  await check();
});
