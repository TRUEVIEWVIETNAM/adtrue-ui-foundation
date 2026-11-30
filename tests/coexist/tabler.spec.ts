import { expect, test, type Page } from "@playwright/test";
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { components } from "../../packages/css/src/components";
import { harnessUrl } from "../../packages/css/test/browser/harness";

const require = createRequire(import.meta.url);
const repo = join(import.meta.dirname, "..", "..");
// Serve Tabler next to the harness (test only; never part of the dist).
mkdirSync(join(repo, "packages", "css", ".serve", "host"), { recursive: true });
copyFileSync(join(dirname(require.resolve("@tabler/core/package.json")), "dist", "css", "tabler.min.css"), join(repo, "packages", "css", ".serve", "host", "tabler.min.css"));

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));
test.describe.configure({ mode: "parallel" });

const shot = async (page: Page, c: string, f: string, host?: "tabler") => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(harnessUrl(c, f, { js: true, theme: "light", host }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))));
  return PNG.sync.read(await page.screenshot({ fullPage: true, animations: "disabled" }));
};

for (const c of components) {
  for (const ex of c.examples.filter((e) => e.file !== "longtext.html")) {
    test(`${c.name}/${ex.file} looks the same with and without Tabler`, async ({ page }) => {
      const a = await shot(page, c.name, ex.file);
      const b = await shot(page, c.name, ex.file, "tabler");
      expect(`${b.width}x${b.height}`, "page size").toBe(`${a.width}x${a.height}`);
      const diff = pixelmatch(a.data, b.data, null, a.width, a.height, { threshold: 0.1 });
      expect(diff / (a.width * a.height), `${diff} px differ`).toBeLessThanOrEqual(0.01);
    });
  }
}

test("mixed legacy and new classes resolve to AdTRUE", async ({ page }) => {
  await page.goto(harnessUrl("button", "basic.html", { js: false, theme: "light", host: "tabler" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const r = await page.evaluate(() => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-primary at-btn at-btn--primary";
    b.textContent = "Lưu";
    document.querySelector("main")!.append(b);
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--at-color-primary)";
    document.body.append(probe);
    return { bg: getComputedStyle(b).backgroundColor, want: getComputedStyle(probe).backgroundColor, h: b.getBoundingClientRect().height };
  });
  expect(r.bg).toBe(r.want);
  expect(r.h).toBe(32);
});

test("Tabler page outside .at-* is untouched", async ({ page }) => {
  const markup = '<div class="card" id="card"><div class="card-body"><h3 class="card-title">Tabler</h3><a class="btn btn-primary" id="btn" href="#">Nút</a><table class="table" id="tbl"><tr><td>1</td></tr></table></div></div>';
  const props = ["color", "background-color", "font-family", "font-size", "padding-top", "padding-left", "border-top-left-radius", "margin-bottom", "line-height", "height"];
  const read = async (withAdtrue: boolean) => {
    await page.goto("http://localhost:4400/host/");
    await page.setContent(
      `<!doctype html><html><head><link rel="stylesheet" href="http://localhost:4400/host/tabler.min.css">${withAdtrue ? '<link rel="stylesheet" href="http://localhost:4400/adtrue-ui/adtrue.css">' : ""}</head><body>${markup}</body></html>`,
      { waitUntil: "load" },
    );
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
    return page.evaluate((ps) => ["card", "btn", "tbl"].map((id) => ps.map((p) => getComputedStyle(document.getElementById(id)!).getPropertyValue(p))), props);
  };
  expect(await read(true)).toEqual(await read(false));
});
