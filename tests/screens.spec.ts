import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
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
  await expect(page.locator('.at-card--flush:has(.at-table)')).toHaveCount(1);
});

test("demo topbar search opens command palette with JS and has list fallback without JS", async ({ page }) => {
  await openScreen(page, "dashboard.html", 1280);
  await expect(page.locator(".at-topbar__search")).toHaveAttribute("href", "list.html");
  await page.locator(".at-topbar__search").click();
  await expect(page.locator("dialog#at-cmd")).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog#at-cmd")).not.toHaveAttribute("open", "");
});

test("demo chart axis labels fit inside the SVG without clipping at 360px", async ({ page }, info) => {
  test.skip(info.project.name !== "light");
  await openScreen(page, "dashboard.html", 360);
  const res = await page.evaluate(() => {
    const svg = document.querySelector(".at-chart__canvas svg")!.getBoundingClientRect();
    const grid = document.querySelector(".at-chart__grid")!.getBoundingClientRect();
    const labels = [...document.querySelectorAll(".at-chart__axis")].map((el) => {
      const r = el.getBoundingClientRect();
      return { text: el.textContent ?? "", left: r.left - svg.left, right: r.right - svg.left, gridLeft: grid.left - svg.left, width: svg.width };
    });
    return labels;
  });
  for (const l of res) {
    expect(l.left, `${l.text} clipped on left`).toBeGreaterThanOrEqual(-0.5);
    expect(l.right, `${l.text} clipped on right`).toBeLessThanOrEqual(l.width + 0.5);
  }
});

/** Geometry of the fit shell after scrolling both the page and main to the bottom. */
async function fitGeometry(page: Page, url: string, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.goto(url);
  await page.waitForLoadState("load");
  return page.evaluate(() => {
    scrollTo(0, 1e5);
    const main = document.querySelector<HTMLElement>(".at-shell__main")!;
    main.scrollTop = 1e5;
    const rect = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const log = document.querySelector<HTMLElement>(".at-chat__log")!;
    return {
      pageScrolls: document.documentElement.scrollHeight > innerHeight,
      mainScrolls: main.scrollHeight > main.clientHeight,
      horizontalScroll: document.documentElement.scrollWidth > innerWidth,
      composerInsideChat: rect(".at-composer").bottom <= rect(".at-chat").bottom,
      sidebarTop: rect(".at-shell__sidebar").top,
      sidebarBottom: rect(".at-shell__sidebar").bottom,
      topbarTop: rect(".at-shell__topbar").top,
      composerInView: rect(".at-composer").bottom <= innerHeight,
      logScrolls: log.scrollHeight > log.clientHeight,
      vh: innerHeight,
    };
  });
}

for (const [name, url] of [["HTML", screenUrl("assistant.html")], ["Next", "http://localhost:4500/screens/assistant"]] as const) {
  test(`assistant (${name}) fits the viewport at 1280×700`, async ({ page }, info) => {
    test.skip(info.project.name !== "light");
    const g = await fitGeometry(page, url, 1280, 700);
    expect(g).toMatchObject({ pageScrolls: false, mainScrolls: false, sidebarTop: 0, sidebarBottom: g.vh, composerInView: true, logScrolls: true });
  });

  test(`assistant (${name}) sidebar follows the fit shell when the shell is shorter than 100vh (dvh with browser toolbars)`, async ({ page }, info) => {
    test.skip(info.project.name !== "light");
    await fitGeometry(page, url, 1280, 700);
    const r = await page.evaluate(() => {
      document.querySelector<HTMLElement>(".at-shell")!.style.height = "600px";
      const footer = document.querySelector(".at-sidebar__footer")!.getBoundingClientRect();
      return { sidebarBottom: document.querySelector(".at-shell__sidebar")!.getBoundingClientRect().bottom, footerBottom: footer.bottom };
    });
    expect(r.sidebarBottom).toBe(600);
    expect(r.footerBottom).toBeLessThanOrEqual(600);
  });

  test(`assistant (${name}) at 1280×360: the composer stays inside the chat border`, async ({ page }, info) => {
    test.skip(info.project.name !== "light");
    const g = await fitGeometry(page, url, 1280, 360);
    expect(g).toMatchObject({ pageScrolls: false, sidebarTop: 0, composerInView: true, composerInsideChat: true });
  });

  test(`assistant (${name}) at 1280×480: composer reachable by scrolling main, sidebar stays at top`, async ({ page }, info) => {
    test.skip(info.project.name !== "light");
    const g = await fitGeometry(page, url, 1280, 480);
    expect(g).toMatchObject({ pageScrolls: false, sidebarTop: 0, composerInView: true });
  });

  test(`assistant (${name}) at 360×740: composer in viewport, topbar at top`, async ({ page }, info) => {
    test.skip(info.project.name !== "light");
    const g = await fitGeometry(page, url, 360, 740);
    expect(g).toMatchObject({ pageScrolls: false, mainScrolls: false, horizontalScroll: false, topbarTop: 0, composerInView: true, composerInsideChat: true });
  });
}

test("dashboard still scrolls the page", async ({ page }, info) => {
  test.skip(info.project.name !== "light");
  await openScreen(page, "dashboard.html", 1280);
  await page.setViewportSize({ width: 1280, height: 700 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight)).toBe(true);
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
