import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

// AdTRUE Cloud feedback batch 3, group E (spec 2026-12-15-cloud-feedback-batch3e-design.md).

const open = async (page: Page, component: string, file: string, width = 1280, js = false, theme: "light" | "dark" = "light") => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(harnessUrl(component, file, { js, theme }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const css = (page: Page, sel: string, prop: string) => page.locator(sel).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);
const token = (page: Page, name: string, prop = "color") =>
  page.evaluate(
    ([n, p]) => {
      const s = document.createElement("span");
      s.style.setProperty(p, `var(${n})`);
      document.body.append(s);
      const c = getComputedStyle(s).getPropertyValue(p);
      s.remove();
      return c;
    },
    [name, prop],
  );
const inject = (page: Page, sel: string, html: string) => page.locator(sel).first().evaluate((e, h) => e.insertAdjacentHTML("beforeend", h), html);
const box = async (page: Page, sel: string) => (await page.locator(sel).first().boundingBox())!;

const CRUMB = '<nav class="at-breadcrumb" aria-label="Đường dẫn"><ol class="at-breadcrumb__list"><li class="at-breadcrumb__item"><a class="at-breadcrumb__link" href="#">Thiết bị</a></li><li class="at-breadcrumb__item"><span class="at-breadcrumb__current" aria-current="page">LED 01</span></li></ol></nav>';
const HEADER = '<div class="at-page-header"><div class="at-page-header__main"><h1 class="at-page-header__title">Màn hình</h1></div></div>';
const TABS = '<div class="at-tabs"><nav class="at-tabs__list" aria-label="Phần"><a class="at-tabs__tab" href="#" aria-current="page">Chung</a><a class="at-tabs__tab" href="#">Lịch</a></nav></div>';
const TABS_PANEL = '<div class="at-tabs" id="tp"><div class="at-tabs__list" role="tablist" aria-label="Phần"><button class="at-tabs__tab" role="tab" aria-selected="true" type="button">Chung</button></div><div class="at-tabs__panel" role="tabpanel">Nội dung</div></div>';
const PAGER = '<nav class="at-pagination" aria-label="Phân trang"><span class="at-pagination__summary">1–20 / 80</span></nav>';
const FIELD = (id: string) => `<div class="at-field" id="${id}"><label class="at-field__label" for="${id}-i">Tên</label><input class="at-input" id="${id}-i"></div>`;

test.describe("stack and grid gaps are the only space (71, 72)", () => {
  test("page parts in a stack drop their outer margins", async ({ page }) => {
    await open(page, "table", "basic.html");
    await inject(page, "main", `<div class="at-stack at-stack--gap-4" id="s">${CRUMB}${HEADER}${TABS}${PAGER}</div>`);
    for (const sel of ["#s > .at-breadcrumb", "#s > .at-page-header", "#s > .at-tabs", "#s > .at-pagination"]) {
      expect(await css(page, sel, "margin-top"), sel).toBe("0px");
      expect(await css(page, sel, "margin-bottom"), sel).toBe("0px");
    }
    expect(await css(page, "#s .at-tabs__list", "margin-bottom")).toBe("0px");
    const h = await box(page, "#s > .at-page-header");
    const t = await box(page, "#s > .at-tabs");
    expect(Math.round(t.y - (h.y + h.height))).toBe(16);
  });

  test("fields in a stack or grid are one gap apart, Drupal wrappers included", async ({ page }) => {
    await open(page, "table", "basic.html");
    await inject(page, "main", `<div class="at-stack at-stack--gap-4" id="s">${FIELD("f1")}${FIELD("f2")}<div class="form-item">${FIELD("f3")}</div></div>`);
    const f1 = await box(page, "#f1");
    const f2 = await box(page, "#f2");
    const f3 = await box(page, "#f3");
    expect(Math.round(f2.y - (f1.y + f1.height))).toBe(16);
    expect(Math.round(f3.y - (f2.y + f2.height))).toBe(16);
    expect(await css(page, "#f3", "margin-bottom")).toBe("0px");
    await inject(page, "main", `<div class="at-grid at-grid--cols-2">${FIELD("g1")}${FIELD("g2")}</div>`);
    expect(await css(page, "#g1", "margin-bottom")).toBe("0px");
  });

  test("outside a stack the margins stay, and tabs keep space above their panel", async ({ page }) => {
    await open(page, "table", "basic.html");
    await inject(page, "main", `${HEADER.replace("at-page-header\"", "at-page-header\" id=\"ph\"")}<div class="at-stack at-stack--gap-4">${TABS_PANEL}</div>`);
    expect(await css(page, "#ph", "margin-bottom")).toBe("24px");
    expect(await css(page, "#tp .at-tabs__list", "margin-bottom")).toBe("16px");
  });
});

test.describe("start-aligned pagination (73)", () => {
  for (const width of [1280, 375]) {
    test(`keeps to the left at ${width}px`, async ({ page }) => {
      await open(page, "pagination", "start.html", width);
      // The minified CSS may spell flex-start as flow-start: check the geometry.
      const nav = await box(page, ".at-pagination");
      expect(Math.round((await box(page, ".at-pagination__prev")).x - nav.x)).toBe(0);
      const next = await box(page, ".at-pagination__next");
      expect(next.x + next.width).toBeLessThanOrEqual(width - 56);
    });
  }
});

const RADIOS = '<div role="radiogroup" aria-label="Kiểu" id="rg">' + ["Ảnh", "Video", "Web"].map((l, i) => `<label class="at-radio"><input class="at-radio__input" type="radio" name="kind" value="${i}"><span class="at-radio__box"></span><span class="at-radio__label">${l}</span></label>`).join("") + "</div>";

test.describe("an unchecked radio group draws empty boxes (74)", () => {
  for (const theme of ["light", "dark"] as const) {
    test(theme, async ({ page }) => {
      await open(page, "radio", "basic.html", 1280, false, theme);
      await inject(page, "main", RADIOS);
      const surface = await token(page, "--at-color-surface", "background-color");
      const boxes = await page.locator("#rg .at-radio__box").evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor));
      expect(boxes).toEqual([surface, surface, surface]);
    });
  }
});

