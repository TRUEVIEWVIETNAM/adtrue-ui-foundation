import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";
import { contrastRatio } from "../../../tokens/src/contrast";

// Spec 2026-12-18-components-3e-design.md: batch 3e (color picker, mentions).
const load = async (page: Page, c: string, js = true, file = "basic.html", theme: "light" | "dark" = "light") => {
  await page.goto(harnessUrl(c, file, { js, theme }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test.describe("color picker", () => {
  const brand = (page: Page) => page.locator(".at-color-picker").first();
  const text = (page: Page) => brand(page).locator(".at-color-picker__input");
  const native = (page: Page) => brand(page).locator(".at-color-picker__native");
  const events = (page: Page) =>
    page.evaluate(() => {
      const w = window as unknown as { __cp: unknown[] };
      w.__cp = [];
      document.addEventListener("at:change", (e) => w.__cp.push((e as CustomEvent).detail));
    });

  test("without JS the hex field and presets are hidden and the form still sends the colour", async ({ page }) => {
    await load(page, "color-picker", false);
    await expect(text(page)).toBeHidden();
    await expect(brand(page).locator(".at-color-picker__presets")).toBeHidden();
    const v = await page.evaluate(() => new FormData(document.querySelector("form")!).get("brand_color"));
    expect(v).toBe("#5b3cc4");
  });

  test("typing a hex code updates the colour, reports it and presses the matching preset", async ({ page }) => {
    await load(page, "color-picker");
    await events(page);
    await text(page).fill("#0E7490");
    await expect(native(page)).toHaveValue("#0e7490");
    await expect.poll(() => page.evaluate(() => (window as unknown as { __cp: unknown[] }).__cp.at(-1))).toEqual({ value: "#0e7490" });
    await expect(brand(page).locator('.at-color-picker__preset[aria-pressed="true"]')).toHaveCount(1);
    await expect(brand(page).locator('.at-color-picker__preset[aria-pressed="true"]')).toHaveAttribute("style", /#0e7490/i);
  });

  test("typing a 6-digit code reports it once, not the 3-digit code on the way (review 2026-12-21)", async ({ page }) => {
    await load(page, "color-picker");
    await events(page);
    await text(page).fill("");
    await text(page).pressSequentially("#0e7490");
    await text(page).blur();
    expect(await page.evaluate(() => (window as unknown as { __cp: unknown[] }).__cp)).toEqual([{ value: "#0e7490" }]);
  });
  test("a 3-digit code is reported when it is final: on blur (review 2026-12-21)", async ({ page }) => {
    await load(page, "color-picker");
    await events(page);
    await text(page).fill("abc");
    expect(await page.evaluate(() => (window as unknown as { __cp: unknown[] }).__cp)).toEqual([]);
    await text(page).blur();
    expect(await page.evaluate(() => (window as unknown as { __cp: unknown[] }).__cp)).toEqual([{ value: "#aabbcc" }]);
  });
  test("presets follow readonly / disabled set after attach (React props change) (review 2026-12-21)", async ({ page }) => {
    await load(page, "color-picker");
    const presets = brand(page).locator(".at-color-picker__preset:not([data-own-disabled])");
    await expect(presets.first()).toBeEnabled();
    await text(page).evaluate((t: HTMLInputElement) => (t.readOnly = true));
    await expect(presets.first()).toBeDisabled();
    await text(page).evaluate((t: HTMLInputElement) => (t.readOnly = false));
    await expect(presets.first()).toBeEnabled();
    await native(page).evaluate((n: HTMLInputElement) => (n.disabled = true));
    await expect(presets.first()).toBeDisabled();
    await expect(text(page)).toBeDisabled();
  });
  test("a pasted code with spaces, no # and 3 digits is accepted (review focus 1)", async ({ page }) => {
    await load(page, "color-picker");
    await text(page).fill("  abc ");
    await expect(native(page)).toHaveValue("#aabbcc");
    await text(page).blur();
    await expect(text(page)).toHaveValue("#AABBCC");
  });

  test("a wrong code marks the field invalid, keeps the colour, and goes back on blur", async ({ page }) => {
    await load(page, "color-picker");
    await text(page).fill("#12");
    await expect(text(page)).toHaveAttribute("aria-invalid", "true");
    const hint = await text(page).getAttribute("aria-describedby");
    expect(hint).toBeTruthy();
    await expect(page.locator(`#${hint!.split(" ").at(-1)}`)).toHaveText("Mã màu gồm 6 chữ số hex, ví dụ #5B3CC4");
    await expect(native(page)).toHaveValue("#5b3cc4");
    await text(page).blur();
    await expect(text(page)).toHaveValue("#5B3CC4");
    await expect(text(page)).not.toHaveAttribute("aria-invalid", "true");
  });

  test("picking in the system dialog updates the hex field", async ({ page }) => {
    await load(page, "color-picker");
    await native(page).evaluate((el: HTMLInputElement) => {
      el.value = "#1b1440";
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await expect(text(page)).toHaveValue("#1B1440");
  });

  test("a preset sets the colour", async ({ page }) => {
    await load(page, "color-picker");
    const p = brand(page).locator(".at-color-picker__preset").nth(1);
    await p.click();
    await expect(p).toHaveAttribute("aria-pressed", "true");
    expect(await native(page).inputValue()).not.toBe("#5b3cc4");
  });

  test("contrast line: warns under 4.5:1 against the background, says it passes otherwise", async ({ page }) => {
    await load(page, "color-picker");
    const r = page.locator(".at-color-picker[data-at-contrast-with]");
    await r.locator(".at-color-picker__input").fill("#FFD43B");
    await expect(r.locator(".at-color-picker__contrast")).toContainText("chữ nhỏ khó đọc");
    await r.locator(".at-color-picker__input").fill("#1B1440");
    await expect(r.locator(".at-color-picker__contrast")).toContainText("đạt");
  });

  test("form.reset() brings the hex field, the pressed preset and the contrast line back (review focus 5)", async ({ page }) => {
    await load(page, "color-picker");
    const r = page.locator(".at-color-picker[data-at-contrast-with]");
    const before = await r.locator(".at-color-picker__contrast").textContent();
    await text(page).fill("#0E7490");
    await r.locator(".at-color-picker__input").fill("#FFD43B");
    await page.evaluate(() => document.querySelector("form")!.reset());
    await expect(text(page)).toHaveValue("#5B3CC4");
    await expect(brand(page).locator('.at-color-picker__preset[aria-pressed="true"]')).toHaveAttribute("style", /#5b3cc4/i);
    await expect(r.locator(".at-color-picker__contrast")).toHaveText(before!);
  });

  test("states: read-only blocks changes, disabled turns every part off, a server error is aria-invalid", async ({ page }) => {
    await load(page, "color-picker", true, "states.html");
    const ro = page.locator(".at-color-picker:has(.at-color-picker__input[readonly])");
    const before = await ro.locator(".at-color-picker__native").inputValue();
    await expect(ro.locator(".at-color-picker__input")).toHaveJSProperty("readOnly", true);
    // Assistive tech can still set the value: the colour must not follow.
    await ro.locator(".at-color-picker__input").evaluate((el: HTMLInputElement) => {
      el.value = "#000000";
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await expect(ro.locator(".at-color-picker__native")).toHaveValue(before);
    for (const b of await ro.locator(".at-color-picker__preset").all()) await expect(b).toBeDisabled();
    const off = page.locator(".at-color-picker:has(.at-color-picker__native:disabled)");
    await expect(off.locator(".at-color-picker__input")).toBeDisabled();
    for (const b of await off.locator(".at-color-picker__preset").all()) await expect(b).toBeDisabled();
    await expect(page.locator('.at-color-picker [aria-invalid="true"]')).toHaveCount(1);
  });

  test("the colour box is control-sized and its border is 3:1 on the page in light and dark", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await load(page, "color-picker", true, "states.html", theme);
      const sizes = await page.evaluate(() =>
        ["", "--sm", "--lg"].map((m) => {
          const el = document.querySelector<HTMLElement>(m ? `.at-color-picker${m.replace("--", ".at-color-picker--")} .at-color-picker__native` : ".at-color-picker:not(.at-color-picker--sm):not(.at-color-picker--lg) .at-color-picker__native")!;
          return el.getBoundingClientRect().height;
        }),
      );
      expect(sizes).toEqual([36, 32, 44]);
      const c = await native(page).evaluate((el) => ({ fg: getComputedStyle(el).borderTopColor, bg: getComputedStyle(document.body).backgroundColor }));
      expect(contrastRatio(c.fg, c.bg), theme).toBeGreaterThanOrEqual(3);
    }
  });
});

test.describe("mentions", () => {
  const box = (page: Page) => page.locator(".at-mentions__input").first();
  const list = (page: Page) => page.locator(".at-mentions__listbox").first();
  const ids = (page: Page) => page.locator('.at-mentions input[type="hidden"][name="mentions[]"]');
  const watch = (page: Page) =>
    page.evaluate(() => {
      const w = window as unknown as { __mn: { type: string; detail: unknown }[] };
      w.__mn = [];
      for (const t of ["at:change", "at:search"]) document.addEventListener(t, (e) => w.__mn.push({ type: t, detail: (e as CustomEvent).detail }));
    });
  const last = (page: Page, type: string) =>
    page.evaluate((t) => (window as unknown as { __mn: { type: string; detail: unknown }[] }).__mn.filter((x) => x.type === t).at(-1)?.detail, type);

  const pick = async (page: Page, typed: string, option: string) => {
    await box(page).pressSequentially(typed);
    await list(page).getByRole("option", { name: new RegExp(`^${option}`) }).first().click();
  };

  test("a name that starts another name: removing the shorter one drops its id (Nguyễn Minh An / Anh)", async ({ page }) => {
    await load(page, "mentions");
    await pick(page, "@nguyen minh an", "Nguyễn Minh An Kế");
    await pick(page, "@nguyen minh anh", "Nguyễn Minh Anh");
    await expect(ids(page)).toHaveCount(2);
    await box(page).evaluate((t: HTMLTextAreaElement) => {
      t.value = t.value.replace("@Nguyễn Minh An ", "");
      t.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await expect(box(page)).toHaveValue("@Nguyễn Minh Anh ");
    await expect(ids(page)).toHaveCount(1);
    await expect(ids(page)).toHaveValue("u-31");
  });

  test("form.reset() clears the ids with the text", async ({ page }) => {
    await load(page, "mentions");
    await pick(page, "@tran", "Trần Thu Hà");
    await expect(ids(page)).toHaveCount(1);
    await page.evaluate(() => document.querySelector("form")!.reset());
    await expect(box(page)).toHaveValue("");
    await expect(ids(page)).toHaveCount(0);
  });

  test("Tab out of the field with nothing active closes the list (review 2026-12-18)", async ({ page }) => {
    await load(page, "mentions");
    await box(page).pressSequentially("@zzz");
    await expect(list(page)).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(box(page)).not.toBeFocused();
    await expect(list(page)).toBeHidden();
    await expect(box(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("without JS it is a plain textarea and the form sends the text", async ({ page }) => {
    await load(page, "mentions", false);
    await box(page).fill("Xin chào @Nguyễn Minh An");
    const sent = await page.evaluate(() => [...new FormData(document.querySelector("form")!).entries()].map(([k, v]) => [k, String(v)]));
    expect(sent).toEqual([["comment", "Xin chào @Nguyễn Minh An"]]);
  });

  test("@ after a space opens a filtered list; diacritics do not matter (review focus 2)", async ({ page }) => {
    await load(page, "mentions");
    await box(page).pressSequentially("Xin chào @nguy");
    await expect(list(page)).toBeVisible();
    await expect(box(page)).toHaveAttribute("aria-expanded", "true");
    const names = await list(page).locator('[role="option"]').allTextContents();
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n).toContain("Nguyễn");
    await box(page).fill("");
    await box(page).pressSequentially("@nguyen minh");
    await expect(list(page).locator('[role="option"]')).toHaveCount(2);
    await expect(list(page)).toContainText("Kế hoạch · Hà Nội");
  });

  test("picking inserts the name and adds a hidden id", async ({ page }) => {
    await load(page, "mentions");
    await watch(page);
    await box(page).pressSequentially("Xin chào @ng");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(box(page)).toHaveValue("Xin chào @Nguyễn Minh An ");
    expect(await box(page).evaluate((el: HTMLTextAreaElement) => el.selectionStart === el.value.length)).toBe(true);
    await expect(ids(page)).toHaveCount(1);
    await expect(ids(page)).toHaveAttribute("value", "u-12");
    expect(await last(page, "at:change")).toEqual({ value: ["u-12"] });
    await expect(list(page)).toBeHidden();
  });

  test("@ inside a word does not open the list", async ({ page }) => {
    await load(page, "mentions");
    await box(page).pressSequentially("email@abc");
    await expect(list(page)).toBeHidden();
  });

  test("deleting the name drops the id; mentioning twice keeps one id", async ({ page }) => {
    await load(page, "mentions");
    await watch(page);
    const mention = async () => {
      await box(page).pressSequentially("@ng");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
    };
    await mention();
    await box(page).pressSequentially("và ");
    await mention();
    await expect(ids(page)).toHaveCount(1);
    await box(page).fill("Không nhắc ai");
    await expect(ids(page)).toHaveCount(0);
    expect(await last(page, "at:change")).toEqual({ value: [] });
  });

  test("a name typed by hand, not picked, sends no id (review focus 2)", async ({ page }) => {
    await load(page, "mentions");
    await box(page).pressSequentially("@Nguyễn Minh An ");
    await page.keyboard.press("Escape");
    await expect(ids(page)).toHaveCount(0);
  });

  test("no match shows a row that is not an option; Esc closes and keeps focus", async ({ page }) => {
    await load(page, "mentions");
    await box(page).pressSequentially("@zzz");
    await expect(list(page)).toBeVisible();
    await expect(list(page).locator(".at-mentions__empty")).toHaveText("Không tìm thấy người nào");
    await expect(list(page).locator('[role="option"]')).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(box(page)).toBeFocused();
  });

  test("in a dialog the first Esc closes only the list (review focus 3)", async ({ page }) => {
    await load(page, "mentions", true, "states.html");
    await page.locator("[data-at-dialog-open]").first().click();
    const dlg = page.locator("dialog[open]");
    await expect(dlg).toBeVisible();
    const t = dlg.locator(".at-mentions__input");
    await t.pressSequentially("@ng");
    await expect(dlg.locator(".at-mentions__listbox")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dlg.locator(".at-mentions__listbox")).toBeHidden();
    await expect(dlg).toHaveAttribute("open", "");
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });

  test("a query is reported for server search; aria-busy shows a spinner", async ({ page }) => {
    await load(page, "mentions");
    await watch(page);
    await box(page).pressSequentially("@lê");
    await expect.poll(() => last(page, "at:search")).toEqual({ query: "lê" });
    await page.locator(".at-mentions").first().evaluate((el) => el.setAttribute("aria-busy", "true"));
    const spin = await page.locator(".at-mentions").first().evaluate((el) => getComputedStyle(el, "::after").content);
    expect(spin).not.toBe("none");
  });

  test("read-only and disabled fields never open the list", async ({ page }) => {
    await load(page, "mentions", true, "states.html");
    for (const sel of [".at-mentions__input[readonly]", ".at-mentions__input:disabled"]) {
      const t = page.locator(sel).first();
      await t.evaluate((el: HTMLTextAreaElement) => {
        el.value = "@ng";
        el.setSelectionRange(3, 3);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await expect(t.locator("xpath=..").locator(".at-mentions__listbox")).toBeHidden();
    }
  });

  test("the list sits under the textarea, left aligned, at most 320px, inside a 360px screen", async ({ page }) => {
    for (const width of [1280, 360]) {
      await page.setViewportSize({ width, height: 800 });
      await load(page, "mentions");
      await box(page).pressSequentially("@ng");
      const [t, l] = await Promise.all([box(page).boundingBox(), list(page).boundingBox()]);
      expect(l!.y, `${width}`).toBeGreaterThanOrEqual(t!.y + t!.height - 1);
      // Floating UI keeps 8px from the viewport edge; the harness puts the textarea at x = 0.
      expect(Math.abs(l!.x - Math.max(t!.x, 8)), `${width}`).toBeLessThanOrEqual(1);
      expect(l!.width, `${width}`).toBeLessThanOrEqual(320);
      expect(l!.x + l!.width, `${width}`).toBeLessThanOrEqual(width);
    }
  });
});

test("mentions: the bold match and the rest of the name sit on one line, the department under it", async ({ page }) => {
  await load(page, "mentions");
  await page.locator(".at-mentions__input").pressSequentially("@nguy");
  const opt = page.locator(".at-mentions__option").first();
  const [mark, desc] = await Promise.all([opt.locator(".at-mentions__match").boundingBox(), opt.locator(".at-mentions__description").boundingBox()]);
  // The text right after the bold match ("ễn Minh An").
  const lineTop = await opt.evaluate((el) => {
    const rest = el.querySelector(".at-mentions__match")!.nextSibling!;
    const r = document.createRange();
    r.setStart(rest, 0);
    r.setEnd(rest, 1);
    return r.getBoundingClientRect().top;
  });
  expect(Math.abs(lineTop - mark!.y)).toBeLessThanOrEqual(2);
  expect(desc!.y).toBeGreaterThan(mark!.y + mark!.height - 1);
});
