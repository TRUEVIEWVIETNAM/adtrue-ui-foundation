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
    expect(resting, c).toBe("rgb(212, 212, 216)");
    await el.hover();
    await page.waitForTimeout(250);
    expect(await border(), c).toBe(resting);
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
  const clear = page.locator(".at-search__clear");
  await expect(clear).toBeVisible();
  await clear.click();
  await expect(page.locator(".at-search__input")).toHaveValue("");
  await expect(page.locator(".at-search__input")).toBeFocused();
  await expect(clear).toBeHidden();
});