test.describe("at-table__sub can be a row stack (75)", () => {
  test("stack display wins, a plain sub stays block", async ({ page }) => {
    await open(page, "table", "basic.html");
    await inject(page, ".at-table tbody td", '<span class="at-table__sub at-stack at-stack--row at-stack--gap-2" id="ss"><span>Hà Nội</span><span>App 3.2</span></span><span class="at-table__sub" id="plain">x</span>');
    expect(await css(page, "#ss", "display")).toBe("flex");
    const [a, b] = await page.locator("#ss > span").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(a).toBe(b);
    expect(await css(page, "#plain", "display")).toBe("block");
  });
});

const RANGE = '<fieldset class="at-daterange" data-at-daterange id="dr"><legend class="at-daterange__legend">Khoảng ngày</legend><label class="at-daterange__label" for="dr-from">Từ</label><input class="at-input at-daterange__from" id="dr-from" type="date" name="from"><label class="at-daterange__label" for="dr-to">Đến</label><input class="at-input at-daterange__to" id="dr-to" type="date" name="to"></fieldset>';
const initIn = (page: Page, sel: string) => page.locator(sel).first().evaluate((e) => (window as unknown as { AdtrueUI: { init: (n: Node) => void } }).AdtrueUI.init(e));
const onTop = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((e) => {
    const r = e.getBoundingClientRect();
    return !!document.elementFromPoint(r.left + 8, r.top + 8)?.closest(":is(.at-daterange__popover, .at-menu__content, dialog)") && e.contains(document.elementFromPoint(r.left + 8, r.top + 8));
  });

