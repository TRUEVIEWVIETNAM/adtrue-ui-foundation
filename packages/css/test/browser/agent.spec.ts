import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const load = async (page: Page, c: string, f = "basic.html", width = 1280) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(harnessUrl(c, f, { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
/** Computed value of a CSS custom property as a color, resolved inside `el`'s context. */
const tokenColor = (page: Page, sel: string, token: string) =>
  page.locator(sel).first().evaluate((el, t) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = `var(${t})`;
    el.append(probe);
    const v = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return v;
  }, token);
const bg = (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).backgroundColor);

test("user and assistant messages are told apart without a filled brand color", async ({ page }) => {
  await load(page, "message");
  const user = await bg(page, ".at-message--user .at-message__body");
  expect(user).toBe(await tokenColor(page, ".at-message--user", "--at-color-surface-selected"));
  const assistant = await bg(page, ".at-message--assistant .at-message__body");
  expect(["rgba(0, 0, 0, 0)", await tokenColor(page, ".at-message--assistant", "--at-color-surface")]).toContain(assistant);
  const primary = await tokenColor(page, ".at-message", "--at-color-primary");
  for (const sel of [".at-message--user .at-message__body", ".at-message--assistant .at-message__body"]) expect(await bg(page, sel)).not.toBe(primary);
});

test("streaming message shows a caret that stops under reduced motion", async ({ page }) => {
  await load(page, "message", "states.html");
  const caret = () => page.locator('.at-message[data-state="streaming"] .at-message__body').evaluate((el) => {
    const s = getComputedStyle(el, "::after");
    return { content: s.content, animation: s.animationName };
  });
  const on = await caret();
  expect(on.content).not.toBe("none");
  expect(on.animation).not.toBe("none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect((await caret()).animation).toBe("none");
});

test("tool-call status is a dot plus text, not a colored block", async ({ page }) => {
  await load(page, "tool-call", "states.html");
  const calls = page.locator(".at-tool-call");
  expect(await calls.count()).toBeGreaterThanOrEqual(3);
  for (const state of ["running", "done", "error"]) {
    const call = page.locator(`.at-tool-call[data-state="${state}"]`).first();
    await expect(call.locator(".at-tool-call__status .at-status__dot")).toHaveCount(1);
    await expect(call.locator(".at-tool-call__status .at-status__text")).not.toBeEmpty();
  }
  const surface = await tokenColor(page, ".at-tool-call", "--at-color-surface");
  for (const state of ["running", "done", "error"]) {
    expect(["rgba(0, 0, 0, 0)", surface]).toContain(await bg(page, `.at-tool-call[data-state="${state}"]`));
  }
});

test("prose styles bare elements only inside at-prose", async ({ page }) => {
  await load(page, "prose");
  const border = await tokenColor(page, ".at-prose", "--at-color-border");
  const inside = await page.locator(".at-prose th").first().evaluate((el) => getComputedStyle(el).borderBottomColor);
  expect(inside).toBe(border);
  const outside = await page.evaluate(() => {
    const t = document.createElement("table");
    t.innerHTML = "<tr><th>x</th></tr>";
    document.querySelector("main")!.append(t);
    return getComputedStyle(t.querySelector("th")!).borderBottomStyle;
  });
  expect(outside).toBe("none");
});

test("code block scrolls horizontally instead of widening the page at 360", async ({ page }) => {
  await load(page, "code-block", "longtext.html", 360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  const body = page.locator(".at-code__body").first();
  expect(await body.evaluate((el) => getComputedStyle(el).overflowX)).toBe("auto");
});

test("proposal approved state shows the result note and disables actions", async ({ page }) => {
  await load(page, "proposal", "states.html");
  const done = page.locator('.at-proposal[data-state="approved"]');
  await expect(done.locator(".at-proposal__result")).toBeVisible();
  for (const b of await done.locator(".at-proposal__actions button").all()) await expect(b).toBeDisabled();
});
