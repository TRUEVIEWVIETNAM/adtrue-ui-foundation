import { expect, test } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const load = async (page: import("@playwright/test").Page, c: string, f: string, js = false) => {
  await page.goto(harnessUrl(c, f, { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test.describe("coarse pointer", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test("touch targets are at least 44px", async ({ page }) => {
    for (const [c, sel] of [
      ["button", ".at-btn"],
      ["icon-button", ".at-icon-btn"],
      ["input", ".at-input"],
      ["select", ".at-select__control"],
      ["checkbox", ".at-checkbox"],
      ["switch", ".at-switch"],
      ["search", ".at-search__input"],
    ] as const) {
      await load(page, c, "states.html");
      for (const box of await page.locator(sel).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) {
        expect(box, `${c} ${sel}`).toBeGreaterThanOrEqual(44);
      }
    }
  });
});

test("hovering an input keeps its resting border (Mantine: no hover change)", async ({ page }) => {
  for (const [c, sel] of [
    ["input", ".at-input:not([aria-invalid]):not(:disabled)"],
    ["textarea", ".at-textarea:not([aria-invalid]):not(:disabled)"],
    ["select", ".at-select__control:not([aria-invalid]):not(:disabled)"],
  ] as const) {
    await load(page, c, "basic.html");
    const el = page.locator(sel).first();
    const border = () => el.evaluate((e) => getComputedStyle(e).borderTopColor);
    await page.mouse.move(0, 0);
    const resting = await border();
    expect(resting, c).toBe("rgb(203, 213, 225)");
    await el.hover();
    await page.waitForTimeout(250);
    expect(await border(), c).toBe(resting);
  }
});

test("focusing text inputs shows --at-shadow-focus halo (and danger halo when invalid)", async ({ page }) => {
  await load(page, "input", "states.html");
  const tok = (t: string) =>
    page.evaluate((t) => {
      const p = document.createElement("div");
      p.style.boxShadow = `var(${t})`;
      document.body.append(p);
      const v = getComputedStyle(p).boxShadow;
      p.remove();
      return v;
    }, t);
  const valid = page.locator(".at-input:not([aria-invalid]):not(:disabled)").first();
  await valid.focus();
  await expect(valid).toHaveCSS("box-shadow", await tok("--at-shadow-focus"));
  await expect(valid).toHaveCSS("outline-style", "solid");
  await expect(valid).toHaveCSS("outline-color", "rgba(0, 0, 0, 0)");

  const invalid = page.locator('.at-input[aria-invalid="true"]').first();
  await invalid.focus();
  await expect(invalid).toHaveCSS("box-shadow", await tok("--at-shadow-focus-danger"));

  for (const [c, sel] of [
    ["textarea", ".at-textarea:not([aria-invalid]):not(:disabled)"],
    ["select", ".at-select__control:not([aria-invalid]):not(:disabled)"],
  ] as const) {
    await load(page, c, "basic.html");
    const el = page.locator(sel).first();
    await el.focus();
    await expect(el, c).toHaveCSS("box-shadow", await tok("--at-shadow-focus"));
  }
});

test("busy button ignores clicks", async ({ page }) => {
  await load(page, "button", "states.html");
  const clicked = await page.evaluate(() => {
    const b = document.querySelector<HTMLButtonElement>('.at-btn[aria-busy="true"]')!;
    let n = 0;
    b.addEventListener("click", () => n++);
    const r = b.getBoundingClientRect();
    (document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) as HTMLElement).click();
    return n;
  });
  expect(clicked).toBe(0);
});

test("focus ring visible only on keyboard focus", async ({ page }) => {
  await load(page, "button", "basic.html");
  const btn = page.locator(".at-btn:not([class*=\"at-btn--\"])").first();
  await btn.click();
  expect(await btn.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("none");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  expect(await btn.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("solid");
});

test("search clear button appears with a value and clears it (JS)", async ({ page }) => {
  await load(page, "search", "states.html", true);
  const clear = page.locator(".at-search__clear").first();
  await expect(clear).toBeVisible();
  await clear.click();
  await expect(page.locator(".at-search__input").first()).toHaveValue("");
  await expect(page.locator(".at-search__input").first()).toBeFocused();
  await expect(clear).toBeHidden();
});

const loadCard = async (page: import("@playwright/test").Page, c: string, f = "basic.html") => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(harnessUrl(c, f, { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const style = (l: import("@playwright/test").Locator) => l.evaluate((e) => ({ border: getComputedStyle(e).borderTopColor, bg: getComputedStyle(e).backgroundColor, outline: getComputedStyle(e).outlineStyle }));

test("radio card: clicking the card selects it; the checked card has another border and background", async ({ page }) => {
  await loadCard(page, "radio-card");
  const cards = page.locator(".at-radio-card");
  const before = await style(cards.nth(1));
  await cards.nth(1).click();
  await expect(cards.nth(1).locator("input")).toBeChecked();
  const after = await style(cards.nth(1));
  expect(after.border).not.toBe(before.border);
  expect(after.bg).not.toBe(before.bg);
});

test("radio card: keyboard focus shows a ring on the card and arrow keys move the selection", async ({ page }) => {
  await loadCard(page, "radio-card");
  const cards = page.locator(".at-radio-card");
  await page.keyboard.press("Tab");
  expect(await cards.first().evaluate((e) => e.matches(":has(:focus-visible)"))).toBe(true);
  expect((await style(cards.first())).outline).not.toBe("none");
  await page.keyboard.press("ArrowDown");
  await expect(cards.nth(1).locator("input")).toBeChecked();
});

test("disabled card cannot be selected and does not change on hover", async ({ page }) => {
  await loadCard(page, "radio-card", "states.html");
  const card = page.locator(".at-radio-card:has(input:disabled)").first();
  const before = await style(card);
  await card.hover();
  expect(await style(card)).toEqual(before);
  await card.click({ force: true });
  await expect(card.locator("input")).not.toBeChecked();
});

test("checkbox card toggles independently", async ({ page }) => {
  await loadCard(page, "checkbox-card");
  const cards = page.locator(".at-checkbox-card");
  await cards.nth(0).click();
  await cards.nth(2).click();
  await expect(cards.nth(0).locator("input")).toBeChecked();
  await expect(cards.nth(1).locator("input")).not.toBeChecked();
  await expect(cards.nth(2).locator("input")).toBeChecked();
});

test("a checked and disabled card still shows it is selected", async ({ page }) => {
  await loadCard(page, "radio-card", "states.html");
  const card = page.locator(".at-radio-card:has(input:checked:disabled)");
  await expect(card).toHaveCount(1);
  const unchecked = page.locator(".at-radio-card:has(input:disabled:not(:checked))").first();
  const ind = (l: import("@playwright/test").Locator) => l.locator(".at-radio-card__indicator").evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(await ind(card)).not.toBe(await ind(unchecked));
  // the dot is visible: its colour differs from the indicator fill
  const dot = await card.locator(".at-radio-card__indicator").evaluate((e) => getComputedStyle(e, "::after").backgroundColor);
  expect(dot).not.toBe(await ind(card));
});

// Spec 2026-12-04-transcoder-feedback-1.8.1 §3: the browse button of a file input is an AdTRUE light button.
test("file input: the browse button is a light primary button, 26px, inside a 36px field", async ({ page }) => {
  await load(page, "input", "file.html");
  const tok = (t: string) =>
    page.evaluate((t) => {
      const p = document.createElement("span");
      p.style.color = `var(${t})`;
      document.body.append(p);
      const v = getComputedStyle(p).color;
      p.remove();
      return v;
    }, t);
  const input = page.locator('.at-input[type="file"]').first();
  const btn = await input.evaluate((el) => {
    const s = getComputedStyle(el, "::file-selector-button");
    return { bg: s.backgroundColor, color: s.color, border: s.borderTopWidth, radius: s.borderTopLeftRadius, height: s.height, weight: s.fontWeight };
  });
  expect(btn.bg).toBe(await tok("--at-color-primary-light"));
  expect(btn.color).toBe(await tok("--at-color-primary-light-text"));
  expect(btn).toMatchObject({ border: "0px", radius: "6px", height: "26px", weight: "500" });
  expect(await input.evaluate((el) => el.getBoundingClientRect().height)).toBe(36);
  const off = await page.locator('.at-input[type="file"]:disabled').evaluate((el) => getComputedStyle(el, "::file-selector-button").color);
  expect(off).toBe(await tok("--at-color-text-muted"));
});

test("input actions sit inside the field and long values stop before them", async ({ page }) => {
  await load(page, "input", "actions.html", true);
  const wraps = page.locator(".at-input__wrap:has(.at-input__actions)");
  expect(await wraps.count()).toBeGreaterThanOrEqual(2);
  for (const wrap of await wraps.all()) {
    const r = await wrap.evaluate((w) => {
      const input = w.querySelector<HTMLInputElement>(".at-input")!;
      input.value = "rtmp://live.adtrue.vn/app/" + "x".repeat(200);
      const ib = input.getBoundingClientRect();
      const ab = w.querySelector(".at-input__actions")!.getBoundingClientRect();
      const btns = [...w.querySelectorAll(".at-input__action")].map((b) => b.getBoundingClientRect());
      const cs = getComputedStyle(input);
      const textRight = ib.left + input.clientLeft + input.clientWidth - parseFloat(cs.paddingRight);
      return {
        height: ib.height,
        textRight,
        actionsLeft: ab.left,
        inside: btns.every((b) => b.left >= ib.left && b.right <= ib.right && b.top >= ib.top && b.bottom <= ib.bottom),
        count: btns.length,
      };
    });
    expect(r.height).toBe(36);
    expect(r.inside).toBe(true);
    expect(r.textRight).toBeLessThanOrEqual(r.actionsLeft);
  }
});