test.describe("the range calendar opens from the field and nothing covers it (77)", () => {
  test("calendar starts at the field's left edge, above the sidebar", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 1280, true);
    await page.locator(".at-shell__main").evaluate((m, h) => m.insertAdjacentHTML("afterbegin", `<div style="width:600px">${h}</div>`), RANGE);
    await initIn(page, "#dr");
    await page.locator("#dr .at-daterange__toggle").click();
    const pop = page.locator("#dr .at-daterange__popover");
    await expect(pop).toBeVisible();
    await expect(pop).toHaveAttribute("data-at-placed", "");
    const f = await box(page, "#dr");
    // autoUpdate may place it again once layout settles: wait for the final position, not the first frame.
    await expect.poll(async () => (await box(page, "#dr .at-daterange__popover")).x).toBeGreaterThanOrEqual(f.x - 1);
    expect(await onTop(page, "#dr .at-daterange__popover")).toBe(true);
  });

  test("no frame shows the calendar anywhere but under the field", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 1280, true);
    await page.locator(".at-shell__main").evaluate((m, h) => m.insertAdjacentHTML("afterbegin", `<div style="width:600px">${h}</div>`), RANGE);
    await initIn(page, "#dr");
    await page.evaluate(() => {
      const w = window as unknown as { frames: string[] };
      w.frames = [];
      const pop = document.querySelector<HTMLElement>("#dr .at-daterange__popover")!;
      const field = document.querySelector("#dr")!;
      let n = 0;
      const tick = () => {
        if (!pop.hidden && getComputedStyle(pop).opacity !== "0") {
          const x = pop.getBoundingClientRect().x, fx = field.getBoundingClientRect().x;
          if (x < fx - 1) w.frames.push(`frame ${n}: x=${Math.round(x)}, field x=${Math.round(fx)}`);
        }
        if (n++ < 30) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.locator("#dr .at-daterange__toggle").click();
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => (window as unknown as { frames: string[] }).frames)).toEqual([]);
  });

  test("a topbar menu covers a sticky table header; a modal dialog covers the menu", async ({ page }) => {
    await open(page, "table", "sticky-first-col.html", 1024, true);
    await page.locator("thead th").first().evaluate((th) => th.insertAdjacentHTML("afterbegin", '<details class="at-menu" data-at-menu id="m"><summary class="at-menu__trigger at-icon-btn" aria-haspopup="menu" aria-label="Thao tác">⋮</summary><div class="at-menu__content" role="menu" aria-label="Thao tác"><a class="at-menu__item" role="menuitem" href="#">Sửa</a><a class="at-menu__item" role="menuitem" href="#">Xoá</a></div></details>'));
    await initIn(page, "#m");
    await page.locator("#m summary").click();
    await expect(page.locator("#m .at-menu__content")).toHaveAttribute("data-at-placed", "");
    expect(await onTop(page, "#m .at-menu__content")).toBe(true);
    const z = await page.evaluate(() => {
      const d = document.createElement("dialog");
      d.className = "at-dialog";
      d.textContent = "x";
      document.body.append(d);
      d.showModal();
      const r = document.querySelector("#m .at-menu__content")!.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + 8, r.top + 8);
      return !hit?.closest(".at-menu__content");
    });
    expect(z).toBe(true);
  });
});

const LONG_MENU = `<details class="at-menu at-menu--end" data-at-menu id="rm"><summary class="at-menu__trigger at-icon-btn" aria-haspopup="menu" aria-label="Thao tác">⋮</summary><div class="at-menu__content" role="menu" aria-label="Thao tác">${Array.from({ length: 10 }, (_, i) => `<a class="at-menu__item" role="menuitem" href="#">Thao tác ${i + 1}</a>`).join("")}</div></details>`;

