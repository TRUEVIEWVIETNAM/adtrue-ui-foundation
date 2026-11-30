import { expect, test } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

test("stat strip matches mockup E at 1280", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(harnessUrl("stat-strip", "basic.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const items = page.locator(".at-stats__item");
  const tops = await items.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  expect(tops).toHaveLength(4);
  const s = await page.evaluate(() => {
    const strip = document.querySelector(".at-stats")!;
    const second = document.querySelectorAll(".at-stats__item")[1];
    const v = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    return {
      bg: getComputedStyle(strip).backgroundColor,
      surface: v("--at-color-surface"),
      leftBorder: getComputedStyle(second).borderLeftWidth,
      leftStyle: getComputedStyle(second).borderLeftStyle,
    };
  });
  expect(s.bg).toBe("rgb(255, 255, 255)");
  expect(s.surface).toBe("#ffffff");
  expect(s.leftBorder).toBe("1px");
  expect(s.leftStyle).toBe("solid");
});

test("list: a hovered selected item keeps the selected background", async ({ page }) => {
  await page.goto(harnessUrl("list", "states.html", { js: true, theme: "dark" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const selected = page.locator('.at-list__item[aria-selected="true"]');
  const bg = () => selected.evaluate((el) => getComputedStyle(el).backgroundColor);
  const before = await bg();
  await selected.hover();
  expect(await bg()).toBe(before);
});
