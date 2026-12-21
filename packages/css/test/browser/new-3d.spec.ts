import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";
import { contrastRatio } from "../../../tokens/src/contrast";

// Spec 2026-12-18-components-3d-design.md: batch 3d (back to top, AI label, structured/contained list, image preview, event calendar).
const load = async (page: Page, c: string, js = true, file = "basic.html", theme: "light" | "dark" = "light") => {
  await page.goto(harnessUrl(c, file, { js, theme }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test.describe("back to top", () => {
  const btn = (page: Page) => page.locator("[data-at-back-to-top]").first();
  /** Make the page `screens` viewport heights tall, so the test does not depend on the example's own height. */
  const tall = (page: Page, screens: number) =>
    page.evaluate((n) => {
      document.querySelector("#at-test-spacer")?.remove();
      const s = document.createElement("div");
      s.id = "at-test-spacer";
      s.style.height = `${n * innerHeight}px`;
      document.querySelector("main")!.append(s);
    }, screens);
  const scrollTo = async (page: Page, y: number) => {
    await page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
    await page.waitForTimeout(150);
  };

  test("without JS the button stays hidden", async ({ page }) => {
    await load(page, "back-to-top", false);
    await expect(btn(page)).toBeHidden();
  });

  test("shows after two screens of scrolling, hides again at the top", async ({ page }) => {
    await load(page, "back-to-top");
    await tall(page, 5);
    const vh = await page.evaluate(() => innerHeight);
    await expect(btn(page)).not.toBeVisible();
    await scrollTo(page, vh * 1.5);
    await expect(btn(page)).not.toBeVisible();
    await scrollTo(page, vh * 2.5);
    await expect(btn(page)).toBeVisible();
    await scrollTo(page, 0);
    await expect(btn(page)).not.toBeVisible();
  });

  test("a click goes to the top and focuses #top", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await load(page, "back-to-top");
    await tall(page, 5);
    await scrollTo(page, (await page.evaluate(() => innerHeight)) * 3);
    await btn(page).click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("top");
  });

  test("a target without tabindex still takes focus, and gets no lasting tabindex (review 2026-12-21)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await load(page, "back-to-top");
    await page.evaluate(() => document.getElementById("top")!.removeAttribute("tabindex"));
    await tall(page, 5);
    await scrollTo(page, (await page.evaluate(() => innerHeight)) * 3);
    await btn(page).click();
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe("top");
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.getElementById("top")!.hasAttribute("tabindex"))).toBe(false);
  });

  test("reduced motion: the jump is instant", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await load(page, "back-to-top");
    await tall(page, 5);
    await scrollTo(page, (await page.evaluate(() => innerHeight)) * 3);
    await btn(page).click();
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });

  test("375px in a shell with a bottom nav: the button sits above the bar", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await load(page, "back-to-top", true, "states.html");
    const b = await page.locator(".at-back-to-top[data-state=visible]").first().boundingBox();
    const nav = await page.locator(".at-bottom-nav").first().boundingBox();
    expect(b!.y + b!.height).toBeLessThanOrEqual(nav!.y);
  });

  test("a short page never shows it; once content grows past the mark it does (review focus 4)", async ({ page }) => {
    await load(page, "back-to-top");
    await page.evaluate(() => {
      document.querySelector("main")!.innerHTML = '<h1 id="top" tabindex="-1">Báo cáo</h1><div id="at-test-spacer" style="height: 150vh"></div><a class="at-back-to-top" href="#top" data-at-back-to-top data-at-js-only hidden aria-label="Lên đầu trang">↑</a>';
    });
    await page.evaluate(() => (window as unknown as { AdtrueUI: { init(el: Element): void } }).AdtrueUI.init(document.querySelector("main")!));
    await scrollTo(page, 100000);
    await expect(btn(page)).not.toBeVisible();
    await tall(page, 5);
    await scrollTo(page, 100000);
    await expect(btn(page)).toBeVisible();
  });
});

/** Text and background of an element as #rrggbb (the background is the first opaque one up the tree), resolved through a canvas. */
const colors = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    const hex = (c: string) => {
      ctx.fillStyle = "#000";
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
    };
    let e: Element | null = el;
    let bg = "rgba(0, 0, 0, 0)";
    while (e && /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) {
      bg = getComputedStyle(e).backgroundColor;
      e = e.parentElement;
    }
    if (/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = getComputedStyle(document.body).backgroundColor;
    return { fg: hex(getComputedStyle(el).color), bg: hex(bg) };
  });