test.describe("opening a row menu never grows the scroll area (79)", () => {
  test("with JS the content waits, out of flow, for its position", async ({ page }) => {
    await open(page, "table", "sticky-last-col.html", 1024, true);
    await page.locator(".at-table tbody tr:last-child > :last-child").evaluate((c, m) => (c.innerHTML = m), LONG_MENU);
    await initIn(page, "#rm");
    const wrap = page.locator(".at-table-wrap").first();
    const before = await wrap.evaluate((w) => w.scrollHeight);
    await wrap.evaluate((w) => {
      const win = window as unknown as { maxH: number; stopH: boolean };
      win.maxH = w.scrollHeight;
      const tick = () => {
        win.maxH = Math.max(win.maxH, w.scrollHeight);
        if (!win.stopH) requestAnimationFrame(tick);
      };
      new ResizeObserver(() => (win.maxH = Math.max(win.maxH, w.scrollHeight))).observe(w.querySelector("table")!);
      requestAnimationFrame(tick);
      // Open the way a click does, measuring in the same task before any toggle event has run.
      (document.querySelector("#rm") as HTMLDetailsElement).open = true;
      win.maxH = Math.max(win.maxH, w.scrollHeight);
    });
    await expect(page.locator("#rm .at-menu__content")).toHaveAttribute("data-at-placed", "");
    await page.waitForTimeout(100);
    const max = await page.evaluate(() => {
      const win = window as unknown as { maxH: number; stopH: boolean };
      win.stopH = true;
      return win.maxH;
    });
    expect(max).toBe(before);
    await expect(page.locator("#rm .at-menu__item").last()).toBeVisible();
  });

  test("without JS an open menu shows at once, in flow", async ({ page }) => {
    await open(page, "table", "sticky-last-col.html", 1024, false);
    await page.locator(".at-table tbody tr:first-child > :last-child").evaluate((c, m) => (c.innerHTML = m), LONG_MENU);
    await page.locator("#rm summary").click();
    expect(await css(page, "#rm .at-menu__content", "position")).toBe("absolute");
    expect(await css(page, "#rm .at-menu__content", "visibility")).toBe("visible");
  });
});

// ---- E-b: new components ----

