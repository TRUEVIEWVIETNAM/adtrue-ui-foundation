import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { screenPages } from "../apps/demo-html/screens";
import { scanFile } from "../packages/lint/src/scan";
import { openScreen, SCREEN_ORIGIN, screenUrl } from "./screens-helpers";

const DIR = join(import.meta.dirname, "..", "apps", "demo-html", "screens");
const ORIGIN = SCREEN_ORIGIN;

test("every screen page file exists and every file is registered", () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith(".html")).sort();
  expect(files).toEqual(screenPages.map((p) => p.file).sort());
});

for (const p of screenPages) {
  test(`${p.id} is clean of adtrue-ui check`, () => {
    const file = join(DIR, p.file);
    expect(existsSync(file)).toBe(true);
    expect(scanFile(`screens/${p.file}`, readFileSync(file, "utf8"))).toEqual([]);
  });

  for (const width of [360, 1280]) {
    test(`${p.id} passes axe, has no horizontal scroll and loads nothing external at ${width}`, async ({ page }, info) => {
      const external: string[] = [];
      page.on("request", (r) => !r.url().startsWith(ORIGIN) && !r.url().startsWith("data:") && external.push(r.url()));
      await openScreen(page, p.file, width);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`), info.project.name).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      expect(external).toEqual([]);
    });
  }

  test(`${p.id} keyboard: first Tab lands on a visible control with a focus ring`, async ({ page }) => {
    await openScreen(page, p.file, 1280);
    await page.keyboard.press("Tab");
    const focus = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { visible: r.width > 0 && r.height > 0, ring: cs.outlineStyle !== "none" || cs.boxShadow !== "none" };
    });
    expect(focus).toEqual({ visible: true, ring: true });
  });
}

test("dashboard follows mockup E: stat strip, chart card, 'screens needing attention' table in this order", async ({ page }) => {
  await openScreen(page, "dashboard.html");
  const tops = await page.evaluate(() => [".at-stats", ".at-chart", ".at-table"].map((s) => document.querySelector(s)?.getBoundingClientRect().top ?? -1));
  expect(tops.every((t) => t >= 0)).toBe(true);
  expect(tops[0]).toBeLessThan(tops[1]);
  expect(tops[1]).toBeLessThan(tops[2]);
  await expect(page.locator(".at-table caption")).toContainText("cần chú ý");
});

for (const [name, url] of [["HTML", screenUrl("assistant.html")], ["Next", "http://localhost:4500/screens/assistant"]] as const) {
  test(`assistant (${name}): asking keeps the page, names who speaks, and the log is busy only while streaming`, async ({ page }, info) => {
    test.skip(info.project.name !== "light");
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(url);
    await page.waitForLoadState("load");
    const log = page.locator(".at-chat__log");
    const before = await page.locator(".at-message").count();
    const box = page.locator(".at-composer__input");
    // The composer behavior is attached (Next hydrated) once the textarea is a combobox.
    await expect(box).toHaveAttribute("role", "combobox");
    await box.fill("Lượt phát hôm nay");
    await box.press("Enter");
    await expect(log).toHaveAttribute("aria-busy", "true");
    await expect(page.locator(".at-message")).toHaveCount(before + 2);
    await expect(page.locator(".at-message[data-state=streaming]")).toHaveCount(0);
    await expect(log).not.toHaveAttribute("aria-busy", /.*/);
    expect(page.url()).toBe(url);
    await expect(box).toHaveValue("");
    const authors = await page.locator(".at-message").evaluateAll((els) => els.slice(-2).map((m) => m.querySelector(".at-message__author")?.textContent ?? null));
    expect(authors).toEqual(["Bạn", "Trợ lý"]);
  });
}
