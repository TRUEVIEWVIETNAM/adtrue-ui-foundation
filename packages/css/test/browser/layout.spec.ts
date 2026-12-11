import { expect, test } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const open = async (page: import("@playwright/test").Page, width: number, js = false) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(harnessUrl("app-shell", "basic.html", { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("rail at 1024, full sidebar at 1280, drawer under 768", async ({ page }) => {
  await open(page, 1024);
  expect((await page.locator(".at-shell__sidebar").boundingBox())!.width).toBe(64);
  await open(page, 1280);
  expect((await page.locator(".at-shell__sidebar").boundingBox())!.width).toBe(240);
  await open(page, 360);
  await expect(page.locator(".at-shell__sidebar")).toBeHidden();
});

test("nav toggle works without JS (:target)", async ({ page }) => {
  await open(page, 360);
  await page.locator(".at-topbar__menu").click();
  await expect(page.locator(".at-shell__sidebar")).toBeVisible();
  await page.locator(".at-sidebar__close").click();
  await expect(page.locator(".at-shell__sidebar")).toBeHidden();
});

test("with JS the menu toggles data-state and Esc closes, returning focus", async ({ page }) => {
  await open(page, 360, true);
  const menu = page.locator(".at-topbar__menu");
  await menu.click();
  await expect(page.locator(".at-shell")).toHaveAttribute("data-state", "open");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator(".at-shell")).toHaveAttribute("data-state", "closed");
  await expect(menu).toBeFocused();
});

test("phone drawer: a backdrop covers the page and clicking it closes the drawer", async ({ page }) => {
  await open(page, 360, true);
  const menu = page.locator(".at-topbar__menu");
  await menu.click();
  await expect(page.locator(".at-shell")).toHaveAttribute("data-state", "open");
  // Right of the 280px drawer: the backdrop, not the page underneath.
  const hit = await page.evaluate(() => document.elementFromPoint(340, 400)?.className);
  expect(hit).toBe("at-shell__sidebar");
  await page.mouse.click(340, 400);
  await expect(page.locator(".at-shell")).toHaveAttribute("data-state", "closed");
  await expect(menu).toBeFocused();
});

/** Toggle the phone drawer and sample it two frames in (mid-transition) and once its animations finish. */
async function drawerFrames(page: import("@playwright/test").Page, open: boolean) {
  return page.evaluate(async (o) => {
    const shell = document.querySelector<HTMLElement>(".at-shell")!;
    const wrap = document.querySelector<HTMLElement>(".at-shell__sidebar")!;
    const panel = wrap.querySelector<HTMLElement>(".at-sidebar")!;
    const sample = () => ({
      display: getComputedStyle(wrap).display,
      x: panel.getBoundingClientRect().x,
      backdrop: Number(getComputedStyle(wrap, "::before").opacity),
    });
    (window as any).AdtrueUI.setOpen(shell, o);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const mid = sample();
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
    return { mid, end: sample() };
  }, open);
}

test("phone drawer slides in from the left and the backdrop fades in", async ({ page }) => {
  await open(page, 360, true);
  const r = await drawerFrames(page, true);
  expect(r.mid.display).toBe("block");
  expect(r.mid.x).toBeLessThan(0);
  expect(r.mid.backdrop).toBeLessThan(1);
  expect(r.end.x).toBe(0);
  expect(r.end.backdrop).toBe(1);
});

test("phone drawer slides out before it hides", async ({ page }) => {
  await open(page, 360, true);
  await drawerFrames(page, true);
  const r = await drawerFrames(page, false);
  expect(r.mid.display).toBe("block");
  expect(r.mid.x).toBeLessThan(0);
  expect(r.mid.x).toBeGreaterThan(-280);
  expect(r.mid.backdrop).toBeLessThan(1);
  expect(r.end.display).toBe("none");
});

test("phone drawer: reduced motion opens and closes at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, 360, true);
  const opened = await drawerFrames(page, true);
  expect(opened.mid.x).toBe(0);
  const closed = await drawerFrames(page, false);
  expect(closed.mid.display).toBe("none");
});

const openAuth = async (page: import("@playwright/test").Page, width: number) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(harnessUrl("auth-layout", "basic.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("auth layout: brand panel left at 1280, hidden under 768", async ({ page }) => {
  await openAuth(page, 1280);
  const root = (await page.locator(".at-auth").boundingBox())!;
  const brand = (await page.locator(".at-auth__brand").boundingBox())!;
  const main = (await page.locator(".at-auth__main").boundingBox())!;
  expect(brand.x).toBeLessThan(main.x);
  expect(brand.width / root.width).toBeGreaterThan(0.3);
  await openAuth(page, 360);
  const b = await page.locator(".at-auth__brand").boundingBox();
  expect(b === null || b.height <= 200).toBe(true);
  const m = (await page.locator(".at-auth__main").boundingBox())!;
  const r = (await page.locator(".at-auth").boundingBox())!;
  expect(Math.abs(m.width - r.width)).toBeLessThanOrEqual(1);
});

test("auth brand uses the sidebar navy", async ({ page }) => {
  await openAuth(page, 1280);
  const [bg, token] = await page.locator(".at-auth__brand").evaluate((el) => {
    const probe = document.createElement("div");
    probe.style.backgroundColor = "var(--at-color-sidebar-bg)";
    el.append(probe);
    const t = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return [getComputedStyle(el).backgroundColor, t];
  });
  expect(bg).toBe(token);
});

const token = async (page: import("@playwright/test").Page, sel: string, prop: "color" | "backgroundColor" | "fontSize" | "borderRadius", value: string) =>
  page.locator(sel).first().evaluate((el, [prop, value]) => {
    const p = document.createElement("div");
    (p.style as unknown as Record<string, string>)[prop] = value;
    el.append(p);
    const v = (getComputedStyle(p) as unknown as Record<string, string>)[prop];
    p.remove();
    return v;
  }, [prop, value] as const);
const style = (page: import("@playwright/test").Page, sel: string, prop: string, pseudo?: string) =>
  page.locator(sel).first().evaluate((el, [prop, pseudo]) => getComputedStyle(el, pseudo ?? null).getPropertyValue(prop), [prop, pseudo] as const);

test("auth brand stacks eyebrow, headline, pitch, then the showcase at the bottom", async ({ page }) => {
  await openAuth(page, 1280);
  const box = async (s: string) => (await page.locator(s).first().boundingBox())!;
  const [eyebrow, headline, pitch, showcase, brand] = [await box(".at-auth__eyebrow"), await box(".at-auth__headline"), await box(".at-auth__pitch"), await box(".at-auth__showcase"), await box(".at-auth__brand")];
  expect(eyebrow.y).toBeLessThan(headline.y);
  expect(headline.y).toBeLessThan(pitch.y);
  expect(pitch.y).toBeLessThan(showcase.y);
  expect(Math.abs(brand.y + brand.height - (showcase.y + showcase.height) - 48)).toBeLessThanOrEqual(1);
});

test("auth headline accent is lavender, not italic", async ({ page }) => {
  await openAuth(page, 1280);
  expect(await style(page, ".at-auth__headline em", "color")).toBe(await token(page, ".at-auth__brand", "color", "var(--at-color-sidebar-focus-ring)"));
  expect(await style(page, ".at-auth__headline em", "font-style")).toBe("normal");
  expect(await style(page, ".at-auth__headline", "color")).toBe(await token(page, ".at-auth__brand", "color", "var(--at-color-sidebar-active-text)"));
});

test("auth brand draws two clipped circles under the text", async ({ page }) => {
  await openAuth(page, 1280);
  const circle = await token(page, ".at-auth__brand", "backgroundColor", "var(--at-color-sidebar-active-bg)");
  for (const pseudo of ["::before", "::after"]) {
    expect(await style(page, ".at-auth__brand", "background-color", pseudo)).toBe(circle);
    const [w, r] = await page.locator(".at-auth__brand").evaluate((el, ps) => { const s = getComputedStyle(el, ps); return [parseFloat(s.width), s.borderRadius]; }, pseudo);
    expect(w).toBeGreaterThan(100);
    expect(r === "50%" || parseFloat(r) >= w / 2).toBe(true);
  }
  expect(await style(page, ".at-auth__brand", "overflow")).toBe("hidden");
  expect(await style(page, ".at-auth__brand", "isolation")).toBe("isolate");
  expect(await style(page, ".at-auth__brand", "z-index", "::before")).toBe("-1");
});

test("auth tile is a surface box", async ({ page }) => {
  await openAuth(page, 1280);
  expect(await style(page, ".at-auth__tile", "background-color")).toBe(await token(page, ".at-auth__brand", "backgroundColor", "var(--at-color-surface)"));
  expect(await style(page, ".at-auth__tile", "border-top-left-radius")).toBe(await token(page, ".at-auth__brand", "borderRadius", "var(--at-radius-md)"));
});

test("auth brand at 360 keeps the logo and the headline only", async ({ page }) => {
  await openAuth(page, 360);
  for (const s of [".at-auth__eyebrow", ".at-auth__pitch", ".at-auth__showcase"]) expect(await style(page, s, "display")).toBe("none");
  for (const pseudo of ["::before", "::after"]) {
    const [content, display] = await page.locator(".at-auth__brand").evaluate((el, ps) => { const s = getComputedStyle(el, ps); return [s.content, s.display]; }, pseudo);
    expect(content === "none" || display === "none").toBe(true);
  }
  expect(await style(page, ".at-auth__headline", "display")).not.toBe("none");
  expect(await style(page, ".at-auth__headline", "font-size")).toBe(await token(page, ".at-auth__brand", "fontSize", "var(--at-font-size-lg)"));
  expect((await page.locator(".at-auth__brand").boundingBox())!.height).toBeLessThanOrEqual(200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

const openAuthAt = async (page: import("@playwright/test").Page, width: number, file = "basic.html", theme: "light" | "dark" = "light") => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(harnessUrl("auth-layout", file, { js: true, theme }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("auth card is a bordered surface", async ({ page }) => {
  for (const [w, pad] of [[1280, "32px"], [360, "24px"]] as const) {
    await openAuthAt(page, w);
    expect(await style(page, ".at-auth__card", "background-color")).toBe(await token(page, ".at-auth__main", "backgroundColor", "var(--at-color-surface)"));
    expect(await style(page, ".at-auth__card", "border-top-width")).toBe("1px");
    expect(await style(page, ".at-auth__card", "border-top-color")).toBe(await token(page, ".at-auth__main", "color", "var(--at-color-border)"));
    expect(await style(page, ".at-auth__card", "border-top-left-radius")).toBe("12px");
    expect(await style(page, ".at-auth__card", "box-shadow")).toBe(await style(page, ".at-auth__main", "box-shadow").then(() => page.locator(".at-auth__main").evaluate((el) => { const p = document.createElement("div"); p.style.boxShadow = "var(--at-shadow-xs)"; el.append(p); const v = getComputedStyle(p).boxShadow; p.remove(); return v; })));
    expect(await style(page, ".at-auth__card", "padding-top")).toBe(pad);
  }
});

test("auth card in dark mode uses the dark surface, the panel stays navy", async ({ page }) => {
  await openAuthAt(page, 1280, "basic.html", "dark");
  const surface = await token(page, ".at-auth__main", "backgroundColor", "var(--at-color-surface)");
  expect(await style(page, ".at-auth__card", "background-color")).toBe(surface);
  expect(surface).not.toBe("rgb(255, 255, 255)");
  expect(await style(page, ".at-auth__brand", "background-color")).toBe("rgb(19, 14, 48)");
});

test("auth desc sits close under the title", async ({ page }) => {
  await openAuthAt(page, 1280);
  const title = (await page.locator(".at-auth__title").boundingBox())!;
  const desc = (await page.locator(".at-auth__desc").boundingBox())!;
  const gap = desc.y - (title.y + title.height);
  expect(gap).toBeGreaterThan(0);
  expect(gap).toBeLessThan(16);
  expect(await style(page, ".at-auth__desc", "color")).toBe(await token(page, ".at-auth__main", "color", "var(--at-color-text-muted)"));
  expect(await style(page, ".at-auth__desc", "font-size")).toBe(await token(page, ".at-auth__main", "fontSize", "var(--at-font-size-sm)"));
});

test("auth row spreads remember and the forgotten-password link", async ({ page }) => {
  await openAuthAt(page, 1280);
  const row = (await page.locator(".at-auth__row").boundingBox())!;
  const last = (await page.locator(".at-auth__row > :last-child").boundingBox())!;
  expect(Math.abs(row.x + row.width - (last.x + last.width))).toBeLessThanOrEqual(1);
  await openAuthAt(page, 360);
  const r = (await page.locator(".at-auth__row").boundingBox())!;
  for (const b of await page.locator(".at-auth__row > *").all()) {
    const c = (await b.boundingBox())!;
    expect(c.x + c.width).toBeLessThanOrEqual(r.x + r.width + 1);
  }
});

test("auth legal sits under the card, centred", async ({ page }) => {
  await openAuthAt(page, 1280);
  const card = (await page.locator(".at-auth__card").boundingBox())!;
  const legal = (await page.locator(".at-auth__legal").boundingBox())!;
  const main = (await page.locator(".at-auth__main").boundingBox())!;
  expect(legal.y).toBeGreaterThan(card.y + card.height);
  expect(Math.abs(legal.x + legal.width / 2 - (main.x + main.width / 2))).toBeLessThanOrEqual(1);
  expect(await style(page, ".at-auth__legal", "font-size")).toBe(await token(page, ".at-auth__main", "fontSize", "var(--at-font-size-xs)"));
});

test("auth adtrue-id example has one sign-in link and a note", async ({ page }) => {
  await openAuthAt(page, 1280, "adtrue-id.html");
  await expect(page.locator(".at-auth__card input")).toHaveCount(0);
  await expect(page.locator(".at-auth__card a.at-btn.at-btn--filled")).toHaveCount(1);
  expect(await style(page, ".at-auth__note", "border-top-width")).toBe("1px");
  expect(await style(page, ".at-auth__note", "padding-top")).toBe("16px");
  expect(await style(page, ".at-auth__note", "color")).toBe(await token(page, ".at-auth__main", "color", "var(--at-color-text-muted)"));
  expect(await style(page, ".at-auth__tile--subtle", "background-color")).toBe(await token(page, ".at-auth__brand", "backgroundColor", "var(--at-color-sidebar-active-bg)"));
});

/** The basic example as it shipped in 1.8 (no eyebrow, headline, tile, desc, row, note or legal). */
const AUTH_18 = `<div class="at-auth"><div class="at-auth__brand"><img class="at-auth__brand-logo" src="/adtrue-ui/brand/logo.png" alt="AdTRUE"><p class="at-auth__pitch">Quản lý màn hình quảng cáo, lịch phát và báo cáo ở một nơi.</p></div><div class="at-auth__main"><div class="at-auth__card"><h1 class="at-auth__title">Đăng nhập</h1><form class="at-auth__form" method="post" action="#"><div class="at-field"><label class="at-field__label" for="o-u">Email</label><div class="at-field__control"><input class="at-input" id="o-u" type="email" autocomplete="username"></div></div><div class="at-field"><label class="at-field__label" for="o-p">Mật khẩu</label><div class="at-field__control"><input class="at-input" id="o-p" type="password" autocomplete="current-password"></div></div><label class="at-checkbox"><input class="at-checkbox__input" type="checkbox"><span class="at-checkbox__box"></span><span class="at-checkbox__label">Ghi nhớ đăng nhập</span></label><button class="at-btn at-btn--filled at-btn--block" type="submit">Đăng nhập</button></form><p class="at-auth__foot"><a href="#">Quên mật khẩu?</a></p></div></div></div>`;

test("auth 1.8 markup still lays out", async ({ page }) => {
  for (const w of [1280, 360]) {
    await openAuthAt(page, w);
    await page.locator(".at-auth").evaluate((el, html) => { el.outerHTML = html; }, AUTH_18);
    const brand = (await page.locator(".at-auth__brand").boundingBox())!;
    const card = (await page.locator(".at-auth__card").boundingBox())!;
    if (w === 1280) {
      expect(brand.x + brand.width).toBeLessThanOrEqual(card.x);
      expect(await style(page, ".at-auth__card", "border-top-width")).toBe("1px");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  }
});

test("auth headline balances its lines (no lone word on the last line)", async ({ page }) => {
  await openAuth(page, 1280);
  expect(await style(page, ".at-auth__headline", "text-wrap-style")).toBe("balance");
});

test("auth legal links are underlined (same colour as the text around them)", async ({ page }) => {
  await openAuth(page, 1280);
  expect(await style(page, ".at-auth__legal a", "text-decoration-line")).toBe("underline");
});

test("auth form uses large controls: inputs and buttons are 44px tall", async ({ page }) => {
  for (const file of ["basic.html", "adtrue-id.html"]) {
    await openAuthAt(page, 1280, file);
    const heights = await page.locator(".at-auth__card .at-input, .at-auth__card .at-btn").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    expect(heights.length).toBeGreaterThan(0);
    expect(heights.every((h) => h === 44), `${file}: ${heights.join(",")}`).toBe(true);
  }
});

test("auth card icon matches the large controls (44px)", async ({ page }) => {
  for (const file of ["basic.html", "adtrue-id.html"]) {
    await openAuthAt(page, 1280, file);
    const box = (await page.locator(".at-auth__card > .at-theme-icon").boundingBox())!;
    expect([Math.round(box.width), Math.round(box.height)], file).toEqual([44, 44]);
  }
});

test("auth logo is 48px tall on the panel, 40px in the phone strip", async ({ page }) => {
  await openAuth(page, 1280);
  expect(Math.round((await page.locator(".at-auth__brand-logo").boundingBox())!.height)).toBe(48);
  await openAuth(page, 360);
  expect(Math.round((await page.locator(".at-auth__brand-logo").boundingBox())!.height)).toBe(40);
});

test("desktop sidebar collapses to 64px rail, persists in localStorage, and expands back to 240px", async ({ page }) => {
  await open(page, 1280, true);
  const toggle = page.locator(".at-sidebar__toggle");
  await expect(toggle).toBeVisible();
  expect((await page.locator(".at-shell__sidebar").boundingBox())!.width).toBe(240);

  await toggle.click();
  await expect(page.locator(".at-shell")).toHaveAttribute("data-collapsed", "true");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAttribute("aria-label", "Mở rộng menu");
  expect((await page.locator(".at-shell__sidebar").boundingBox())!.width).toBe(64);
  expect(await page.evaluate(() => localStorage.getItem("at-sidebar-collapsed"))).toBe("1");

  await page.reload();
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  await expect(page.locator(".at-shell")).toHaveAttribute("data-collapsed", "true");
  expect((await page.locator(".at-shell__sidebar").boundingBox())!.width).toBe(64);

  await page.locator(".at-sidebar__toggle").click();
  await expect(page.locator(".at-shell")).toHaveAttribute("data-collapsed", "false");
  await expect(page.locator(".at-sidebar__toggle")).toHaveAttribute("aria-expanded", "true");
  expect((await page.locator(".at-shell__sidebar").boundingBox())!.width).toBe(240);
  expect(await page.evaluate(() => localStorage.getItem("at-sidebar-collapsed"))).toBe("0");
});

test("SSR data-collapsed=\"false\" wins over localStorage=\"1\"", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("at-sidebar-collapsed", "1"));
  await page.route("**/adtrue-ui/examples/app-shell/basic.html", async (route) => {
    const res = await route.fetch();
    const html = (await res.text()).replace('data-at-shell', 'data-at-shell data-collapsed="false"');
    await route.fulfill({ response: res, body: html });
  });
  await open(page, 1280, true);
  await expect(page.locator(".at-shell")).toHaveAttribute("data-collapsed", "false");
  expect((await page.locator(".at-shell__sidebar").boundingBox())!.width).toBe(240);
});

test("without JS the sidebar toggle stays hidden", async ({ page }) => {
  await open(page, 1280, false);
  await expect(page.locator(".at-sidebar__toggle")).toBeHidden();
});

test("rail tooltip floats outside scrollable sidebar without clipping at 1280 collapsed and 1024 tablet", async ({ page }) => {
  await open(page, 1280, true);
  await page.evaluate(() => {
    const nav = document.querySelector(".at-sidebar__nav")!;
    for (let i = 0; i < 20; i++) {
      const a = document.createElement("a");
      a.className = "at-sidebar__item";
      a.href = "#";
      a.innerHTML = `<span class="at-sidebar__label">Mục ${i}</span>`;
      nav.append(a);
    }
  });
  await page.locator(".at-sidebar__toggle").click();
  const isScrollable = await page.locator(".at-sidebar__nav").evaluate((el) => el.scrollHeight > el.clientHeight);
  expect(isScrollable).toBe(true);

  const item = page.locator(".at-sidebar__item").first();
  await item.focus();
  const tip = page.locator(".at-sidebar__tooltip");
  await expect(tip).toBeVisible();
  await expect(tip).toHaveAttribute("data-at-placed", "");
  await expect(tip).toHaveText("Tổng quan");
  expect(await tip.evaluate((el) => getComputedStyle(el).position)).toBe("fixed");
  const itemBox = (await item.boundingBox())!;
  const tipBox = (await tip.boundingBox())!;
  expect(tipBox.x).toBeGreaterThanOrEqual(itemBox.x + itemBox.width);
  expect(tipBox.x + tipBox.width).toBeGreaterThan(64);

  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();

  await open(page, 1024, true);
  const tabletItem = page.locator(".at-sidebar__item").first();
  await tabletItem.focus();
  await expect(tip).toBeVisible();
  await expect(tip).toHaveAttribute("data-at-placed", "");
  const tabletItemBox = (await tabletItem.boundingBox())!;
  const tabletTipBox = (await tip.boundingBox())!;
  expect(tabletTipBox.x).toBeGreaterThanOrEqual(tabletItemBox.x + tabletItemBox.width);
  expect(tabletTipBox.x + tabletTipBox.width).toBeGreaterThan(64);
});

test("color scheme toggle keeps its place before adtrue.js runs (no topbar shift), invisible and unfocusable", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const searchX = async () => (await page.locator(".at-topbar__search").boundingBox())!.x;

  await page.goto(harnessUrl("topbar", "account.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const withJs = await searchX();

  // Head script ran, adtrue.js not yet (or not at all): the slot is kept but nothing shows.
  await page.route("**/harness.html*", async (route) => {
    const res = await route.fetch();
    const html = (await res.text()).replace("<head>", '<head><script src="/adtrue-ui/adtrue-scheme.js"></script>');
    await route.fulfill({ response: res, body: html });
  });
  await page.goto(harnessUrl("topbar", "account.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  expect(await page.evaluate(() => document.documentElement.hasAttribute("data-at-scheme-script"))).toBe(true);
  expect(await searchX()).toBeCloseTo(withJs, 0);
  const toggle = page.locator(".at-scheme");
  expect(await toggle.evaluate((el) => getComputedStyle(el).visibility)).toBe("hidden");
  await expect(toggle).toBeHidden();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => !!document.activeElement?.closest(".at-scheme"))).toBe(false);
});

test("color scheme toggle: keyboard picks Dark, trigger icon and data-theme follow, choice persists", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(harnessUrl("topbar", "account.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  await page.evaluate(() => {
    localStorage.removeItem("at-color-scheme");
    document.documentElement.removeAttribute("data-theme");
  });

  const toggle = page.locator(".at-scheme");
  const trigger = toggle.locator("summary");
  await expect(trigger).toBeVisible();
  await expect(toggle.locator(".at-scheme__icon--system")).toBeVisible();
  await expect(toggle.locator(".at-scheme__icon--dark")).toBeHidden();

  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  const dark = toggle.locator('[data-at-scheme-value="dark"]');
  await expect(dark).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(dark).toHaveAttribute("aria-checked", "true");
  await expect(toggle.locator(".at-scheme__icon--dark")).toBeVisible();
  await expect(toggle.locator(".at-menu__content")).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => [localStorage.getItem("at-color-scheme"), document.cookie.includes("at-color-scheme=dark")])).toEqual(["dark", true]);

  await trigger.click();
  await expect(toggle.locator(".at-menu__content[data-at-placed]")).toBeVisible();
  await toggle.locator('[data-at-scheme-value="system"]').click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
  await page.evaluate(() => localStorage.removeItem("at-color-scheme"));
});

test("topbar crumb hides under 600px and account menu submits logout form", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(harnessUrl("topbar", "account.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });

  await expect(page.locator(".at-topbar__crumb")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

  const trigger = page.locator('summary.at-topbar__action[aria-label="Tài khoản"]');
  await trigger.click();
  const content = page.locator('.at-menu__content[aria-label="Tài khoản"]');
  await expect(content).toBeVisible();
  await expect(content).toContainText("Duy Khánh");
  await expect(content).toContainText("khanh.bui@attvietnam.vn");

  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(content.locator("a.at-menu__item")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  const logoutBtn = content.locator('button[type="submit"]');
  await expect(logoutBtn).toBeFocused();

  await page.evaluate(() => {
    (window as any).__submitted = false;
    document.querySelector(".at-menu__content form")!.addEventListener("submit", (e) => {
      e.preventDefault();
      (window as any).__submitted = true;
    });
  });
  await logoutBtn.click();
  expect(await page.evaluate(() => (window as any).__submitted)).toBe(true);
});

test("topbar account avatar is 32px and search expands with right-aligned shortcut on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(harnessUrl("topbar", "account.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });

  const avatar = page.locator(".at-topbar__action > .at-avatar");
  const avatarBox = (await avatar.boundingBox())!;
  expect(avatarBox.width).toBeCloseTo(32, 0);
  expect(avatarBox.height).toBeCloseTo(32, 0);
  expect(await avatar.evaluate((el) => getComputedStyle(el).fontSize)).toBe("13px");
  expect(await page.locator('summary.at-topbar__action[aria-label="Tài khoản"]').evaluate((el) => getComputedStyle(el).borderRadius)).toBe("9999px");

  const search = page.locator(".at-topbar__search");
  const searchBox = (await search.boundingBox())!;
  expect(searchBox.width).toBeGreaterThanOrEqual(240);
  expect(searchBox.width).toBeLessThanOrEqual(280);
  expect(searchBox.height).toBeCloseTo(32, 0);

  const labelBox = (await search.locator(".at-topbar__search-label").boundingBox())!;
  const kbdBox = (await search.locator(".at-kbd").boundingBox())!;
  expect(searchBox.x + searchBox.width - (kbdBox.x + kbdBox.width)).toBeLessThanOrEqual(16);
  expect(kbdBox.x - (labelBox.x + labelBox.width)).toBeGreaterThanOrEqual(20);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);

  await page.setViewportSize({ width: 768, height: 800 });
  const mdSearchBox = (await search.boundingBox())!;
  expect(mdSearchBox.width).toBeGreaterThanOrEqual(160);
  expect(mdSearchBox.width).toBeLessThanOrEqual(220);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(768);

  await page.setViewportSize({ width: 375, height: 812 });
  const smSearchBox = (await search.boundingBox())!;
  expect(smSearchBox.width).toBeCloseTo(32, 0);
  await expect(search.locator(".at-topbar__search-label")).toBeHidden();
  await expect(search.locator(".at-kbd")).toBeHidden();
  const smAvatarBox = (await avatar.boundingBox())!;
  expect(smAvatarBox.width).toBeCloseTo(32, 0);
  expect(smAvatarBox.height).toBeCloseTo(32, 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("sidebar shows 44px centered logo when expanded and 32px centered logo-mark in rail (with fallback)", async ({ page }) => {
  await open(page, 1280, true);
  const brand = page.locator(".at-sidebar__brand");
  const logo = page.locator(".at-sidebar__logo");
  const mark = page.locator(".at-sidebar__logo-mark");
  const topbar = page.locator(".at-topbar");

  await expect(logo).toBeVisible();
  await expect(mark).toBeHidden();
  const brandBox = (await brand.boundingBox())!;
  const logoBox = (await logo.boundingBox())!;
  const topbarBox = (await topbar.boundingBox())!;
  expect(Math.abs(brandBox.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(brandBox.height - 56)).toBeLessThanOrEqual(1);
  expect(Math.abs(logoBox.height - 44)).toBeLessThanOrEqual(1);
  expect(logoBox.width).toBeGreaterThanOrEqual(125);
  expect(logoBox.width).toBeLessThanOrEqual(135);
  expect(Math.abs(logoBox.x + logoBox.width / 2 - (brandBox.x + brandBox.width / 2))).toBeLessThanOrEqual(1);
  expect(Math.abs(logoBox.y + logoBox.height / 2 - (topbarBox.y + topbarBox.height / 2))).toBeLessThanOrEqual(1);

  await page.locator(".at-sidebar__toggle").click();
  await expect(logo).toBeHidden();
  await expect(mark).toBeVisible();
  const railMarkBox = (await mark.boundingBox())!;
  const railIconBox = (await page.locator(".at-sidebar__item .at-icon").first().boundingBox())!;
  const railTopbarBox = (await topbar.boundingBox())!;
  expect(Math.abs(railMarkBox.width - 32)).toBeLessThanOrEqual(1);
  expect(Math.abs(railMarkBox.height - 32)).toBeLessThanOrEqual(1);
  expect(Math.abs(railMarkBox.x + railMarkBox.width / 2 - (railIconBox.x + railIconBox.width / 2))).toBeLessThanOrEqual(1);
  expect(Math.abs(railMarkBox.y + railMarkBox.height / 2 - (railTopbarBox.y + railTopbarBox.height / 2))).toBeLessThanOrEqual(1);

  await open(page, 1024, true);
  await expect(logo).toBeHidden();
  await expect(mark).toBeVisible();
  const tabletMarkBox = (await mark.boundingBox())!;
  const tabletIconBox = (await page.locator(".at-sidebar__item .at-icon").first().boundingBox())!;
  const tabletTopbarBox = (await topbar.boundingBox())!;
  expect(Math.abs(tabletMarkBox.width - 32)).toBeLessThanOrEqual(1);
  expect(Math.abs(tabletMarkBox.height - 32)).toBeLessThanOrEqual(1);
  expect(Math.abs(tabletMarkBox.x + tabletMarkBox.width / 2 - (tabletIconBox.x + tabletIconBox.width / 2))).toBeLessThanOrEqual(1);
  expect(Math.abs(tabletMarkBox.y + tabletMarkBox.height / 2 - (tabletTopbarBox.y + tabletTopbarBox.height / 2))).toBeLessThanOrEqual(1);

  await page.evaluate(() => document.querySelector(".at-sidebar__logo-mark")?.remove());
  await expect(logo).toBeVisible();
  const fallbackLogoBox = (await logo.boundingBox())!;
  expect(Math.abs(fallbackLogoBox.width - 32)).toBeLessThanOrEqual(1);
  expect(Math.abs(fallbackLogoBox.height - 32)).toBeLessThanOrEqual(1);
  expect(Math.abs(fallbackLogoBox.x + fallbackLogoBox.width / 2 - (tabletIconBox.x + tabletIconBox.width / 2))).toBeLessThanOrEqual(1);

  await open(page, 360, true);
  await page.locator(".at-topbar__menu").click();
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
  await expect(logo).toBeVisible();
  await expect(mark).toBeHidden();
  const phoneBrandBox = (await brand.boundingBox())!;
  const phoneLogoBox = (await logo.boundingBox())!;
  expect(Math.abs(phoneLogoBox.height - 44)).toBeLessThanOrEqual(1);
  expect(Math.abs(phoneLogoBox.x + phoneLogoBox.width / 2 - (phoneBrandBox.x + phoneBrandBox.width / 2))).toBeLessThanOrEqual(1);
});

test("short viewport: only the nav scrolls, the brand and the collapse toggle stay pinned", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 360 });
  await page.goto(harnessUrl("app-shell", "basic.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const nav = page.locator(".at-sidebar__nav");
  const scrolls = await nav.evaluate((el) => el.scrollHeight > el.clientHeight);
  expect(scrolls).toBe(true);
  await nav.hover();
  await page.mouse.wheel(0, 2000);
  await expect.poll(() => nav.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  expect(await page.locator(".at-sidebar").evaluate((el) => el.scrollTop)).toBe(0);
  const brand = (await page.locator(".at-sidebar__brand").boundingBox())!;
  const toggle = (await page.locator(".at-sidebar__toggle").boundingBox())!;
  expect(brand.y).toBeGreaterThanOrEqual(0);
  expect(toggle.y + toggle.height).toBeLessThanOrEqual(360);
  // The sidebar always fills the viewport height, even after the page itself scrolls.
  await page.evaluate(() => { document.querySelector<HTMLElement>(".at-shell__main")!.style.minHeight = "3000px"; window.scrollTo(0, 1000); });
  const panel = (await page.locator(".at-sidebar").boundingBox())!;
  expect(panel.y).toBe(0);
  expect(panel.height).toBe(360);
});

test("very short viewport: the whole sidebar scrolls so the footer stays reachable", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 220 });
  await page.goto(harnessUrl("app-shell", "basic.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const sidebar = page.locator(".at-sidebar");
  expect(await sidebar.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await page.locator(".at-sidebar__brand").hover();
  await page.mouse.wheel(0, 2000);
  await expect.poll(() => sidebar.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  const toggle = (await page.locator(".at-sidebar__toggle").boundingBox())!;
  expect(toggle.y + toggle.height).toBeLessThanOrEqual(220);
});

test("rail at 1024: nav scrolls with a hidden scrollbar, brand and footer stay pinned", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 250 });
  await page.goto(harnessUrl("app-shell", "basic.html", { js: true, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  const nav = page.locator(".at-sidebar__nav");
  expect(await nav.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  expect(await nav.evaluate((el) => getComputedStyle(el).scrollbarWidth)).toBe("none");
  expect(await nav.evaluate((el) => el.offsetWidth - el.clientWidth)).toBe(0);
  expect(await page.locator(".at-sidebar").evaluate((el) => el.scrollTop)).toBe(0);
  const footer = (await page.locator(".at-sidebar__footer .at-sidebar__item").boundingBox())!;
  expect(footer.y + footer.height).toBeLessThanOrEqual(250);
});

test("short phone drawer: the close link stays reachable without JS", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 140 });
  await page.goto(harnessUrl("app-shell", "basic.html", { js: false, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
  await page.locator(".at-topbar__menu").click();
  await expect(page.locator(".at-shell__sidebar")).toBeVisible();
  await page.locator(".at-sidebar__brand").hover();
  await page.mouse.wheel(0, 2000);
  const close = page.locator(".at-sidebar__close");
  await expect.poll(async () => { const b = (await close.boundingBox())!; return b.y + b.height; }).toBeLessThanOrEqual(140);
  await close.click();
  await expect(page.locator(".at-shell__sidebar")).toBeHidden();
});
