import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

/** Sizes and variants of the Mantine-style 1.0, measured on small snippets styled by the built adtrue.css (light, 1280px). */
// SIZES_CSS: measure another build (e.g. the pre-1.0 baseline, to see these tests fail on the old look).
const css = readFileSync(process.env.SIZES_CSS ?? join(import.meta.dirname, "..", "..", "packages", "css", "dist", "adtrue.css"), "utf8");
test.beforeEach(({}, info) => test.skip(info.project.name !== "light", "measured once, in light mode"));

async function render(page: Page, html: string) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.setContent(`<!doctype html><html lang="vi"><head><style>${css}</style></head><body class="at-root"><main>${html}</main><div id="probe"></div></body></html>`);
}
const box = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { height: Math.round(r.height), width: Math.round(r.width), radius: s.borderTopLeftRadius, fontSize: s.fontSize, fontWeight: s.fontWeight, paddingInline: s.paddingLeft, paddingBlock: s.paddingTop, background: s.backgroundColor, color: s.color, shadow: s.boxShadow };
  });
/** Computed value of a token, read through a probe element. */
const token = (page: Page, prop: string, value: string) =>
  page.evaluate(([p, v]) => {
    const el = document.getElementById("probe")!;
    el.style.setProperty(p, v);
    return getComputedStyle(el).getPropertyValue(p);
  }, [prop, value]);

test("button md: 36px, radius 8px, padding 16px, control shadows", async ({ page }) => {
  await render(page, '<button class="at-btn" id="d" type="button">Lưu</button><button class="at-btn at-btn--filled" id="f" type="button">Lưu</button>');
  expect(await box(page, "#d")).toMatchObject({ height: 36, radius: "8px", paddingInline: "16px", shadow: await token(page, "box-shadow", "var(--at-shadow-control)") });
  expect((await box(page, "#f")).shadow).toBe(await token(page, "box-shadow", "var(--at-shadow-control-filled)"));
});

test("button xs/sm/lg/xl: 28/32/44/52px", async ({ page }) => {
  await render(page, ["xs", "sm", "lg", "xl"].map((s) => `<button class="at-btn at-btn--${s}" id="b-${s}" type="button">Lưu</button>`).join(""));
  const h = await Promise.all(["xs", "sm", "lg", "xl"].map(async (s) => (await box(page, `#b-${s}`)).height));
  expect(h).toEqual([28, 32, 44, 52]);
});

test("button variant × color: light danger and default filled primary", async ({ page }) => {
  await render(page, '<button class="at-btn at-btn--light at-btn--filled at-btn--danger" id="ld" type="button">Xoá</button><button class="at-btn at-btn--filled" id="fp" type="button">Lưu</button>');
  expect((await box(page, "#ld")).background).toBe(await token(page, "background-color", "var(--at-color-danger-light)"));
  expect((await box(page, "#ld")).color).toBe(await token(page, "color", "var(--at-color-danger-light-text)"));
  expect((await box(page, "#fp")).background).toBe(await token(page, "background-color", "var(--at-color-primary-filled)"));
});

test("icon-button md: 36×36px", async ({ page }) => {
  await render(page, '<button class="at-icon-btn" type="button" aria-label="Sửa"><svg class="at-icon" width="16" height="16"></svg></button>');
  expect(await box(page, ".at-icon-btn")).toMatchObject({ height: 36, width: 36, radius: "8px" });
});

test("input md: 36px, radius 8px; select md: 36px", async ({ page }) => {
  await render(page, '<input class="at-input" aria-label="x"><div class="at-select"><select class="at-select__control" aria-label="y"><option>A</option></select></div>');
  expect(await box(page, ".at-input")).toMatchObject({ height: 36, radius: "8px" });
  expect((await box(page, ".at-select__control")).height).toBe(36);
});

test("card: radius 8px, padding 20px, default --at-shadow-xs, --flat disables shadow, title 16px", async ({ page }) => {
  await render(page, '<section id="c" class="at-card" aria-label="c"><header class="at-card__header"><h2 class="at-card__title">Tiêu đề</h2></header><div class="at-card__body">x</div></section><section id="cf" class="at-card at-card--flat" aria-label="cf"><div class="at-card__body">x</div></section>');
  const c = await box(page, "#c");
  expect(c.radius).toBe("8px");
  expect(c.shadow).toBe(await token(page, "box-shadow", "var(--at-shadow-xs)"));
  expect(c.paddingInline).toBe("20px");
  expect((await box(page, "#cf")).shadow).toBe("none");
  expect((await box(page, ".at-card__title")).fontSize).toBe("16px");
});

