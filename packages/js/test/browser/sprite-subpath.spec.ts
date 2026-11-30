import { readFileSync, existsSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const repo = fileURLToPath(new URL("../../../../", import.meta.url));
const dist = join(repo, "packages", "css", "dist");
const example = (c: string) => readFileSync(join(repo, "packages", "css", "src", "components", c, "examples", "basic.html"), "utf8");
const types: Record<string, string> = { ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

/** The dist served under /sub/adtrue-ui/ (like GitHub Pages under a repo path); the page has no icon of its own. */
const page = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<link rel="stylesheet" href="/sub/adtrue-ui/adtrue-reset.css"><link rel="stylesheet" href="/sub/adtrue-ui/adtrue.css">
<script src="/sub/adtrue-ui/adtrue.js" defer></script></head><body>
${example("multi-select").replace("<option>Hà Nội</option>", "<option selected>Hà Nội</option>")}
${example("date-picker")}
</body></html>`;

test("icons resolve under a sub path without configuration", async ({ page: p }) => {
  const requested: string[] = [];
  const notFound: string[] = [];
  await p.route("http://at.test/**", (route) => {
    const url = route.request().url().split(/[?#]/)[0];
    requested.push(url);
    const path = new URL(url).pathname;
    if (path === "/sub/page.html") return route.fulfill({ contentType: "text/html", body: page });
    const file = path.startsWith("/sub/adtrue-ui/") ? join(dist, path.slice("/sub/adtrue-ui/".length)) : "";
    if (file && existsSync(file)) return route.fulfill({ contentType: types[extname(file)] ?? "application/octet-stream", body: readFileSync(file) });
    notFound.push(url);
    return route.fulfill({ status: 404, body: "" });
  });
  await p.goto("http://at.test/sub/page.html");
  // Same origin as the page, so the path is origin-relative (matches icons rendered by @adtrue/react).
  const tagIcon = p.locator(".at-tag__remove use");
  await expect(tagIcon).toHaveAttribute("href", "/sub/adtrue-ui/icons/sprite.svg#at-icon-close");
  await expect(p.locator(".at-datepicker__toggle use")).toHaveAttribute("href", "/sub/adtrue-ui/icons/sprite.svg#at-icon-calendar_month");
  await expect.poll(() => requested).toContain("http://at.test/sub/adtrue-ui/icons/sprite.svg");
  expect(notFound).toEqual([]);
});
