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
