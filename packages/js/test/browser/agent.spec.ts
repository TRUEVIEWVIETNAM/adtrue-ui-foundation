import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "../../../css/test/browser/harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const load = async (page: Page, c: string, f = "basic.html") => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(harnessUrl(c, f, { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
/** Record at:* events fired on `sel` into window.__events. */
const listen = (page: Page, sel: string, types: string[]) =>
  page.evaluate(
    ([s, t]) => {
      (window as any).__events = [];
      const el = document.querySelector(s as string)!;
      for (const type of t as string[]) el.addEventListener(type, (e) => (window as any).__events.push([type, (e as CustomEvent).detail ?? null]));
    },
    [sel, types] as const,
  );
const events = (page: Page) => page.evaluate(() => (window as any).__events as [string, unknown][]);

test("chat sticks to the bottom only when the reader is at the bottom", async ({ page }) => {
  await load(page, "chat");
  const log = page.locator(".at-chat__log");
  await page.locator(".at-chat").evaluate((el) => (el.style.height = "400px"));
  const add = (n: number) =>
    log.evaluate((el, count) => {
      for (let i = 0; i < count; i++) {
        const m = document.createElement("div");
        m.className = "at-message at-message--assistant";
        m.innerHTML = `<div class="at-message__body"><p>Tin ${i}</p></div>`;
        el.append(m);
      }
    }, n);
  const gap = () => log.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight);
  await add(20);
  await expect.poll(gap).toBeLessThanOrEqual(1);
  await log.evaluate((el) => (el.scrollTop = el.scrollTop - 300));
  await log.dispatchEvent("scroll");
  const before = await log.evaluate((el) => el.scrollTop);
  await add(1);
  await expect(page.locator(".at-chat__jump")).toBeVisible();
  expect(await log.evaluate((el) => el.scrollTop)).toBe(before);
  await page.locator(".at-chat__jump").click();
  await expect.poll(gap).toBeLessThanOrEqual(1);
  await expect(page.locator(".at-chat__jump")).toBeHidden();
});

test("composer: Enter submits, Shift+Enter adds a line, IME composition never submits", async ({ page }) => {
  await load(page, "composer");
  await listen(page, ".at-composer", ["at:submit"]);
  // The page handles the text: cancelling at:submit stops the native post and clears the box.
  await page.locator(".at-composer").evaluate((el) => el.addEventListener("at:submit", (e) => e.preventDefault()));
  const box = page.locator(".at-composer__input");
  await box.fill("Màn hình nào offline?");
  await box.press("Enter");
  expect(await events(page)).toEqual([["at:submit", { value: "Màn hình nào offline?" }]]);
  await expect(box).toHaveValue("");
  await box.fill("dòng 1");
  await box.press("Shift+Enter");
  await box.pressSequentially("dòng 2");
  await expect(box).toHaveValue("dòng 1\ndòng 2");
  await box.evaluate((el) => el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true })));
  expect((await events(page)).length).toBe(1);
});

test("composer grows to 8 lines then scrolls", async ({ page }) => {
  await load(page, "composer");
  const box = page.locator(".at-composer__input");
  const h1 = (await box.boundingBox())!.height;
  await box.fill("a\nb\nc");
  const h3 = (await box.boundingBox())!.height;
  expect(h3).toBeGreaterThan(h1);
  await box.fill(Array.from({ length: 20 }, (_, i) => `dòng ${i}`).join("\n"));
  const h20 = (await box.boundingBox())!.height;
  const line = await box.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
  expect(h20).toBeLessThanOrEqual(line * 8 + 24);
  expect(await box.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
});

test("composer running state turns Send into Stop and emits at:stop", async ({ page }) => {
  await load(page, "composer");
  await listen(page, ".at-composer", ["at:submit", "at:stop"]);
  await page.locator(".at-composer").evaluate((el) => el.setAttribute("data-state", "running"));
  await expect(page.locator(".at-composer__send")).toBeHidden();
  await expect(page.locator(".at-composer__stop")).toBeVisible();
  await page.locator(".at-composer__input").fill("hỏi tiếp");
  await page.locator(".at-composer__input").press("Enter");
  await page.locator(".at-composer__stop").click();
  expect(await events(page)).toEqual([["at:stop", null]]);
});

test("composer slash menu lists commands and inserts the picked one", async ({ page }) => {
  await load(page, "composer");
  const box = page.locator(".at-composer__input");
  await box.fill("/");
  const options = page.locator(".at-composer__listbox [role=option]");
  await expect(options.first()).toBeVisible();
  expect(await options.count()).toBeGreaterThanOrEqual(2);
  await box.fill("/bao");
  await expect(options).toHaveCount(1);
  await box.press("ArrowDown");
  await box.press("Enter");
  await expect(box).toHaveValue("/baocao ");
  await expect(page.locator(".at-composer__listbox")).toBeHidden();
});

test("feedback toggles and clears with aria-pressed", async ({ page }) => {
  await load(page, "feedback");
  await listen(page, ".at-feedback", ["at:change"]);
  const up = page.locator(".at-feedback__up").first();
  const down = page.locator(".at-feedback__down").first();
  await up.click();
  await expect(up).toHaveAttribute("aria-pressed", "true");
  await down.click();
  await expect(up).toHaveAttribute("aria-pressed", "false");
  await expect(down).toHaveAttribute("aria-pressed", "true");
  await down.click();
  await expect(down).toHaveAttribute("aria-pressed", "false");
  expect(await events(page)).toEqual([["at:change", { value: "up" }], ["at:change", { value: "down" }], ["at:change", { value: null }]]);
});

test("copy writes the code text to the clipboard and announces it", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await load(page, "code-block");
  const btn = page.locator(".at-code__copy");
  await expect(btn).toBeVisible();
  await btn.click();
  const text = await page.locator(".at-code__body code").textContent();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);
  await expect(page.locator(".at-code [role=status]")).toHaveText("Đã chép");
});
