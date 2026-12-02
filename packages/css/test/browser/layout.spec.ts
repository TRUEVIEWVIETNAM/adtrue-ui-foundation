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
  expect(b === null || b.height <= 120).toBe(true);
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