const lum = (c: string) => {
  const [r, g, b] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
/** Background behind an element: its own, or the first opaque ancestor's. */
const bgOf = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((e) => {
    for (let n: Element | null = e; n; n = n.parentElement) {
      const c = getComputedStyle(n).backgroundColor;
      if (c && c !== "transparent" && !c.endsWith(", 0)")) return c;
    }
    return "rgb(255, 255, 255)";
  });

test.describe("quick filter", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`items, counts and tones (${theme})`, async ({ page }) => {
      await open(page, "quick-filter", "basic.html", 1280, false, theme);
      const item = ".at-quick-filter__item:not([aria-current])";
      expect(await css(page, item, "min-height")).toBe("36px");
      expect(await css(page, item, "border-top-left-radius")).toBe("9999px");
      expect(await css(page, item, "font-weight")).toBe("600");
      expect(await css(page, item, "background-color")).toBe(await token(page, "--at-color-surface", "background-color"));
      expect(await css(page, item, "border-top-color")).toBe(await token(page, "--at-color-border-strong"));
      const cur = ".at-quick-filter__item[aria-current]";
      expect(await css(page, cur, "background-color")).toBe(await token(page, "--at-color-primary", "background-color"));
      expect(await css(page, cur, "color")).toBe(await token(page, "--at-color-text-on-primary"));
      expect(await css(page, `${cur} .at-quick-filter__count`, "background-color")).toBe(await token(page, "--at-color-surface", "background-color"));
      expect(await css(page, `${cur} .at-quick-filter__count`, "color")).toBe(await token(page, "--at-color-primary"));
      const count = ".at-quick-filter__item--danger:not([aria-current]) .at-quick-filter__count";
      expect(await css(page, count, "height")).toBe("24px");
      expect(await css(page, count, "font-variant-numeric")).toContain("tabular-nums");
      expect(await css(page, count, "background-color")).toBe(await token(page, "--at-color-danger-light", "background-color"));
      expect(await css(page, count, "color")).toBe(await token(page, "--at-color-danger-light-text"));
      const empty = ".at-quick-filter__item--empty";
      expect(await css(page, empty, "border-top-style")).toBe("dashed");
      expect(ratio(await css(page, empty, "border-top-color"), await bgOf(page, ".at-quick-filter"))).toBeGreaterThanOrEqual(3);
      // Every text on its own background: items and counts.
      for (const sel of [item, cur, empty, `${cur} .at-quick-filter__count`, count, ".at-quick-filter__item--warning:not([aria-current]) .at-quick-filter__count", `${empty} .at-quick-filter__count`]) {
        expect(ratio(await css(page, sel, "color"), await bgOf(page, sel)), sel).toBeGreaterThanOrEqual(4.5);
      }
      expect(await css(page, cur, "background-image")).toBe("none");
    });
  }

  test("the selected item's count keeps its own colours over a tone", async ({ page }) => {
    await open(page, "quick-filter", "states.html");
    const sel = '.at-quick-filter__item--danger[aria-pressed="true"] .at-quick-filter__count';
    expect(await css(page, sel, "color")).toBe(await token(page, "--at-color-primary"));
    expect(await css(page, '.at-quick-filter--sm .at-quick-filter__item', "min-height")).toBe("32px");
  });

  // Since 1.18 (feedback 85) phones get one swipeable row by default; --wrap keeps the wrapping row.
  test("--wrap wraps on a phone: no sideways overflow, no scrollbar", async ({ page }) => {
    await open(page, "quick-filter", "basic.html", 375);
    expect(await page.locator(".at-quick-filter__item").count()).toBeGreaterThanOrEqual(8);
    await page.locator(".at-quick-filter").first().evaluate((e) => e.classList.add("at-quick-filter--wrap"));
    expect(await css(page, ".at-quick-filter__list", "flex-wrap")).toBe("wrap");
    expect(await css(page, ".at-quick-filter__list", "overflow-x")).toBe("visible");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(await css(page, ".at-quick-filter__item", "min-height")).toBe("44px");
  });

  test("scroll variant: one swipeable row, no gradient, selected item in view", async ({ page }) => {
    await open(page, "quick-filter", "scroll.html", 375, true);
    const list = ".at-quick-filter__list";
    expect(await css(page, list, "flex-wrap")).toBe("nowrap");
    expect(await css(page, list, "scrollbar-width")).toBe("none");
    expect(await css(page, list, "mask-image")).toBe("none");
    expect(await css(page, list, "background-image")).toBe("none");
    const l = await box(page, list);
    const c = await box(page, `${list} [aria-current]`);
    expect(c.x).toBeGreaterThanOrEqual(l.x - 1);
    expect(c.x + c.width).toBeLessThanOrEqual(l.x + l.width + 1);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.setViewportSize({ width: 1280, height: 800 });
    expect(await css(page, list, "flex-wrap")).toBe("wrap");
  });

  test("more menu: keyboard opens it; it shows as selected when it holds the current filter", async ({ page }) => {
    await open(page, "quick-filter", "more.html", 1280, true);
    const summary = page.locator(".at-quick-filter__more > summary");
    expect(await css(page, ".at-quick-filter__more > summary", "background-color")).toBe(await token(page, "--at-color-primary", "background-color"));
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".at-quick-filter__more .at-menu__item").first()).toBeVisible();
  });

  test("button form: one pressed at a time, at:change carries the value", async ({ page }) => {
    await open(page, "quick-filter", "states.html", 1280, true);
    await page.evaluate(() => document.addEventListener("at:change", (e) => ((window as unknown as { got: unknown }).got = (e as CustomEvent).detail)));
    const items = page.locator('.at-quick-filter[role="group"]').first().locator("button.at-quick-filter__item");
    await items.nth(1).click();
    expect(await items.evaluateAll((els) => els.map((e) => e.getAttribute("aria-pressed")))).toEqual(["false", "true", ...Array((await items.count()) - 2).fill("false")]);
    expect(await page.evaluate(() => (window as unknown as { got: unknown }).got)).toEqual({ value: await items.nth(1).getAttribute("data-value") });
  });
});

