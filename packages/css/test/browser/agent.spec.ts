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

test("tool-call steps are plain lines with a status icon", async ({ page }) => {
  await load(page, "tool-call", "states.html");
  const calls = page.locator(".at-tool-call");
  expect(await calls.count()).toBeGreaterThanOrEqual(3);
  for (let i = 0; i < (await calls.count()); i++) {
    const s = await calls.nth(i).evaluate((el) => ({ b: getComputedStyle(el).borderTopWidth, bg: getComputedStyle(el).backgroundColor }));
    expect(s).toEqual({ b: "0px", bg: "rgba(0, 0, 0, 0)" });
  }
  expect(await page.locator(".at-tool-call__group").first().evaluate((el) => getComputedStyle(el).rowGap)).toBe("0px");
  const icon = { done: 'use[href$="#at-icon-check"]', running: "", error: 'use[href$="#at-icon-alert-circle"]' };
  const tone = { done: "--at-color-success-light-text", running: "--at-color-primary", error: "--at-color-danger-light-text" };
  for (const state of ["done", "running", "error"] as const) {
    const call = page.locator(`.at-tool-call[data-state="${state}"]`).first();
    if (icon[state]) await expect(call.locator(`.at-tool-call__icon ${icon[state]}`)).toHaveCount(1);
    else expect(await call.locator(".at-tool-call__icon").evaluate((el) => getComputedStyle(el, "::before").animationName)).toBe("at-spinner-spin");
    const color = await call.locator(".at-tool-call__icon").evaluate((el) => getComputedStyle(el).color);
    expect(color).toBe(await tokenColor(page, `.at-tool-call[data-state="${state}"]`, tone[state]));
    await expect(call.locator(".at-tool-call__status")).not.toBeEmpty();
  }
  const width = (state: string) => page.locator(`.at-tool-call[data-state="${state}"] .at-tool-call__status`).first().evaluate((el) => el.getBoundingClientRect().width);
  expect(await width("done")).toBeLessThanOrEqual(1);
  expect(await width("error")).toBeGreaterThan(10);
  const title = page.locator(".at-tool-call__title").first();
  expect(await title.evaluate((el) => getComputedStyle(el).fontWeight)).toBe("500");
  const name = page.locator(".at-tool-call__title ~ .at-tool-call__name").first();
  expect(await name.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/mono|Menlo|Consolas|monospace/i);
  expect(await name.evaluate((el) => getComputedStyle(el).color)).toBe(await tokenColor(page, ".at-tool-call", "--at-color-text-muted"));
});