test("card --shadow: box-shadow equals --at-shadow-sm, also with --flush", async ({ page }) => {
  await render(page, '<section id="a" class="at-card at-card--shadow" aria-label="a"><div class="at-card__body">x</div></section><section id="b" class="at-card at-card--flush at-card--shadow" aria-label="b"><div class="at-card__body">x</div></section>');
  const sm = await token(page, "box-shadow", "var(--at-shadow-sm)");
  expect((await box(page, "#a")).shadow).toBe(sm);
  expect((await box(page, "#b")).shadow).toBe(sm);
});

test("segmented: checked label keeps --at-shadow-xs", async ({ page }) => {
  await render(page, '<div class="at-segmented" role="radiogroup" aria-label="k"><label class="at-segmented__item"><input class="at-segmented__input" type="radio" name="s" checked><span class="at-segmented__label">Ngày</span></label><label class="at-segmented__item"><input class="at-segmented__input" type="radio" name="s"><span class="at-segmented__label">Tuần</span></label></div>');
  expect((await box(page, ".at-segmented__input:checked + .at-segmented__label")).shadow).toBe(await token(page, "box-shadow", "var(--at-shadow-xs)"));
});

test("badge md: pill (radius 9999px), 1px tinted border, single-line without 360px overflow", async ({ page }) => {
  await render(page, '<span class="at-badge" id="b">Mới</span>');
  expect((await box(page, "#b")).radius).toBe("9999px");
  const st = await page.locator("#b").evaluate((el) => {
    const s = getComputedStyle(el);
    return { bw: s.borderTopWidth, bc: s.borderTopColor, ws: s.whiteSpace };
  });
  expect(st.bw).toBe("1px");
  expect(st.bc).not.toBe("rgba(0, 0, 0, 0)");
  expect(st.ws).toBe("nowrap");

  await page.setViewportSize({ width: 360, height: 800 });
  await page.setContent(`<!doctype html><html lang="vi"><head><style>${css}</style></head><body class="at-root"><main style="padding:16px"><span class="at-badge" id="bl">Trạng thái rất dài liên tục không có khoảng trắng để kiểm tra tràn ngang trên điện thoại 360px</span></main></body></html>`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  expect((await box(page, "#bl")).height).toBeLessThanOrEqual(24);
});

test("table cell: font 14px, padding 12px 16px", async ({ page }) => {
  await render(page, '<table class="at-table"><thead><tr><th scope="col">A</th></tr></thead><tbody><tr><td data-label="A">x</td></tr></tbody></table>');
  expect(await box(page, ".at-table td")).toMatchObject({ fontSize: "14px", paddingBlock: "12px", paddingInline: "16px" });
});

test("form-field label: 14px, weight 500; hint 12px", async ({ page }) => {
  await render(page, '<div class="at-field"><label class="at-field__label" for="i">Tên</label><div class="at-field__control"><input class="at-input" id="i"></div><p class="at-field__hint">Gợi ý</p></div>');
  expect(await box(page, ".at-field__label")).toMatchObject({ fontSize: "14px", fontWeight: "500" });
  expect((await box(page, ".at-field__hint")).fontSize).toBe("12px");
});

test("multi-select control md: 36px, radius 8px; dropdown shadow = --at-shadow-sm", async ({ page }) => {
  await render(page, '<div class="at-multiselect"><div class="at-multiselect__control"></div><ul class="at-multiselect__listbox" role="listbox" aria-label="x"><li class="at-multiselect__option" role="option" aria-selected="false">Hà Nội</li></ul></div>');
  expect(await box(page, ".at-multiselect__control")).toMatchObject({ height: 36, radius: "8px" });
  expect((await box(page, ".at-multiselect__listbox")).shadow).toBe(await token(page, "box-shadow", "var(--at-shadow-sm)"));
});

test("combobox / time-picker / multi-select options: 36px, radius 6px", async ({ page }) => {
  await render(page, '<ul class="at-combobox__listbox" role="listbox" aria-label="a"><li class="at-combobox__option" role="option">A</li></ul><ul class="at-timepicker__list" role="listbox" aria-label="b"><li class="at-timepicker__option" role="option">08:00</li></ul><div class="at-multiselect"><ul class="at-multiselect__listbox" role="listbox" aria-label="c"><li class="at-multiselect__option" role="option" aria-selected="false">C</li></ul></div>');
  for (const sel of [".at-combobox__option", ".at-timepicker__option", ".at-multiselect__option"]) expect(await box(page, sel), sel).toMatchObject({ height: 36, radius: "6px" });
});

test("checkbox box 20px, radio 20px, switch 20×36px", async ({ page }) => {
  await render(page, '<label class="at-checkbox"><input class="at-checkbox__input" type="checkbox"><span class="at-checkbox__box"></span><span class="at-checkbox__label">A</span></label><label class="at-radio"><input class="at-radio__input" type="radio"><span class="at-radio__box"></span><span class="at-radio__label">B</span></label><label class="at-switch"><input class="at-switch__input" type="checkbox" role="switch"><span class="at-switch__track"></span><span class="at-switch__label">C</span></label>');
  expect(await box(page, ".at-checkbox__box")).toMatchObject({ height: 20, width: 20 });
  expect(await box(page, ".at-radio__box")).toMatchObject({ height: 20, width: 20 });
  expect(await box(page, ".at-switch__track")).toMatchObject({ height: 20, width: 36 });
});

test("checkbox/radio/switch sm and lg: 16 and 24px", async ({ page }) => {
  await render(page, '<label class="at-checkbox at-checkbox--sm"><input class="at-checkbox__input" type="checkbox"><span class="at-checkbox__box" id="cs"></span><span class="at-checkbox__label">A</span></label><label class="at-checkbox at-checkbox--lg"><input class="at-checkbox__input" type="checkbox"><span class="at-checkbox__box" id="cl"></span><span class="at-checkbox__label">A</span></label><label class="at-switch at-switch--lg"><input class="at-switch__input" type="checkbox" role="switch"><span class="at-switch__track" id="sl"></span><span class="at-switch__label">C</span></label>');
  expect((await box(page, "#cs")).height).toBe(16);
  expect((await box(page, "#cl")).height).toBe(24);
  expect(await box(page, "#sl")).toMatchObject({ height: 24, width: 44 });
});

test("segmented md: 36px", async ({ page }) => {
  await render(page, '<div class="at-segmented" role="radiogroup" aria-label="k"><label class="at-segmented__item"><input class="at-segmented__input" type="radio" name="s" checked><span class="at-segmented__label">Ngày</span></label><label class="at-segmented__item"><input class="at-segmented__input" type="radio" name="s"><span class="at-segmented__label">Tuần</span></label></div>');
  expect((await box(page, ".at-segmented")).height).toBe(36);
});

test("tabs pills: active tab uses --at-color-primary-light", async ({ page }) => {
  await render(page, '<div class="at-tabs at-tabs--pills"><nav class="at-tabs__list" aria-label="t"><a class="at-tabs__tab" href="#a" aria-current="page">A</a><a class="at-tabs__tab" href="#b">B</a></nav></div>');
  const active = await box(page, '.at-tabs__tab[aria-current="page"]');
  expect(active.background).toBe(await token(page, "background-color", "var(--at-color-primary-light)"));
  expect(active.color).toBe(await token(page, "color", "var(--at-color-primary-light-text)"));
  expect(active.radius).toBe("8px");
});

test("pagination sizes 28/32/36", async ({ page }) => {
  const nav = (m: string, id: string) => `<nav class="at-pagination${m}" aria-label="p"><ol class="at-pagination__list"><li><a class="at-pagination__page" id="${id}" href="#">1</a></li></ol></nav>`;
  await render(page, nav(" at-pagination--sm", "ps") + nav("", "pm") + nav(" at-pagination--lg", "pl"));
  expect([(await box(page, "#ps")).height, (await box(page, "#pm")).height, (await box(page, "#pl")).height]).toEqual([28, 32, 36]);
});

test("pagination sits at the right edge of its container by default (under tables)", async ({ page }) => {
  await render(page, '<div style="width:800px"><nav class="at-pagination" aria-label="p"><ol class="at-pagination__list"><li><a class="at-pagination__page" href="#">1</a></li><li><a class="at-pagination__page" href="#">2</a></li></ol></nav></div>');
  const [nav, list] = await Promise.all([".at-pagination", ".at-pagination__list"].map((s) => page.locator(s).evaluate((el) => el.getBoundingClientRect().toJSON())));
  expect(nav.width).toBe(800);
  expect(Math.round(list.right)).toBe(Math.round(nav.right));
  expect(list.left).toBeGreaterThan(nav.left + 600);
});

test("topbar height 56px; sidebar item ≥ 36px with radius 8px and 3px active accent bar", async ({ page }) => {
  await render(page, '<header class="at-topbar"><span class="at-topbar__title">ATT</span></header><aside class="at-sidebar" aria-label="m"><nav class="at-sidebar__nav" aria-label="n"><a class="at-sidebar__item" href="#" aria-current="page"><span class="at-sidebar__label">Màn hình</span></a></nav></aside>');
  expect((await box(page, ".at-topbar")).height).toBe(56);
  const item = await box(page, ".at-sidebar__item");
  expect(item.height).toBeGreaterThanOrEqual(36);
  expect(item.radius).toBe("8px");
  const bar = await page.locator('.at-sidebar__item[aria-current="page"]').evaluate((el) => {
    const s = getComputedStyle(el, "::before");
    return { width: s.width, bg: s.backgroundColor };
  });
  expect(bar.width).toBe("3px");
  expect(bar.bg).toBe(await token(page, "background-color", "var(--at-color-sidebar-accent)"));
});

test("alert light danger: background --at-color-danger-light, text --at-color-danger-light-text, 1px tinted border; filled uses on-filled", async ({ page }) => {
  await render(page, '<div class="at-alert at-alert--danger" role="alert" id="al"><div class="at-alert__body"><p class="at-alert__text">Lỗi</p></div></div><div class="at-alert at-alert--filled at-alert--success" role="status" id="af"><div class="at-alert__body"><p class="at-alert__text">Xong</p></div></div><label class="at-chip at-chip--light"><input class="at-chip__input" type="checkbox" checked><span class="at-chip__label" id="ch">Lọc</span></label><div class="at-notification" id="nt"><div class="at-notification__body"><p class="at-notification__title">Thông báo</p></div></div>');
  const a = await box(page, "#al");
  expect(a.background).toBe(await token(page, "background-color", "var(--at-color-danger-light)"));
  expect(a.color).toBe(await token(page, "color", "var(--at-color-danger-light-text)"));
  expect(await page.locator("#al").evaluate((e) => getComputedStyle(e).borderTopColor)).not.toBe("rgba(0, 0, 0, 0)");
  expect(await page.locator("#ch").evaluate((e) => getComputedStyle(e).borderTopColor)).not.toBe("rgba(0, 0, 0, 0)");
  expect(await page.locator("#nt").evaluate((e) => getComputedStyle(e).borderTopColor)).toBe(await token(page, "border-top-color", "var(--at-color-border)"));
  const f = await box(page, "#af");
  expect(f.background).toBe(await token(page, "background-color", "var(--at-color-success-filled)"));
  expect(f.color).toBe(await token(page, "color", "var(--at-color-success-on-filled)"));
});

test("menu/popover/tooltip shadow = --at-shadow-md; dialog/drawer shadow = --at-shadow-xl, radius 12px; toast shadow = --at-shadow-lg", async ({ page }) => {
  await render(page, '<div class="at-menu__content" id="m"></div><div class="at-popover__content" id="p"></div><span class="at-tooltip__content" id="t">x</span><dialog class="at-dialog" id="d" aria-label="d"></dialog><div class="at-toast" id="o"></div>');
  await page.evaluate(() => (document.getElementById("d") as HTMLDialogElement).showModal());
  const md = await token(page, "box-shadow", "var(--at-shadow-md)");
  for (const id of ["#m", "#p", "#t"]) expect((await box(page, id)).shadow, id).toBe(md);
  const d = await box(page, "#d");
  expect(d.shadow).toBe(await token(page, "box-shadow", "var(--at-shadow-xl)"));
  expect(d.radius).toBe("12px");
  expect((await box(page, "#o")).shadow).toBe(await token(page, "box-shadow", "var(--at-shadow-lg)"));
});

test("dropdown item height 36px", async ({ page }) => {
  await render(page, '<div class="at-menu__content" role="menu"><a class="at-menu__item" role="menuitem" href="#">Sửa</a></div>');
  expect((await box(page, ".at-menu__item")).height).toBe(36);
});

test("avatar 24/36/48", async ({ page }) => {
  await render(page, '<span class="at-avatar at-avatar--sm" id="a1">A</span><span class="at-avatar" id="a2">B</span><span class="at-avatar at-avatar--lg" id="a3">C</span>');
  expect([(await box(page, "#a1")).height, (await box(page, "#a2")).height, (await box(page, "#a3")).height]).toEqual([24, 36, 48]);
});

test("tag light primary: pill, background --at-color-primary-light", async ({ page }) => {
  await render(page, '<span class="at-tag at-tag--primary"><span class="at-tag__label">Hà Nội</span></span><span class="at-tag" id="tg"><span class="at-tag__label">Mặc định</span></span>');
  const t = await box(page, ".at-tag--primary");
  expect(t.radius).toBe("9999px");
  expect(t.background).toBe(await token(page, "background-color", "var(--at-color-primary-light)"));
  expect((await box(page, "#tg")).background).toBe(await token(page, "background-color", "var(--at-color-gray-light)"));
});

test("stat-strip: radius 8px, --at-shadow-xs", async ({ page }) => {
  await render(page, '<dl class="at-stats"><div class="at-stats__item"><dt class="at-stats__label">Màn hình</dt><dd class="at-stats__value">43</dd></div></dl>');
  const s = await box(page, ".at-stats");
  expect(s.radius).toBe("8px");
  expect(s.shadow).toBe(await token(page, "box-shadow", "var(--at-shadow-xs)"));
});

test("user message bubble: background --at-color-primary-light, radius 12px", async ({ page }) => {
  await render(page, '<div class="at-message at-message--user"><div class="at-message__body"><p>Màn hình nào offline?</p></div></div>');
  const b = await box(page, ".at-message__body");
  expect(b.background).toBe(await token(page, "background-color", "var(--at-color-primary-light)"));
  expect(b.radius).toBe("12px");
});

test("composer: radius 12px, flat, send button 36px; listbox keeps shadow sm", async ({ page }) => {
  await render(page, '<form class="at-composer" method="post" action="#"><ul class="at-composer__listbox" role="listbox" aria-label="g"><li>a</li></ul><textarea class="at-composer__input" aria-label="q"></textarea><div class="at-composer__bar"><button class="at-btn at-btn--filled at-btn--sm at-composer__send" type="submit">Gửi</button></div></form>');
  const c = await box(page, ".at-composer");
  expect(c.radius).toBe("12px");
  expect(c.shadow).toBe("none");
  expect((await box(page, ".at-composer__listbox")).shadow).toBe(await token(page, "box-shadow", "var(--at-shadow-sm)"));
  expect((await box(page, ".at-composer__send")).height).toBe(36);
});

test("suggestion chips are pills", async ({ page }) => {
  await render(page, '<ul class="at-suggestions" aria-label="g"><li><button class="at-suggestions__item" type="button">Lượt phát hôm nay</button></li></ul>');
  expect((await box(page, ".at-suggestions__item")).radius).toBe("9999px");
});

test("new inputs md: 36px", async ({ page }) => {
  await render(page, '<div class="at-number-input"><input class="at-input at-number-input__control" type="number" aria-label="n"></div><div class="at-password-input"><input class="at-input at-password-input__control" type="password" aria-label="p"></div><div class="at-pin-input" data-length="4"><input class="at-input at-pin-input__cell" aria-label="1"></div>');
  expect((await box(page, ".at-number-input__control")).height).toBe(36);
  expect((await box(page, ".at-password-input__control")).height).toBe(36);
  expect(await box(page, ".at-pin-input__cell")).toMatchObject({ height: 36, width: 36 });
});

test("theme-icon 28/36/44", async ({ page }) => {
  await render(page, '<span class="at-theme-icon at-theme-icon--sm" id="s"></span><span class="at-theme-icon" id="m"></span><span class="at-theme-icon at-theme-icon--lg" id="l"></span>');
  for (const [id, px] of [["s", 28], ["m", 36], ["l", 44]] as const) expect(await box(page, `#${id}`)).toMatchObject({ height: px, width: px, radius: "8px" });
});

test("kbd md height ≥ 20px with radius 4px", async ({ page }) => {
  await render(page, '<kbd class="at-kbd">Ctrl</kbd>');
  const k = await box(page, ".at-kbd");
  expect(k.height).toBeGreaterThanOrEqual(20);
  expect(k.radius).toBe("4px");
});

test("pin cells and tags control follow the size axis", async ({ page }) => {
  await render(page, '<div class="at-pin-input at-pin-input--lg"><input class="at-input at-input--lg at-pin-input__cell" aria-label="1"></div><div class="at-tags-input at-tags-input--sm"><div class="at-tags-input__control"><input class="at-tags-input__entry" aria-label="t"></div></div>');
  expect(await box(page, ".at-pin-input__cell")).toMatchObject({ height: 44, width: 44 });
  expect((await box(page, ".at-tags-input__control")).height).toBe(32);
});

test("pills tabs have no underline", async ({ page }) => {
  await render(page, '<div class="at-tabs at-tabs--pills"><nav class="at-tabs__list" aria-label="t"><a class="at-tabs__tab" href="#a" aria-current="page">A</a></nav></div>');
  expect((await box(page, ".at-tabs__list")).shadow).toBe("none");
});

test("range-slider: the value text sits above the track, not under it", async ({ page }) => {
  await render(page, '<fieldset class="at-range-slider" data-state="ready" style="--at-range-from:40%;--at-range-to:90%"><legend class="at-range-slider__legend">Khung giờ phát</legend><output class="at-range-slider__value">10 h – 22 h</output><input class="at-range-slider__input" type="range" aria-label="Từ"><input class="at-range-slider__input" type="range" aria-label="Đến"></fieldset>');
  const out = await page.locator(".at-range-slider__value").boundingBox();
  const input = await page.locator(".at-range-slider__input").first().boundingBox();
  expect(out!.y + out!.height).toBeLessThanOrEqual(input!.y + 1);
});

test("accordion animates its height (and not under reduced motion)", async ({ page }) => {
  await render(page, '<div class="at-accordion"><details class="at-accordion__item"><summary class="at-accordion__control">A</summary><div class="at-accordion__panel">Nội dung</div></details></div>');
  const transition = await page.locator(".at-accordion__item").evaluate((el) => getComputedStyle(el, "::details-content").transitionProperty);
  expect(transition).toContain("height");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const duration = await page.locator(".at-accordion__item").evaluate((el) => getComputedStyle(el, "::details-content").transitionDuration);
  expect(duration.split(",").every((d) => parseFloat(d) === 0)).toBe(true);
});

test("date-range with JS looks like one 36px field holding from – to and the calendar button", async ({ page }) => {
  await render(page, '<div style="width:600px"><fieldset class="at-daterange" data-state="ready"><legend class="at-daterange__legend">Khoảng ngày</legend><label class="at-daterange__label" for="f">Từ</label><input class="at-input at-daterange__from" id="f" value="01/12/2026"><label class="at-daterange__label" for="t">Đến</label><input class="at-input at-daterange__to" id="t" value="31/12/2026"><button class="at-icon-btn at-icon-btn--sm at-daterange__toggle" type="button" aria-label="Chọn">x</button></fieldset></div>');
  const from = (await page.locator(".at-daterange__from").boundingBox())!;
  const to = (await page.locator(".at-daterange__to").boundingBox())!;
  const toggle = (await page.locator(".at-daterange__toggle").boundingBox())!;
  expect(Math.round(from.y)).toBe(Math.round(to.y));
  expect(toggle.x).toBeGreaterThan(to.x);
  expect((await box(page, ".at-daterange__label")).width).toBeLessThanOrEqual(1);
  const frame = await page.locator(".at-daterange").evaluate((el) => {
    const s = getComputedStyle(el, "::before");
    return { border: s.borderTopWidth, radius: s.borderTopLeftRadius, height: Math.round(parseFloat(s.height)) };
  });
  expect(frame).toEqual({ border: "1px", radius: "8px", height: 36 });
  expect((await box(page, ".at-daterange__from")).height).toBeLessThanOrEqual(36);
});

const FILTER_ROW = (extra: string) =>
  `<div class="at-stack at-stack--row at-stack--gap-3 ${extra}" id="row">` +
  `<form class="at-search" role="search" aria-label="Tìm" id="s"><input class="at-search__input" type="search" aria-label="Tìm"></form>` +
  `<div class="at-field" id="f"><label class="at-field__label" for="st">Trạng thái</label><div class="at-select"><select class="at-select__control" id="st"><option>Tất cả</option></select></div></div>` +
  `</div>`;
const bottom = (page: Page, sel: string) => page.locator(sel).evaluate((el) => Math.round(el.getBoundingClientRect().bottom));

test("stack align-end: search không nhãn và select có nhãn cùng cạnh dưới", async ({ page }) => {
  await render(page, FILTER_ROW("at-stack--align-end"));
  expect(Math.abs((await bottom(page, "#s")) - (await bottom(page, "#st")))).toBeLessThanOrEqual(1);
});

test("at-field trong hàng ngang: con trực tiếp hoặc con cuối của một lớp bọc thì margin dưới 0; sâu hai lớp giữ 16px", async ({ page }) => {
  await render(page, FILTER_ROW("") +
    '<div class="at-stack at-stack--row"><form><div class="at-field" id="wrapped"><label class="at-field__label">X</label></div></form></div>' +
    '<div class="at-stack at-stack--row"><form><div><div class="at-field" id="deep"><label class="at-field__label">X</label></div></div></form></div>');
  const mb = (sel: string) => page.locator(sel).evaluate((el) => getComputedStyle(el).marginBottom);
  expect(await mb("#f")).toBe("0px");
  expect(await mb("#wrapped")).toBe("0px");
  expect(await mb("#deep")).toBe("16px");
});

const top = (page: Page, sel: string) => page.locator(sel).evaluate((el) => Math.round(el.getBoundingClientRect().top));
const HINTED_ROW = (below: string, wrap = false) =>
  `<div class="at-stack at-stack--row at-stack--align-end at-stack--gap-3" id="row">` +
  `<form class="at-search" role="search" aria-label="Tìm" id="s"><input class="at-search__input" type="search" aria-label="Tìm"></form>` +
  (wrap ? "<form>" : "") +
  `<div class="at-field"><label class="at-field__label" for="st">Trạng thái</label><div class="at-select"><select class="at-select__control" id="st"><option>Tất cả</option></select></div>${below}</div>` +
  (wrap ? "</form>" : "") +
  `</div><p id="after">Sau</p>`;

for (const [name, below] of [
  ["gợi ý", '<p class="at-field__hint" id="msg">Lọc theo trạng thái</p>'],
  ["lỗi", '<p class="at-field__error" id="msg">Không hợp lệ</p>'],
] as const) {
  test(`stack align-end: field có ${name} vẫn thẳng cạnh dưới ô nhập, dòng chữ nằm dưới và không đè nội dung sau hàng`, async ({ page }) => {
    await render(page, HINTED_ROW(below));
    expect(Math.abs((await bottom(page, "#s")) - (await bottom(page, "#st")))).toBeLessThanOrEqual(1);
    expect(await top(page, "#msg")).toBeGreaterThanOrEqual(await bottom(page, "#st"));
    expect(await top(page, "#after")).toBeGreaterThanOrEqual(await bottom(page, "#msg"));
  });
}

test("stack align-end: field bọc trong form (một lớp) vẫn thẳng cạnh dưới", async ({ page }) => {
  await render(page, HINTED_ROW("", true));
  expect(Math.abs((await bottom(page, "#s")) - (await bottom(page, "#st")))).toBeLessThanOrEqual(1);
});

test("stack align-end: lỗi đang ẩn (hidden) không giữ chỗ dưới hàng", async ({ page }) => {
  await render(page, HINTED_ROW('<p class="at-field__error" id="msg" hidden>Không hợp lệ</p>'));
  expect((await top(page, "#after")) - (await bottom(page, "#row"))).toBeLessThanOrEqual(20);
  expect(await bottom(page, "#row")).toBe(await bottom(page, "#st"));
});

test("table: standalone has --at-shadow-xs; inside flush card has no shadow/border; uppercase header; record link un-underlined until hover", async ({ page }) => {
  await render(page, '<table class="at-table" id="ts"><thead><tr><th scope="col">Màn hình</th></tr></thead><tbody><tr><td data-label="Màn hình"><a href="#a" id="lnk">LED 01</a><span class="at-table__sub">Sảnh 1</span></td><td class="at-table__actions"><a href="#v" id="act">Xem</a></td></tr></tbody></table><section class="at-card at-card--flush" aria-label="f"><table class="at-table" id="tf"><thead><tr><th scope="col">A</th></tr></thead><tbody><tr><td data-label="A">x</td></tr></tbody></table></section>');
  expect((await box(page, "#ts")).shadow).toBe(await token(page, "box-shadow", "var(--at-shadow-xs)"));
  expect((await box(page, "#tf")).shadow).toBe("none");
  expect(await page.locator("#tf").evaluate((e) => getComputedStyle(e).borderTopWidth)).toBe("0px");
  const th = await page.locator("#ts thead th").evaluate((e) => { const s = getComputedStyle(e); return { fs: s.fontSize, tt: s.textTransform }; });
  expect(th).toEqual({ fs: "12px", tt: "uppercase" });
  const lnk = page.locator("#lnk");
  expect(await lnk.evaluate((e) => getComputedStyle(e).textDecorationLine)).toBe("none");
  expect(await lnk.evaluate((e) => getComputedStyle(e).color)).toBe(await token(page, "color", "var(--at-color-text)"));
  await lnk.hover();
  expect(await lnk.evaluate((e) => getComputedStyle(e).textDecorationLine)).toBe("underline");
  expect(await lnk.evaluate((e) => getComputedStyle(e).color)).toBe(await token(page, "color", "var(--at-color-link)"));
  expect(await page.locator("#act").evaluate((e) => getComputedStyle(e).textDecorationLine)).toBe("none");
});

test("topbar search collapses to icon at 360px without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.setContent(`<!doctype html><html lang="vi"><head><style>${css}</style></head><body class="at-root"><header class="at-topbar"><a class="at-topbar__menu" href="#at-nav" aria-label="Mở menu">M</a><span class="at-topbar__crumb"><span class="at-topbar__title">Công ty ATT Việt Nam</span><span class="at-topbar__sep" aria-hidden="true">/</span><span class="at-topbar__current">Tổng quan dài để kiểm cắt gọn</span></span><span class="at-topbar__spacer"></span><a class="at-topbar__search" href="#s" aria-label="Tìm nhanh"><span class="at-topbar__search-label">Tìm nhanh</span><kbd class="at-kbd">⌘K</kbd></a><span class="at-avatar at-avatar--sm">DK</span></header></body></html>`);
  expect((await box(page, ".at-topbar")).height).toBe(56);
  expect(await page.locator(".at-topbar__search-label").evaluate((e) => getComputedStyle(e).display)).toBe("none");
  expect(await page.locator(".at-topbar__search .at-kbd").evaluate((e) => getComputedStyle(e).display)).toBe("none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("chart title is 16px and .at-chart__grid uses border stroke", async ({ page }) => {
  await render(page, '<section class="at-chart at-card" aria-labelledby="ct"><header class="at-chart__header"><h2 class="at-chart__title" id="ct">Lượt phát</h2></header><div class="at-chart__canvas" role="img" aria-label="x"><svg width="100%" height="100%"><line class="at-chart__grid" x1="0" y1="20" x2="100" y2="20"></line></svg></div></section>');
  expect((await box(page, ".at-chart__title")).fontSize).toBe("16px");
  const grid = await page.locator(".at-chart__grid").evaluate((e) => { const s = getComputedStyle(e); return { stroke: s.stroke, dash: s.strokeDasharray }; });
  expect(grid.stroke).toBe(await token(page, "color", "var(--at-color-border)"));
  expect(grid.dash).toBe("3px, 3px");
});
