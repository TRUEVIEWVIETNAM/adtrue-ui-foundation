import { writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { components } from "../../../css/src/components";
import { harnessUrl, reactHarnessUrl } from "../../../css/test/browser/harness";
import { normalizeHtml } from "../normalize";

test.describe.configure({ mode: "parallel" });
const examplesDir = join(import.meta.dirname, "..", "..", "examples");
const withReact = components.filter((c) => existsSync(join(examplesDir, c.name)));

/** Interactions run identically in both harnesses before comparing the open state. */
const OPEN: Record<string, (page: Page) => Promise<void>> = {
  "dropdown-menu": (p) => p.locator(".at-menu__trigger").first().click(),
  popover: (p) => p.locator(".at-popover__trigger").first().click(),
  dialog: (p) => p.locator("[data-at-dialog-open]").first().click(),
  drawer: (p) => p.locator("[data-at-dialog-open]").first().click(),
  confirm: (p) => p.locator("[data-at-dialog-open]").first().click(),
  "date-picker": (p) => p.locator(".at-datepicker__toggle").first().click(),
  "date-range-picker": (p) => p.locator(".at-daterange__toggle").first().click(),
  combobox: (p) => p.locator(".at-combobox__input").first().fill("a"),
  "time-picker": (p) => p.locator(".at-timepicker__input").first().click(),
  "multi-select": (p) => p.locator(".at-multiselect__input").first().click(),
  "tree-select": (p) => p.locator(".at-tree-select__trigger").first().click(),
  cascader: (p) => p.locator(".at-cascader__control").first().click(),
  tabs: (p) => p.locator(".at-tabs__tab").nth(1).click(),
};

async function capture(page: Page, url: string, open?: (p: Page) => Promise<void>) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  // The pointer would otherwise sit at (0,0), over the first element, and hover it on some platforms.
  await page.mouse.move(1279, 899);
  if (open) await open(page);
  // Settle before comparing pixels: fonts loaded and two frames painted, so theme transitions have started.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))));
  const html = await page.locator("main").innerHTML();
  const png = PNG.sync.read(await page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" }));
  return { html, png };
}

for (const c of withReact) {
  for (const ex of c.examples.filter((e) => e.file !== "longtext.html")) {
    for (const state of OPEN[c.name] && ex.file === "basic.html" ? ["closed", "open"] : ["closed"]) {
      for (const theme of ["light", "dark"] as const) {
        test(`parity ${c.name}/${ex.file} ${state} ${theme}`, async ({ page }, info) => {
          test.skip(info.project.name !== "light");
          const open = state === "open" ? OPEN[c.name] : undefined;
          const html = await capture(page, harnessUrl(c.name, ex.file, { js: true, theme }), open);
          const react = await capture(page, reactHarnessUrl(c.name, ex.file, { theme }), open);
          expect(normalizeHtml(react.html), "DOM").toBe(normalizeHtml(html.html));
          expect(`${react.png.width}x${react.png.height}`).toBe(`${html.png.width}x${html.png.height}`);
          const diff = pixelmatch(html.png.data, react.png.data, null, html.png.width, html.png.height, { threshold: 0.1 });
          if (diff / (html.png.width * html.png.height) > 0.005) {
            // Keep both captures on failure: pixel diffs that only happen on CI are otherwise invisible.
            for (const [name, png] of [["html.png", html.png], ["react.png", react.png]] as const) {
              writeFileSync(info.outputPath(name), PNG.sync.write(png));
              await info.attach(name, { path: info.outputPath(name), contentType: "image/png" });
            }
          }
          expect(diff / (html.png.width * html.png.height), `${diff} px differ`).toBeLessThanOrEqual(0.005);
        });
      }
    }
  }
}
