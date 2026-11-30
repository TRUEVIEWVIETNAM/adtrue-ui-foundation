import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(join(import.meta.dirname, "..", "..", "dist", "tokens.css"), "utf8");
const json = JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "dist", "tokens.json"), "utf8"));
const LIGHT = json["color-bg"].light;
const DARK = json["color-bg"].dark;

async function bg(page: import("@playwright/test").Page, scheme: "light" | "dark", theme?: "light" | "dark") {
  await page.emulateMedia({ colorScheme: scheme });
  const attr = theme ? ` data-theme="${theme}"` : "";
  await page.setContent(`<!doctype html><html${attr}><head><style>${css}</style></head><body></body></html>`);
  return (await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--at-color-bg"))).trim();
}

test("OS dark, no data-theme -> dark", async ({ page }) => {
  expect(await bg(page, "dark")).toBe(DARK);
});

test("OS dark, data-theme=light -> light", async ({ page }) => {
  expect(await bg(page, "dark", "light")).toBe(LIGHT);
});

test("OS light, data-theme=dark -> dark", async ({ page }) => {
  expect(await bg(page, "light", "dark")).toBe(DARK);
});

test("a subtree can force dark or light", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body><div id="d" data-theme="dark"><div id="l" data-theme="light"></div></div></body></html>`);
  const v = (id: string) => page.evaluate((i) => getComputedStyle(document.getElementById(i)!).getPropertyValue("--at-color-bg").trim(), id);
  expect(await v("d")).toBe(DARK);
  expect(await v("l")).toBe(LIGHT);
});
