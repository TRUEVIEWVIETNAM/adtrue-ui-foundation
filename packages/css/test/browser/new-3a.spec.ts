import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

// Spec 2026-12-17-missing-components-design.md §4–5: batch 3a components.
const load = async (page: Page, c: string, theme: "light" | "dark" = "light", js = true, file = "states.html") => {
  await page.goto(harnessUrl(c, file, { js, theme }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

/** WCAG contrast of an element's text against the first opaque background behind it. */
const contrast = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    let bg: number[] = [255, 255, 255];
    for (let n: Element | null = el; n; n = n.parentElement) {
      const c = rgb(getComputedStyle(n).backgroundColor);
      if (c.length === 3 || (c.length === 4 && c[3] === 1)) { bg = c.slice(0, 3); break; }
    }
    const [a, b] = [lum(rgb(getComputedStyle(el).color)), lum(bg)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  });

test.describe("link", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`link text passes 4.5:1, inline is underlined at rest (${theme})`, async ({ page }) => {
      await load(page, "link", theme);
      for (const sel of [".at-link:not(.at-link--dimmed):not([aria-disabled])", ".at-link--dimmed"]) expect(await contrast(page, sel), sel).toBeGreaterThanOrEqual(4.5);
      expect(await page.locator(".at-link--inline").first().evaluate((e) => getComputedStyle(e).textDecorationLine)).toBe("underline");
      expect(await page.locator(".at-link:not(.at-link--inline)").first().evaluate((e) => getComputedStyle(e).textDecorationLine)).toBe("none");
    });
  }
  test("a disabled link takes focus but Enter goes nowhere", async ({ page }) => {
    await load(page, "link");
    const url = page.url();
    const dis = page.locator('.at-link[aria-disabled="true"]').first();
    expect(await dis.getAttribute("href")).toBeNull();
    await dis.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(100);
    expect(page.url()).toBe(url);
    expect(await dis.evaluate((e) => getComputedStyle(e).cursor)).toBe("not-allowed");
  });
});

