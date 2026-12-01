/**
 * Screenshots for a visual review (before / after): sample component examples and the list screen,
 * light and dark, served from one checkout's own build (adtrue.css, sprite, demo screen).
 * Usage: tsx tools/review-shots.ts <checkout root> <out dir>
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "@playwright/test";

export const REVIEW_COMPONENTS = ["button", "icon-button", "button-group", "input", "select", "textarea", "search", "card", "badge", "table", "form-field"];
const THEMES = ["light", "dark"] as const;
const TYPES: Record<string, string> = { ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".html": "text/html" };

export async function reviewShots(rootIn: string, outIn: string): Promise<string[]> {
  const root = resolve(rootIn);
  const out = resolve(outIn);
  mkdirSync(out, { recursive: true });
  const dist = join(root, "packages", "css", "dist");
  const page = (body: string, theme: string) =>
    `<!doctype html><html lang="vi" data-theme="${theme}"><head><meta charset="utf-8"><link rel="stylesheet" href="/adtrue-ui/adtrue-reset.css"><link rel="stylesheet" href="/adtrue-ui/adtrue.css"></head><body class="at-root"><div id="shot" style="display:inline-block;box-sizing:border-box;width:880px;padding:24px">${body}</div></body></html>`;
  const browser = await chromium.launch();
  const written: string[] = [];
  try {
    const ctx = await browser.newContext();
    const tab = await ctx.newPage();
    let html = "";
    // Everything is served from the checkout: /adtrue-ui/* from the CSS dist, /screens/* from the demo screens.
    await tab.route("http://review.test/**", (r) => {
      const path = decodeURIComponent(new URL(r.request().url()).pathname);
      if (path === "/") return r.fulfill({ contentType: "text/html", body: html });
      const file = path.startsWith("/adtrue-ui/") ? join(dist, path.slice("/adtrue-ui/".length)) : join(root, "apps", "demo-html", path);
      return existsSync(file) ? r.fulfill({ contentType: TYPES[extname(file)] ?? "application/octet-stream", body: readFileSync(file) }) : r.fulfill({ status: 404, body: "" });
    });
    const shot = async (name: string, width: number, crop = false) => {
      await tab.setViewportSize({ width, height: 800 });
      await tab.waitForLoadState("networkidle");
      const file = join(out, `${name}-${width}.png`);
      // Component examples: just the example block; screens: the whole page.
      if (crop) await tab.locator("#shot").screenshot({ path: file });
      else await tab.screenshot({ path: file, fullPage: true });
      written.push(file);
    };
    for (const theme of THEMES) {
      for (const c of REVIEW_COMPONENTS) {
        for (const f of ["basic", "states"]) {
          const src = join(root, "packages", "css", "src", "components", c, "examples", `${f}.html`);
          if (!existsSync(src)) continue;
          html = page(readFileSync(src, "utf8"), theme);
          await tab.goto("http://review.test/");
          await shot(`${c}-${f}-${theme}`, 1280, true);
        }
      }
      // The list screen with its own markup and scripts.
      await tab.goto("http://review.test/screens/list.html");
      await tab.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      for (const w of [1280, 360]) await shot(`screen-list-${theme}`, w);
    }
  } finally {
    await browser.close();
  }
  return written;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const [root, out] = process.argv.slice(2);
  if (!root || !out) {
    process.stderr.write("usage: tsx tools/review-shots.ts <checkout root> <out dir>\n");
    process.exit(2);
  }
  const files = await reviewShots(root, out);
  process.stdout.write(`${files.length} screenshots in ${resolve(out)}\n`);
}
