import { expect, test, type Page } from "@playwright/test";
import { contrastRatio } from "../../../tokens/src/contrast";
import { harnessUrl } from "./harness";

const open = async (page: Page, component: string, file: string, opts: { width?: number; theme?: "light" | "dark"; js?: boolean } = {}) => {
  await page.setViewportSize({ width: opts.width ?? 1280, height: 900 });
  await page.goto(harnessUrl(component, file, { js: opts.js ?? false, theme: opts.theme ?? "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
/** Background colour of the first match as #rrggbb (color-mix() computes to color(srgb …): a canvas normalises it). */
const bg = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((e) => {
    const c = document.createElement("canvas").getContext("2d")!;
    c.fillStyle = getComputedStyle(e).backgroundColor;
    c.fillRect(0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
  });
const surface = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((e) => {
    let el: Element | null = e.parentElement;
    let v = "rgba(0, 0, 0, 0)";
    while (el && (v === "rgba(0, 0, 0, 0)" || v === "transparent")) {
      v = getComputedStyle(el).backgroundColor;
      el = el.parentElement;
    }
    const c = document.createElement("canvas").getContext("2d")!;
    c.fillStyle = v;
    c.fillRect(0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
  });

test.describe("heatmap (D1)", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`5 levels from surface to primary; the darkest reaches 3:1 on the card and on level 0 (${theme})`, async ({ page }) => {
      await open(page, "chart", "heatmap.html", { theme });
      const levels = await Promise.all([0, 1, 2, 3, 4].map((l) => bg(page, `.at-chart--heatmap .at-chart__cells [data-level="${l}"]`)));
      expect(new Set(levels).size).toBe(5);
      const card = await surface(page, ".at-chart--heatmap .at-chart__cells");
      expect(contrastRatio(levels[4], card)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(levels[4], levels[0])).toBeGreaterThanOrEqual(3);
      // The legend uses the same colours.
      expect(await bg(page, '.at-chart--heatmap .at-chart__legend-item[data-level="4"] .at-chart__swatch')).toBe(levels[4]);
    });
  }

  test("a 7 x 24 grid of square cells; the grid is hidden from screen readers, a table stands in", async ({ page }) => {
    await open(page, "chart", "heatmap.html");
    await expect(page.locator(".at-chart--heatmap .at-chart__cell")).toHaveCount(168);
    const box = (await page.locator(".at-chart--heatmap .at-chart__cell").first().boundingBox())!;
    expect(Math.abs(box.width - box.height)).toBeLessThanOrEqual(1);
    const rows = await page.locator(".at-chart--heatmap .at-chart__cell").evaluateAll((cs) => new Set(cs.map((c) => Math.round(c.getBoundingClientRect().top))).size);
    expect(rows).toBe(7);
    await expect(page.locator(".at-chart--heatmap .at-chart__cells")).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".at-chart--heatmap .at-sr-only table")).toHaveCount(1);
  });

  test("at 360px the grid scrolls inside the card, the page does not", async ({ page }) => {
    await open(page, "chart", "heatmap.html", { width: 360 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test.describe("tiles (D1)", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`tiles take status colours, reach 3:1 on the card and show a focus ring (${theme})`, async ({ page }) => {
      await open(page, "chart", "tiles.html", { theme });
      const card = await surface(page, ".at-chart--tiles .at-chart__cells");
      for (const s of ["success", "warning", "danger"]) {
        const c = await bg(page, `.at-chart--tiles .at-chart__cell.at-chart-status-${s}`);
        expect(contrastRatio(c, card), `${s} ${theme}`).toBeGreaterThanOrEqual(3);
      }
      const tile = page.locator(".at-chart--tiles .at-chart__cell").first();
      await expect(tile).toHaveAttribute("aria-label", /.+/);
      await tile.focus();
      expect(await tile.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("solid");
    });
  }
});

test.describe("schedule (D2)", () => {
  const box = (page: Page, sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);

  test("blocks sit at their minutes of the day on the track", async ({ page }) => {
    await open(page, "schedule", "basic.html");
    const track = await box(page, ".at-schedule__track");
    // 08:00–12:00 on a 24 h track.
    const b = await box(page, '.at-schedule__block[style*="--at-start: 480"]');
    expect(Math.abs(b.left - (track.left + (track.width * 480) / 1440))).toBeLessThanOrEqual(1);
    expect(Math.abs(b.width - (track.width * 240) / 1440)).toBeLessThanOrEqual(1);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`block colours come from chart-N with chart-N-on text (${theme})`, async ({ page }) => {
      await open(page, "schedule", "basic.html", { theme });
      for (const n of [1, 2]) {
        const [fill, text, want, wantOn] = await page.locator(`.at-schedule__block[data-series="${n}"]`).first().evaluate((e, n) => {
          const probe = document.createElement("span");
          document.body.append(probe);
          probe.style.color = `var(--at-color-chart-${n})`;
          const a = getComputedStyle(probe).color;
          probe.style.color = `var(--at-color-chart-${n}-on)`;
          const b = getComputedStyle(probe).color;
          probe.remove();
          return [getComputedStyle(e).backgroundColor, getComputedStyle(e).color, a, b];
        }, n);
        expect(fill).toBe(want);
        expect(text).toBe(wantOn);
      }
    });
  }

  test("pending blocks are hatched through a mask, default blocks are dashed, gaps are empty", async ({ page }) => {
    await open(page, "schedule", "states.html");
    const pending = await page.locator(".at-schedule__block--pending").first().evaluate((e) => {
      const a = getComputedStyle(e, "::after");
      return { mask: a.maskImage || a.webkitMaskImage, bg: a.backgroundImage, content: a.content };
    });
    expect(pending.mask).toContain("data:image/svg+xml");
    expect(pending.bg).toBe("none");
    expect(await page.locator(".at-schedule__block--default").first().evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe("dashed");
    expect(await page.locator(".at-schedule__block--gap").first().evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  });

  test("hour ticks every 1 or 3 hours are a masked line, never a gradient", async ({ page }) => {
    await open(page, "schedule", "basic.html");
    const t = await page.locator('.at-schedule[data-ticks="3"] .at-schedule__track').first().evaluate((e) => {
      const a = getComputedStyle(e, "::before");
      return { mask: a.maskImage || a.webkitMaskImage, size: a.maskSize || a.webkitMaskSize, bg: a.backgroundImage, w: e.getBoundingClientRect().width };
    });
    expect(t.mask).toContain("data:image/svg+xml");
    expect(t.bg).toBe("none");
    // Every 3 hours: 8 ticks across the day.
    expect(t.size.startsWith("12.5%")).toBe(true);
    const all = await page.evaluate(() => [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules].map((r) => r.cssText); } catch { return []; } }).filter((r) => r.includes("at-schedule")).join("\n"));
    expect(all).not.toMatch(/gradient\(/);
  });

  test("at 360px the schedule scrolls inside its frame", async ({ page }) => {
    await open(page, "schedule", "basic.html", { width: 360 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const s = await page.locator(".at-schedule").first().evaluate((e) => ({ sw: e.scrollWidth, cw: e.clientWidth }));
    expect(s.sw).toBeGreaterThan(s.cw);
  });
});
