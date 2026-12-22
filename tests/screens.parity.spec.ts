import { expect, test, type Page } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { screenPages } from "../apps/demo-html/screens";
import { normalizeHtml } from "../packages/react/test/normalize";
import { screenUrl } from "./screens-helpers";

const NEXT = "http://localhost:4500/screens";
const page2route = (file: string) => `${NEXT}/${file.replace(/\.html$/, "")}`;

/**
 * Body content of a screen, without scripts and framework nodes, in a form both versions share:
 * static files link "list.html" where Next links "list"; static pages load assets from "../adtrue-ui".
 */
async function body(page: Page): Promise<string> {
  const html = await page.evaluate(() =>
    [...document.body.children]
      .filter((el) => !["SCRIPT", "NEXT-ROUTE-ANNOUNCER", "TEMPLATE", "LINK", "STYLE"].includes(el.tagName))
      // Next.js streaming slot: an empty <div hidden> holding only comments.
      .filter((el) => !(el.tagName === "DIV" && el.hasAttribute("hidden") && el.children.length === 0))
      .map((el) => el.outerHTML)
      .join(""),
  );
  return normalizeHtml(
    html
      .replace(/(href|action)="([^"#?]*?)\.html/g, '$1="$2')
      .replace(/("href"\s*:\s*"[^"#?]*?)\.html/g, "$1")
      .replace(/\.\.\/adtrue-ui\//g, "/adtrue-ui/"),
  );
}

async function capture(page: Page, url: string, width: number, act?: (p: Page) => Promise<void>) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(url);
  await page.waitForLoadState("load");
  // On a slow machine Next hydrates after "load": wait until @adtrue/js has attached (the shell then carries its state).
  await page.waitForFunction(() => [...document.querySelectorAll("[data-at-shell]")].every((s) => s.hasAttribute("data-state")));
  await page.mouse.move(width - 1, 899);
  if (act) await act(page);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined)));
  });
  return { html: await body(page), png: PNG.sync.read(await page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" })) };
}

async function compare(page: Page, file: string, width: number, act?: (p: Page) => Promise<void>) {
  const a = await capture(page, screenUrl(file), width, act);
  const b = await capture(page, page2route(file), width, act);
  expect(b.html, "DOM").toBe(a.html);
  expect(`${b.png.width}x${b.png.height}`).toBe(`${a.png.width}x${a.png.height}`);
  const diff = pixelmatch(a.png.data, b.png.data, null, a.png.width, a.png.height, { threshold: 0.1 });
  expect(diff / (a.png.width * a.png.height), `${diff} px differ`).toBeLessThanOrEqual(0.005);
}

for (const p of screenPages) {
  for (const width of [360, 1280]) {
    test(`parity ${p.id} ${width}`, async ({ page }) => {
      await compare(page, p.file, width);
    });
  }
}

const ACTIONS: Record<string, (p: Page) => Promise<void>> = {
  list: (p) => p.locator("[data-at-select-row]").first().check({ force: true }),
  detail: (p) => p.locator(".at-tabs__tab").nth(1).click(),
  report: (p) => p.locator("main .at-menu__trigger").click(),
  "assistant-panel": (p) => p.locator("[data-at-panel-toggle]").click(),
  // A new question and its (demo) answer render the same markup in both versions.
  assistant: async (p) => {
    await p.locator(".at-composer__input[role=combobox]").waitFor();
    await p.locator(".at-composer__input").fill("Lượt phát hôm nay");
    await p.locator(".at-composer__input").press("Enter");
    await p.locator(".at-message").nth(3).waitFor();
    await p.waitForFunction(() => !document.querySelector(".at-message[data-state=streaming]"));
  },
};
for (const [id, act] of Object.entries(ACTIONS)) {
  test(`interactive parity ${id}`, async ({ page }, info) => {
    test.skip(info.project.name !== "light");
    await compare(page, `${id}.html`, 1280, act);
  });
}