test.describe("section nav (76)", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`desktop: sticky column, current link marked by more than colour (${theme})`, async ({ page }) => {
      await open(page, "section-nav", "basic.html", 1280, false, theme);
      expect(await css(page, ".at-section-nav", "position")).toBe("sticky");
      expect(await css(page, ".at-section-nav", "flex-direction")).toBe("column");
      expect(Number.parseFloat(await css(page, ".at-section-nav__link", "min-height"))).toBeGreaterThanOrEqual(36);
      const cur = '.at-section-nav__link[aria-current="true"]';
      expect(await css(page, cur, "background-color")).toBe(await token(page, "--at-color-primary-light", "background-color"));
      expect(await css(page, cur, "color")).toBe(await token(page, "--at-color-primary-light-text"));
      expect(await css(page, cur, "box-shadow")).toMatch(/\) 2px 0px 0px 0px inset/);
      for (const sel of [cur, '.at-section-nav__link:not([aria-current])']) {
        expect(ratio(await css(page, sel, "color"), await bgOf(page, sel)), sel).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  test("phone: one row above the form, not sticky, no page overflow", async ({ page }) => {
    await open(page, "section-nav", "states.html", 375);
    expect(await css(page, ".at-section-nav", "flex-direction")).toBe("row");
    expect(await css(page, ".at-section-nav", "position")).not.toBe("sticky");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(Number.parseFloat(await css(page, ".at-section-nav__link", "min-height"))).toBeGreaterThanOrEqual(44);
  });

  test("with JS: the section at the top is current; a click on the last short section sticks", async ({ page }) => {
    await open(page, "section-nav", "states.html", 1280, true);
    // The locked link at the end (state-debt §5) has no href and is never current.
    const links = page.locator('.at-section-nav__link[href]');
    const current = () => links.evaluateAll((els) => els.map((e) => e.getAttribute("aria-current")));
    await page.locator("#sn-display").evaluate((e) => e.scrollIntoView({ block: "start" }));
    await expect.poll(current).toEqual([null, null, "true", null, null, null]);
    await links.last().click();
    await expect.poll(current).toEqual([null, null, null, null, null, "true"]);
    await page.waitForTimeout(300);
    expect(await current()).toEqual([null, null, null, null, null, "true"]);
  });

  test("without JS: anchors still move, nothing is marked unless the markup says so", async ({ page }) => {
    await open(page, "section-nav", "states.html", 1280, false);
    expect(await page.locator('.at-section-nav__link[aria-current]').count()).toBe(0);
    await page.locator(".at-section-nav__link").nth(2).click();
    expect(await page.evaluate(() => location.hash)).toBe("#sn-display");
  });
});

const pseudo = (page: Page, sel: string, which: "::before" | "::after", prop: string) =>
  page.locator(sel).first().evaluate((e, [w, p]) => getComputedStyle(e, w).getPropertyValue(p), [which, prop] as const);

