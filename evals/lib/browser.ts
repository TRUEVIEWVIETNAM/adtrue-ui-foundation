import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Page } from "@playwright/test";

const repo = join(import.meta.dirname, "..", "..");
export const CSS = join(repo, "packages", "css", "dist", "adtrue.css");

/**
 * A full document with adtrue.css inlined in <head> (present at first paint, so no transitions run while axe measures).
 * Rendered fragments get the host layout's <html lang> and <title>.
 */
export function asDocument(html: string, title = "Eval"): string {
  const style = `<style>${readFileSync(CSS, "utf8")}</style>`;
  if (!/<html[\s>]/i.test(html)) return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${title}</title>${style}</head><body>${html}</body></html>`;
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${style}</head>`) : html.replace(/<html[^>]*>/i, (m) => `${m}<head>${style}</head>`);
}

export async function withPage<T>(fn: (page: Page) => Promise<T>): Promise<T> {
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext()).newPage();
    // No JavaScript, no network: the eval pages must work as plain server-rendered HTML.
    await page.route("**/*", (r) => (r.request().url().startsWith("data:") ? r.continue() : r.abort()));
    return await fn(page);
  } finally {
    await browser.close();
  }
}

/** Loads a rendered page with adtrue.css at the given width (JavaScript off by not loading adtrue.js). */
export async function loadPage(page: Page, html: string, width: number, title?: string): Promise<void> {
  await page.setViewportSize({ width, height: 800 });
  await page.setContent(asDocument(html, title), { waitUntil: "domcontentloaded" });
}

export async function screenshot(html: string, width: number, file: string): Promise<void> {
  await withPage(async (page) => {
    await loadPage(page, html, width);
    await page.screenshot({ path: file, fullPage: true });
  });
}
