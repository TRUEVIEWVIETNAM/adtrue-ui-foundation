import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const load = async (page: Page, c: string, f = "basic.html", js = true) => {
  await page.goto(harnessUrl(c, f, { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("menu keyboard: ArrowDown opens and focuses first item, Esc closes and returns focus", async ({ page }) => {
  await load(page, "dropdown-menu");
  const trigger = page.locator(".at-menu__trigger").first();
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator(".at-menu").first()).toHaveAttribute("open", "");
  await expect(page.locator(".at-menu__item").first()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator(".at-menu__item").nth(1)).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.locator(".at-menu").first().locator(".at-menu__item").last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".at-menu").first()).not.toHaveAttribute("open", "");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("click outside closes the menu", async ({ page }) => {
  await load(page, "dropdown-menu");
  await page.locator(".at-menu__trigger").first().click();
  await expect(page.locator(".at-menu").first()).toHaveAttribute("open", "");
  await page.mouse.click(5, 5);
  await expect(page.locator(".at-menu").first()).not.toHaveAttribute("open", "");
});

test("menu near the right edge is never painted at its unplaced CSS position", async ({ page }) => {
  // Transcoder 1.9.0: the menu first showed left-aligned (overflowing right), then jumped left = looked like a slide.
  await load(page, "dropdown-menu");
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(() => {
      const menu = document.querySelector<HTMLDetailsElement>(".at-menu")!;
      menu.open = false;
      Object.assign(menu.style, { position: "fixed", top: "80px", right: "8px" });
      const content = menu.querySelector<HTMLElement>(".at-menu__content")!;
      menu.querySelector<HTMLElement>(".at-menu__trigger")!.click();
      // Synchronously after the click: <details> is open, the async toggle / positioning has not run yet.
      const b = content.getBoundingClientRect();
      return { open: menu.open, visible: getComputedStyle(content).opacity !== "0", right: b.right, vw: innerWidth };
    });
    expect(r.open).toBe(true);
    if (r.visible) expect(r.right).toBeLessThanOrEqual(r.vw);
    await expect(page.locator(".at-menu__content").first()).toBeVisible();
    const placed = await page.locator(".at-menu__content").first().evaluate((c) => c.getBoundingClientRect().right);
    expect(placed).toBeLessThanOrEqual(await page.evaluate(() => innerWidth - 8));
  }
});

test("popover near the right edge is never painted at its unplaced CSS position", async ({ page }) => {
  await load(page, "popover");
  const r = await page.evaluate(() => {
    const pop = document.querySelector<HTMLDetailsElement>(".at-popover")!;
    Object.assign(pop.style, { position: "fixed", top: "80px", right: "8px" });
    const content = pop.querySelector<HTMLElement>(".at-popover__content")!;
    pop.querySelector<HTMLElement>(".at-popover__trigger")!.click();
    const b = content.getBoundingClientRect();
    return { open: pop.open, visible: getComputedStyle(content).opacity !== "0", right: b.right, vw: innerWidth };
  });
  expect(r.open).toBe(true);
  if (r.visible) expect(r.right).toBeLessThanOrEqual(r.vw);
  await expect(page.locator(".at-popover__content").first()).toBeVisible();
});

test("no-JS menu opens via details", async ({ page }) => {
  await load(page, "dropdown-menu", "basic.html", false);
  await page.locator(".at-menu__trigger").first().click();
  await expect(page.locator(".at-menu__content").first()).toBeVisible();
});

test("dialog traps focus and restores to trigger", async ({ page }) => {
  await load(page, "dialog");
  const trigger = page.locator("[data-at-dialog-open]").first();
  await trigger.click();
  const dialog = page.locator("dialog.at-dialog").first();
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("focus falls back to main when trigger was removed", async ({ page }) => {
  await load(page, "dialog");
  await page.locator("[data-at-dialog-open]").first().click();
  await page.evaluate(() => document.querySelector("[data-at-dialog-open]")!.remove());
  await page.locator("[data-at-dialog-close]").first().click();
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("MAIN");
});

test("reduced motion: dialog and drawer open with 0s transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const c of ["dialog", "drawer"]) {
    await load(page, c);
    await page.locator("[data-at-dialog-open]").first().click();
    const d = page.locator(`dialog.at-${c}`).first();
    await expect(d).toBeVisible();
    expect(await d.evaluate((el) => getComputedStyle(el).transitionDuration.split(",").every((v) => v.trim() === "0s"))).toBe(true);
  }
});

test("confirm focuses the cancel button first", async ({ page }) => {
  await load(page, "confirm");
  await page.locator("[data-at-dialog-open]").first().click();
  await expect(page.locator(".at-confirm [data-at-dialog-close]").first()).toBeFocused();
});

test("tooltip shows on focus and hides on Escape", async ({ page }) => {
  await load(page, "tooltip");
  const trigger = page.locator(".at-tooltip button").first();
  const tip = page.locator(".at-tooltip__content").first();
  await trigger.focus();
  await expect(tip).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
});

test("toast auto-dismisses after 5s and pauses on hover", async ({ page }) => {
  await load(page, "toast");
  await page.clock.install();
  await page.evaluate(() => (window as any).AdtrueUI.toast({ message: "Đã lên lịch phát", status: "success" }));
  const toast = page.locator(".at-toast", { hasText: "Đã lên lịch phát" });
  await expect(toast).toBeVisible();
  await toast.hover();
  await page.clock.fastForward(6000);
  await expect(toast).toBeVisible();
  await page.mouse.move(1, 1);
  await page.clock.fastForward(6000);
  await expect(toast).toHaveCount(0);
});

/** Open `sel` as a modal, let the open transition finish, close it, and measure it two frames into the exit. */
async function closingBox(page: Page, sel: string) {
  return page.evaluate(async (s) => {
    const d = document.querySelector<HTMLDialogElement>(s)!;
    const box = () => { const r = d.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
    if (d.open) d.close();
    d.showModal();
    await Promise.all(d.getAnimations().map((a) => a.finished));
    const before = box();
    d.close();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const cs = getComputedStyle(d);
    return { before, after: box(), display: cs.display, opacity: cs.opacity };
  }, sel);
}

for (const [c, sel, vw] of [
  ["dialog", "dialog.at-dialog", 1280],
  ["dialog", "dialog.at-dialog", 375],
  ["drawer", "dialog.at-drawer", 1280],
  ["confirm", "dialog.at-confirm", 1280],
] as const) {
  test(`${c} @${vw}: closing fades out in place, not as a bar at the top`, async ({ page }) => {
    await page.setViewportSize({ width: vw, height: 800 });
    await load(page, c);
    const r = await closingBox(page, sel);
    expect(r.display).not.toBe("none");
    expect(Number(r.opacity)).toBeLessThan(1);
    // Same size; position moves at most by the exit slide (--at-space-8 = 32px), never to the top of the page.
    for (const k of ["width", "height"] as const) expect(Math.abs(r.after[k] - r.before[k]), k).toBeLessThanOrEqual(1);
    for (const k of ["x", "y"] as const) expect(Math.abs(r.after[k] - r.before[k]), k).toBeLessThanOrEqual(32);
  });
}

test("drawer--start: closing stays on the left edge", async ({ page }) => {
  await load(page, "drawer");
  await page.evaluate(() => document.querySelector("dialog.at-drawer")!.classList.add("at-drawer--start"));
  const r = await closingBox(page, "dialog.at-drawer");
  expect(r.before.x).toBeLessThanOrEqual(1);
  expect(r.after.x).toBeLessThanOrEqual(1);
  expect(Math.abs(r.after.height - r.before.height)).toBeLessThanOrEqual(1);
});

test("reduced motion: closing hides at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await load(page, "drawer");
  const r = await closingBox(page, "dialog.at-drawer");
  expect(r.display).toBe("none");
});

test("inline (no-JS) dialog stays in the page flow", async ({ page }) => {
  await load(page, "dialog", "states.html", false);
  expect(await page.locator("dialog.at-dialog[open]").evaluate((d) => getComputedStyle(d).position)).toBe("static");
});

test("dialog: at:openchange tells which trigger opened it (fill the record name / form action)", async ({ page }) => {
  await load(page, "dialog");
  const detail = await page.evaluate(async () => {
    const dialog = document.getElementById("dlg-1")!;
    const got = new Promise<{ open: boolean; trigger: string | null }>((resolve) =>
      dialog.addEventListener("at:openchange", (e) => {
        const d = (e as CustomEvent).detail;
        resolve({ open: d.open, trigger: d.trigger ? d.trigger.getAttribute("data-at-dialog-open") : null });
      }, { once: true }),
    );
    document.querySelector<HTMLButtonElement>('[data-at-dialog-open="dlg-1"]')!.click();
    return got;
  });
  expect(detail).toEqual({ open: true, trigger: "dlg-1" });
});