test("tool-call chevron turns when open; detail lines up after the icon", async ({ page }) => {
  await load(page, "tool-call", "states.html");
  const call = page.locator(".at-tool-call").first();
  await call.locator(".at-tool-call__summary").click();
  expect(await call.locator(".at-tool-call__chevron").evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
  const left = (sel: string) => call.locator(sel).evaluate((el) => el.getBoundingClientRect().left);
  const io = call.locator(".at-tool-call__io");
  expect(Math.abs((await io.evaluate((el) => el.getBoundingClientRect().left)) - (await left(".at-tool-call__title")))).toBeLessThanOrEqual(1);
  expect(await call.locator(".at-tool-call__detail").evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("0px");
});

test("old tool-call markup still renders without a box", async ({ page }) => {
  await load(page, "tool-call", "states.html");
  await page.evaluate(() => {
    document.querySelector("main")!.insertAdjacentHTML(
      "beforeend",
      '<details class="at-tool-call" id="old" data-state="done"><summary class="at-tool-call__summary"><svg class="at-icon" width="16" height="16" aria-hidden="true"><use href="/adtrue-ui/icons/sprite.svg#at-icon-tool"/></svg><span class="at-sr-only">Công cụ: </span><span class="at-tool-call__name">list_screens</span><span class="at-tool-call__status at-status at-status--success"><span class="at-status__dot" aria-hidden="true"></span><span class="at-status__text">Xong</span></span><span class="at-tool-call__time">0,4 giây</span></summary><div class="at-tool-call__detail"><pre class="at-tool-call__io">{}</pre></div></details>',
    );
  });
  expect(await page.locator("#old").evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("0px");
  await expect(page.locator("#old .at-status__dot")).toBeVisible();
  await expect(page.locator("#old .at-status__text")).toBeVisible();
});

test("tool-call summary shows a focus ring", async ({ page }) => {
  await load(page, "tool-call", "states.html");
  const summary = page.locator(".at-tool-call__summary").first();
  await summary.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  expect(await summary.evaluate((el) => (el.matches(":focus-visible") ? getComputedStyle(el).outlineStyle : "no-focus"))).toBe("solid");
});

test("long tool name wraps at 360", async ({ page }) => {
  await load(page, "tool-call", "longtext.html", 360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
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

test("prose lists keep bullets under a preflight reset", async ({ page }) => {
  await load(page, "prose");
  await page.addStyleTag({ content: "ol,ul,menu{list-style:none;margin:0;padding:0}" });
  const r = await page.evaluate(() => {
    const prose = document.querySelector(".at-prose")!;
    if (!prose.querySelector("ol")) prose.insertAdjacentHTML("beforeend", "<ol><li>a</li></ol>");
    const ul = getComputedStyle(prose.querySelector("ul")!);
    const ol = getComputedStyle(prose.querySelector("ol")!);
    return { ul: ul.listStyleType, ol: ol.listStyleType, pad: ul.paddingLeft };
  });
  expect(r).toEqual({ ul: "disc", ol: "decimal", pad: "24px" });
});

const box = (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().toJSON() as DOMRect);

test("assistant footer: meta left, actions right, one row", async ({ page }) => {
  await load(page, "chat");
  const m = ".at-chat .at-message--assistant";
  const [msg, body, meta, actions] = await Promise.all([box(page, m), box(page, `${m} .at-message__body`), box(page, `${m} .at-message__meta`), box(page, `${m} .at-message__actions`)]);
  expect(Math.abs(meta.top + meta.height / 2 - (actions.top + actions.height / 2))).toBeLessThanOrEqual(2);
  expect(Math.abs(actions.right - msg.right)).toBeLessThanOrEqual(1);
  expect(Math.abs(Math.min(meta.top, actions.top) - body.bottom - 8)).toBeLessThanOrEqual(1);
});

test("assistant footer without actions or meta leaves no empty row or column", async ({ page }) => {
  await load(page, "message");
  const m = ".at-message--assistant";
  const before = await box(page, m);
  const actions = await box(page, `${m} .at-message__actions`);
  await page.locator(`${m} .at-message__actions`).evaluate((el) => el.remove());
  const noActions = await box(page, m);
  expect(noActions.height).toBeLessThanOrEqual(before.height);
  expect((await box(page, `${m} .at-message__body`)).right).toBeCloseTo(noActions.right, 0);
  const meta = await box(page, `${m} .at-message__meta`);
  await page.locator(`${m} .at-message__meta`).evaluate((el) => el.remove());
  const bare = await box(page, m);
  expect(noActions.height - bare.height).toBeGreaterThanOrEqual(meta.height);
  expect(actions.width).toBeGreaterThan(0);
});

test("assistant avatar icon uses the brand color", async ({ page }) => {
  await load(page, "message");
  const color = await page.locator(".at-message--assistant .at-message__avatar").evaluate((el) => getComputedStyle(el).color);
  expect(color).toBe(await tokenColor(page, ".at-message--assistant", "--at-color-primary"));
});

test("tool group sits 8px above the answer", async ({ page }) => {
  await load(page, "chat");
  const gap = await page.locator(".at-message--assistant .at-tool-call__group").first().evaluate((el) => el.nextElementSibling!.getBoundingClientRect().top - el.getBoundingClientRect().bottom);
  expect(Math.round(gap)).toBe(8);
});

test("file card icon is a 32px light theme-icon tile", async ({ page }) => {
  await load(page, "file-card");
  const icon = page.locator(".at-file-card__icon").first();
  const r = await icon.evaluate((el) => ({ w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height, bg: getComputedStyle(el).backgroundColor }));
  expect({ w: r.w, h: r.h }).toEqual({ w: 32, h: 32 });
  expect(r.bg).toBe(await tokenColor(page, ".at-file-card", "--at-color-primary-light"));
});

test("compact file card action is an icon button with a name", async ({ page }) => {
  await load(page, "chat");
  const action = page.locator(".at-chat .at-file-card__action").first();
  await expect(action).toHaveClass(/\bat-icon-btn\b/);
  await expect(action).toHaveAccessibleName("Tải về");
});

test("blocks in an assistant answer are 12px apart (text to file card)", async ({ page }) => {
  await load(page, "chat");
  const gap = await page.locator(".at-message--assistant .at-message__body > .at-file-card").first().evaluate((el) => el.getBoundingClientRect().top - el.previousElementSibling!.getBoundingClientRect().bottom);
  expect(Math.round(gap)).toBe(12);
});