test.describe("swatch picker (78)", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`round 32px swatches, checked one ringed and ticked (${theme})`, async ({ page }) => {
      await open(page, "swatch", "basic.html", 1280, false, theme);
      const item = ".at-swatch__item";
      expect(await pseudo(page, item, "::before", "width")).toBe("32px");
      expect(await pseudo(page, item, "::before", "border-top-left-radius")).toBe("9999px");
      expect(await pseudo(page, item, "::before", "background-color")).toBe(await token(page, "--at-color-category-1", "background-color"));
      const on = ".at-swatch__item:has(.at-swatch__input:checked)";
      const off = ".at-swatch__item:not(:has(.at-swatch__input:checked))";
      expect(await pseudo(page, on, "::before", "outline-width")).toBe("2px");
      expect(await pseudo(page, on, "::before", "outline-offset")).toBe("2px");
      expect(await pseudo(page, on, "::before", "outline-color")).toBe(await token(page, "--at-color-text"));
      expect(await pseudo(page, on, "::after", "display")).not.toBe("none");
      expect(await pseudo(page, off, "::after", "display")).toBe("none");
      expect(ratio(await pseudo(page, on, "::before", "outline-color"), await bgOf(page, ".at-swatch"))).toBeGreaterThanOrEqual(3);
      // The tick on every colour.
      const tick = await pseudo(page, on, "::after", "border-right-color");
      const colours = await page.locator(item).evaluateAll((els) => els.map((e) => getComputedStyle(e, "::before").backgroundColor));
      expect(colours.length).toBe(8);
      for (const c of colours) expect(ratio(tick, c), c).toBeGreaterThanOrEqual(3);
    });
  }

  test("named for screen readers, keyboard moves the choice, focus is visible", async ({ page }) => {
    await open(page, "swatch", "basic.html");
    await expect(page.getByRole("radio", { name: "Tím" })).toBeChecked();
    expect(await css(page, ".at-swatch:not(.at-swatch--labelled) .at-swatch__label", "width")).toBe("1px");
    await page.getByRole("radio", { name: "Tím" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Xanh dương" })).toBeChecked();
    expect(await css(page, ".at-swatch__item:has(:focus-visible)", "outline-style")).toBe("solid");
  });

  test("44px touch target on phones; labelled variant shows names", async ({ page }) => {
    await open(page, "swatch", "labelled.html", 375);
    const b = await box(page, ".at-swatch__item");
    expect(b.height).toBeGreaterThanOrEqual(44);
    expect(b.width).toBeGreaterThanOrEqual(44);
    expect(Number.parseFloat(await css(page, ".at-swatch--labelled .at-swatch__label", "width"))).toBeGreaterThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });

  test("disabled and required-with-error states", async ({ page }) => {
    await open(page, "swatch", "states.html");
    expect(await css(page, ".at-swatch__item:has(:disabled)", "cursor")).toBe("not-allowed");
    const describedBy = await page.locator(".at-swatch[aria-describedby]").getAttribute("aria-describedby");
    await expect(page.locator(`#${describedBy}`)).toHaveClass(/at-field__error/);
  });
});

// ---- F: AdTRUE Cloud feedback items 80, 82 ----

test.describe("a click on a picker's label focuses the field and never reopens the calendar (80)", () => {
  test("date picker: open, click the label: closed, field focused", async ({ page }) => {
    await open(page, "date-picker", "basic.html", 1280, true);
    const pop = page.locator(".at-datepicker__popover").first();
    await page.locator("#dp-1").click();
    await expect(pop).toBeVisible();
    await page.locator('label[for="dp-1"]').click();
    await page.waitForTimeout(100);
    await expect(pop).toBeHidden();
    await expect(page.locator("#dp-1")).toBeFocused();
  });

  test("date picker: closed, click the label: stays closed, field focused", async ({ page }) => {
    await open(page, "date-picker", "basic.html", 1280, true);
    await page.locator('label[for="dp-1"]').click();
    await page.waitForTimeout(100);
    await expect(page.locator(".at-datepicker__popover").first()).toBeHidden();
    await expect(page.locator("#dp-1")).toBeFocused();
    // A click in the field itself still opens it.
    await page.locator("#dp-1").click();
    await expect(page.locator(".at-datepicker__popover").first()).toBeVisible();
  });
});

test("time picker: a click on the label focuses the field without opening the list (80)", async ({ page }) => {
  await open(page, "time-picker", "basic.html", 1280, true);
  await page.locator('label[for="tp-1"]').click();
  await page.waitForTimeout(100);
  await expect(page.locator('.at-timepicker [role="listbox"]').first()).toBeHidden();
  await expect(page.locator("#tp-1")).toBeFocused();
  await page.locator("#tp-1").click();
  await expect(page.locator('.at-timepicker [role="listbox"]').first()).toBeVisible();
});

test("sidebar scrollbars are drawn on the sidebar navy, not the browser's light track", async ({ page }) => {
  await open(page, "sidebar", "basic.html", 1280);
  const r = await page.locator(".at-sidebar").first().evaluate((el) => {
    const bg = getComputedStyle(el).backgroundColor;
    const nav = el.querySelector(".at-sidebar__nav") ?? el;
    return { bg, own: getComputedStyle(el).scrollbarColor, nav: getComputedStyle(nav).scrollbarColor };
  });
  for (const v of [r.own, r.nav]) {
    expect(v).not.toBe("auto");
    expect(v.endsWith(r.bg)).toBe(true);
  }
});