test.describe("ai label", () => {
  const trigger = (page: Page) => page.locator(".at-ai-label__trigger").first();
  test("Enter opens the explanation, Esc closes it and returns focus", async ({ page }) => {
    await load(page, "ai-label");
    await trigger(page).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".at-ai-label").first()).toHaveAttribute("open", "");
    await expect(page.locator(".at-ai-label .at-toggletip__content").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".at-ai-label").first()).not.toHaveAttribute("open", "");
    await expect(trigger(page)).toBeFocused();
  });
  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: the "AI" text passes AA on its pill`, async ({ page }) => {
      await load(page, "ai-label", true, "basic.html", theme);
      const c = await colors(page, ".at-ai-label__trigger");
      expect(contrastRatio(c.fg, c.bg), `${c.fg} on ${c.bg}`).toBeGreaterThanOrEqual(4.5);
      expect(c.bg).not.toBe(await page.evaluate(() => getComputedStyle(document.body).backgroundColor));
    });
  }
  test("sizes: 20px by default, 16px with --sm", async ({ page }) => {
    await load(page, "ai-label", true, "states.html");
    const h = (sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().height);
    expect(await h(".at-ai-label:not(.at-ai-label--sm) .at-ai-label__trigger")).toBe(20);
    expect(await h(".at-ai-label--sm .at-ai-label__trigger")).toBe(16);
  });
  test("a field filled by AI has a 2px start border unlike a plain field", async ({ page }) => {
    await load(page, "ai-label", true, "states.html");
    const b = (sel: string) => page.locator(sel).first().evaluate((e) => [getComputedStyle(e).borderInlineStartWidth, getComputedStyle(e).borderInlineStartColor]);
    const [w, c] = await b(".at-field--ai");
    expect(w).toBe("2px");
    expect(c).not.toBe("rgba(0, 0, 0, 0)");
  });
});

test.describe("structured list", () => {
  /** A real click at the centre of a cell (the radio's label layer covers the row, so Playwright's own click waits). */
  const clickCell = async (page: Page, row: number, cell: number) => {
    const b = (await page.locator(".at-table--choice tbody tr").nth(row).locator("td").nth(cell).boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };
  const radio = (page: Page, n: number) => page.locator(".at-table--choice tbody tr").nth(n).locator("input[type=radio]");
  test("a click in the middle of a row picks it; arrow keys move the choice", async ({ page }) => {
    await load(page, "table", true, "choice.html");
    await clickCell(page, 1, 2);
    await expect(radio(page, 1)).toBeChecked();
    await page.keyboard.press("ArrowDown");
    await expect(radio(page, 2)).toBeChecked();
  });
  test("the chosen row has a tint and a 2px primary bar at its start", async ({ page }) => {
    await load(page, "table", true, "choice.html");
    await radio(page, 1).check({ force: true });
    const row = (n: number) =>
      page.locator(".at-table--choice tbody tr").nth(n).evaluate((tr) => ({ bg: getComputedStyle(tr).backgroundColor, bar: getComputedStyle(tr.cells[0]).boxShadow }));
    const on = await row(1);
    const off = await row(0);
    expect(on.bg).not.toBe(off.bg);
    expect(on.bar).toMatch(/2px 0px 0px 0px inset/);
    expect(off.bar).toBe("none");
  });
  test("in a form the chosen value is sent; a link inside a row does not change the choice (review focus 5)", async ({ page }) => {
    await load(page, "table", true, "choice.html");
    await clickCell(page, 1, 1);
    const sent = await page.locator("form:has(.at-table--choice)").evaluate((f: HTMLFormElement) => {
      const input = f.querySelector<HTMLInputElement>(".at-table--choice input[type=radio]")!;
      return [new FormData(f).get(input.name), f.querySelectorAll<HTMLInputElement>(".at-table--choice input[type=radio]")[1].value];
    });
    expect(sent[0]).toBe(sent[1]);
    await page.locator(".at-table--choice tbody tr").nth(2).getByRole("link").click();
    await expect(radio(page, 1)).toBeChecked();
    await expect(radio(page, 2)).not.toBeChecked();
  });
  test("375px: the radio sits in the first row of its card", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await load(page, "table", true, "choice.html");
    const r = await page.locator(".at-table--choice tbody tr").nth(0).evaluate((tr) => {
      const box = tr.getBoundingClientRect();
      const rb = tr.querySelector(".at-table__choice input")!.closest(".at-radio")!.getBoundingClientRect();
      return { top: rb.top - box.top, visible: rb.width > 0 };
    });
    expect(r.visible).toBe(true);
    expect(r.top).toBeLessThan(40);
  });
});

test.describe("contained list", () => {
  test("no double border; the header stays while the list scrolls", async ({ page }) => {
    await load(page, "list", true, "contained.html");
    const list = page.locator(".at-card--flush > .at-list").first();
    expect(await list.evaluate((l) => getComputedStyle(l).borderTopWidth)).toBe("0px");
    const head = page.locator(".at-card--flush > .at-card__header").first();
    const before = await head.evaluate((h) => h.getBoundingClientRect().top);
    const scrolled = await list.evaluate((l) => {
      l.scrollTop = 200;
      return l.scrollTop;
    });
    expect(scrolled).toBeGreaterThan(0);
    expect(await head.evaluate((h) => h.getBoundingClientRect().top)).toBe(before);
  });
});

test.describe("image preview", () => {
  const dlg = (page: Page) => page.locator("dialog.at-image-preview");
  const count = (page: Page) => dlg(page).locator(".at-image-preview__count");
  const thumb = (page: Page, n: number) => page.locator("[data-at-preview]").nth(n);

  test("without JS the frame is a link to the original file", async ({ page }) => {
    await load(page, "image-preview", false);
    const href = await thumb(page, 1).getAttribute("href");
    expect(href).toMatch(/photo-2\.svg$/);
    await thumb(page, 1).click();
    await expect(page).toHaveURL(/photo-2\.svg$/);
  });

  test("a click opens the dialog on that image: focus on Đóng, counter 2 / 8, caption in a figcaption", async ({ page }) => {
    await load(page, "image-preview");
    await thumb(page, 1).click();
    await expect(dlg(page)).toHaveAttribute("open", "");
    await expect(dlg(page).getByRole("button", { name: "Đóng" })).toBeFocused();
    await expect(count(page)).toHaveText("2 / 8");
    await expect(count(page)).toHaveAttribute("aria-live", "polite");
    const caption = await page.locator("[data-at-preview]").nth(1).evaluate((a) => a.closest("figure")!.querySelector("figcaption")!.textContent!.trim());
    await expect(dlg(page).locator("figcaption")).toHaveText(caption);
    await expect(dlg(page).locator(".at-image-preview__image")).toHaveAttribute("src", /photo-2\.svg$/);
  });

  test("arrows, Home and End move without wrapping; the ends disable their button", async ({ page }) => {
    await load(page, "image-preview");
    await thumb(page, 1).click();
    await page.keyboard.press("ArrowRight");
    await expect(count(page)).toHaveText("3 / 8");
    await page.keyboard.press("End");
    await expect(count(page)).toHaveText("8 / 8");
    await expect(dlg(page).getByRole("button", { name: "Ảnh sau" })).toBeDisabled();
    await page.keyboard.press("ArrowRight");
    await expect(count(page)).toHaveText("8 / 8");
    await page.keyboard.press("Home");
    await expect(count(page)).toHaveText("1 / 8");
    await expect(dlg(page).getByRole("button", { name: "Ảnh trước" })).toBeDisabled();
    await dlg(page).getByRole("button", { name: "Ảnh sau" }).click();
    await expect(count(page)).toHaveText("2 / 8");
  });

  test("Esc closes and returns focus to the thumbnail that opened it", async ({ page }) => {
    await load(page, "image-preview");
    await thumb(page, 1).click();
    await page.keyboard.press("End");
    await page.keyboard.press("Escape");
    await expect(dlg(page)).not.toHaveAttribute("open", "");
    await expect(thumb(page, 1)).toBeFocused();
  });

  test("a group of one image has no previous / next buttons", async ({ page }) => {
    await load(page, "image-preview", true, "states.html");
    await page.locator('[data-at-preview="proof"]').click();
    await expect(count(page)).toBeHidden();
    await expect(dlg(page).getByRole("button", { name: "Ảnh trước" })).toBeHidden();
    await expect(dlg(page).getByRole("button", { name: "Ảnh sau" })).toBeHidden();
  });

  test("a broken image shows Không tải được ảnh with a link to the original; the next image clears it (review focus 3)", async ({ page }) => {
    await load(page, "image-preview");
    await thumb(page, 3).evaluate((a) => a.setAttribute("href", "/adtrue-ui/examples/image-preview/assets/missing.png"));
    await thumb(page, 3).click();
    const err = dlg(page).locator(".at-image-preview__error");
    await expect(err).toBeVisible();
    await expect(err).toContainText("Không tải được ảnh");
    await expect(err.getByRole("link", { name: "Mở ảnh gốc" })).toHaveAttribute("href", /missing\.png$/);
    await expect(dlg(page).locator(".at-image-preview__image")).toBeHidden();
    await page.keyboard.press("ArrowRight");
    await expect(count(page)).toHaveText("5 / 8");
    await expect(err).toBeHidden();
    await expect(dlg(page).locator(".at-image-preview__image")).toBeVisible();
  });

  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: dark backdrop; text and buttons on it pass AA`, async ({ page }) => {
      await load(page, "image-preview", true, "basic.html", theme);
      await thumb(page, 1).click();
      for (const sel of [".at-image-preview__count", ".at-image-preview figcaption", '.at-image-preview button[aria-label="Đóng"]', '.at-image-preview button[aria-label="Ảnh sau"]']) {
        const c = await colors(page, sel);
        expect(contrastRatio(c.fg, c.bg), `${sel}: ${c.fg} on ${c.bg}`).toBeGreaterThanOrEqual(4.5);
        // Dark backdrop in both themes: its luminance stays low.
        expect(contrastRatio(c.bg, "#000000"), `${sel} bg ${c.bg}`).toBeLessThan(2);
      }
    });
  }
});