test.describe("text", () => {
  test("truncate cuts in a narrow table cell and in a row stack; title only while cut", async ({ page }) => {
    await page.setViewportSize({ width: 480, height: 800 });
    await load(page, "text", "light", true, "longtext.html");
    for (const sel of ["td .at-text--truncate", ".at-stack .at-text--truncate"]) {
      const el = page.locator(sel).first();
      const m = await el.evaluate((e) => ({ cut: e.scrollWidth > e.clientWidth, h: e.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(e).lineHeight) }));
      expect(m.cut, sel).toBe(true);
      expect(Math.abs(m.h - m.lh), sel).toBeLessThanOrEqual(1);
      expect(await el.getAttribute("title"), sel).toBe(await el.evaluate((e) => e.textContent!.trim()));
    }
    await page.setViewportSize({ width: 2400, height: 800 });
    const short = page.locator(".at-stack .at-text--truncate").first();
    await short.evaluate((e) => (e.textContent = "Vincom"));
    await expect(short).not.toHaveAttribute("title", /.*/);
  });
  test("clamp holds --at-lines lines", async ({ page }) => {
    await load(page, "text", "light", true, "longtext.html");
    const m = await page.locator(".at-text--clamp").first().evaluate((e) => ({ h: e.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(e).lineHeight), n: Number(getComputedStyle(e).getPropertyValue("--at-lines")) || 2 }));
    expect(Math.abs(m.h - m.n * m.lh)).toBeLessThanOrEqual(1);
  });
  test("copy puts the full text on the clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await load(page, "text", "light", true, "copy.html");
    const btn = page.locator(".at-text__copy").first();
    const full = await page.locator(`#${await btn.getAttribute("data-at-copy")}`).evaluate((e) => e.textContent!.trim());
    await btn.click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(full);
  });
  for (const theme of ["light", "dark"] as const) {
    test(`tones pass 4.5:1 on surface and page (${theme})`, async ({ page }) => {
      await load(page, "text", theme);
      for (const t of ["dimmed", "danger", "success", "warning"]) {
        for (const sel of [`.at-card .at-text--${t}`, `main > p .at-text--${t}`]) expect(await contrast(page, sel), `${sel} ${theme}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});

test.describe("inline loading", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`indicator per state, text colours pass 4.5:1 (${theme})`, async ({ page }) => {
      await load(page, "inline-loading", theme);
      expect(await page.locator('.at-inline-loading[data-state="loading"] .at-spinner').count()).toBeGreaterThan(0);
      expect(await page.locator('.at-inline-loading[data-state="success"] use[href$="#at-icon-check"]').count()).toBeGreaterThan(0);
      expect(await page.locator('.at-inline-loading[data-state="error"] use[href$="#at-icon-alert-circle"]').count()).toBeGreaterThan(0);
      for (const s of ["loading", "success", "error"]) expect(await contrast(page, `.at-inline-loading[data-state="${s}"]`), s).toBeGreaterThanOrEqual(4.5);
    });
  }
  test("long text wraps and the indicator stays on the first line", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await load(page, "inline-loading", "light", true, "longtext.html");
    const [ind, text] = await Promise.all([".at-inline-loading__indicator", ".at-inline-loading__text"].map((s) => page.locator(s).first().boundingBox()));
    expect(text!.height).toBeGreaterThan(30);
    expect(Math.abs(ind!.y + ind!.height / 2 - (text!.y + 10))).toBeLessThanOrEqual(4);
  });
});

test.describe("result", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`four colours tint the icon, block is at most 560px and centred (${theme})`, async ({ page }) => {
      await load(page, "result", theme);
      for (const c of ["success", "danger", "warning", "info"]) {
        const bg = await page.locator(`.at-result--${c} .at-result__icon`).first().evaluate((e, c) => {
          const p = document.createElement("i");
          p.style.color = `var(--at-color-${c}-light)`;
          document.body.append(p);
          const want = getComputedStyle(p).color;
          p.remove();
          return [getComputedStyle(e).backgroundColor, want];
        }, c);
        expect(bg[0], c).toBe(bg[1]);
        expect(await contrast(page, `.at-result--${c} .at-result__icon`), c).toBeGreaterThanOrEqual(3);
      }
      const box = await page.locator(".at-result").first().evaluate((e) => ({ w: e.getBoundingClientRect().width, ta: getComputedStyle(e).textAlign }));
      expect(box.w).toBeLessThanOrEqual(560);
      expect(box.ta).toBe("center");
    });
  }
});

test.describe("toggletip", () => {
  test("Enter opens, Esc closes and returns focus, outside click closes, at most 280px", async ({ page }) => {
    await load(page, "toggletip", "light", true, "basic.html");
    const tip = page.locator(".at-toggletip").first();
    const trigger = tip.locator(".at-toggletip__trigger");
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(tip).toHaveAttribute("open", "");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect((await tip.locator(".at-toggletip__content").boundingBox())!.width).toBeLessThanOrEqual(280);
    await page.keyboard.press("Escape");
    await expect(tip).not.toHaveAttribute("open", "");
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(tip).toHaveAttribute("open", "");
    await page.mouse.click(5, 5);
    await expect(tip).not.toHaveAttribute("open", "");
  });
});

test.describe("popconfirm", () => {
  test("opening focuses Cancel; Cancel and Esc close and return focus; at most 320px", async ({ page }) => {
    await load(page, "popconfirm", "light", true, "basic.html");
    const pc = page.locator(".at-popconfirm").first();
    const trigger = pc.locator(".at-popconfirm__trigger");
    await trigger.click();
    await expect(pc).toHaveAttribute("open", "");
    const cancel = pc.locator("[data-at-close]");
    await expect(cancel).toBeVisible();
    await expect(cancel).toBeFocused();
    expect((await pc.locator(".at-popconfirm__content").boundingBox())!.width).toBeLessThanOrEqual(320);
    await cancel.click();
    await expect(pc).not.toHaveAttribute("open", "");
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(cancel).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(pc).not.toHaveAttribute("open", "");
    await expect(trigger).toBeFocused();
  });
  test("without JS the details still opens, Cancel is hidden, the form still submits", async ({ page }) => {
    await load(page, "popconfirm", "light", false, "basic.html");
    const pc = page.locator(".at-popconfirm").first();
    await pc.locator(".at-popconfirm__trigger").click();
    await expect(pc).toHaveAttribute("open", "");
    await expect(pc.locator("[data-at-close]")).toBeHidden();
    await expect(pc.locator('button[type="submit"]')).toBeVisible();
  });
});