test.describe("event calendar", () => {
  const td = (page: Page, date: string) => page.locator(`.at-event-calendar__grid td:has(> time[datetime="${date}"])`).first();
  test("weeks start on Monday; only weeks of the month; today is aria-current", async ({ page }) => {
    await load(page, "event-calendar");
    await expect(page.locator(".at-event-calendar__grid thead th").first()).toHaveText("T2");
    await expect(page.locator('time[datetime="2026-12-28"]')).toHaveCount(1);
    await expect(page.locator('time[datetime="2026-12-27"]')).toHaveCount(0);
    await expect(page.locator('time[datetime="2027-02-01"]')).toHaveCount(0);
    await expect(td(page, "2027-01-15")).toHaveAttribute("aria-current", "date");
  });
  test("a day with 5 events shows 3 and +2 sự kiện; without JS the details lists all 5", async ({ page }) => {
    await load(page, "event-calendar", false);
    const cell = td(page, "2027-01-15");
    await expect(cell.locator(":scope > .at-event-calendar__events .at-event-calendar__event")).toHaveCount(3);
    const more = cell.locator(".at-event-calendar__more");
    await expect(more.locator("summary")).toContainText("+2 sự kiện");
    await more.locator("summary").click();
    await expect(more.locator(".at-event-calendar__event")).toHaveCount(5);
    for (const a of await more.locator(".at-event-calendar__event").all()) await expect(a).toBeVisible();
  });
  test("long campaign names keep every cell of a row the same height, cut to one line", async ({ page }) => {
    await load(page, "event-calendar", true, "longtext.html");
    const rows = await page.locator(".at-event-calendar__grid tbody tr").evaluateAll((trs) => trs.map((tr) => new Set([...tr.querySelectorAll("td")].map((c) => Math.round(c.getBoundingClientRect().height))).size));
    expect(rows.every((n) => n === 1)).toBe(true);
    const ev = page.locator(".at-event-calendar__event").first();
    const h = await ev.evaluate((a) => [a.getBoundingClientRect().height, parseFloat(getComputedStyle(a).lineHeight)]);
    expect(h[0]).toBeLessThan(h[1] * 1.6);
    expect(await ev.getAttribute("title")).toBeTruthy();
  });
  test("500px: the grid becomes a list of the days that have events, each with its full date", async ({ page }) => {
    await page.setViewportSize({ width: 500, height: 900 });
    await load(page, "event-calendar");
    await expect(page.locator(".at-event-calendar__grid thead")).toBeHidden();
    const visible = await page.locator(".at-event-calendar__grid td").evaluateAll((tds) => tds.filter((c) => (c as HTMLElement).offsetParent !== null).map((c) => ({ events: c.querySelectorAll(".at-event-calendar__event").length, label: c.querySelector(".at-event-calendar__day-label") as HTMLElement | null })).map((c) => ({ events: c.events, label: c.label && c.label.offsetParent !== null ? c.label.textContent : null })));
    expect(visible.length).toBeGreaterThan(0);
    expect(visible.every((c) => c.events > 0 && c.label)).toBe(true);
    expect(visible.map((c) => c.label)).toContain("Thứ Sáu, 15/01/2027");
  });
  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: the 8 color dots reach 3:1 on the cell`, async ({ page }) => {
      await load(page, "event-calendar", true, "basic.html", theme);
      const pairs = await page.locator(".at-event-calendar__event[data-color]").evaluateAll((as) => {
        const ctx = document.createElement("canvas").getContext("2d")!;
        const hex = (c: string) => {
          ctx.fillStyle = "#000";
          ctx.fillStyle = c;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
          return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
        };
        const seen = new Map<string, [string, string]>();
        for (const a of as) {
          const c = a.getAttribute("data-color")!;
          if (seen.has(c) || a.closest("[data-outside], .at-event-calendar__more")) continue;
          seen.set(c, [hex(getComputedStyle(a, "::before").backgroundColor), hex(getComputedStyle(a.closest("td")!).backgroundColor)]);
        }
        return [...seen.entries()];
      });
      expect(pairs.map(([c]) => c).sort()).toEqual(["1", "2", "3", "4", "5", "6", "7", "8"]);
      for (const [c, [dot, bg]] of pairs) expect(contrastRatio(dot, bg), `color ${c}: ${dot} on ${bg}`).toBeGreaterThanOrEqual(3);
    });
  }
});
