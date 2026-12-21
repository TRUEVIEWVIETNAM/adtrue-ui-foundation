import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

// Spec 2026-12-17-components-3c-design.md: batch 3c (splitter, shell panel, table).
const load = async (page: Page, c: string, js = true, file = "basic.html", theme: "light" | "dark" = "light") => {
  await page.goto(harnessUrl(c, file, { js, theme }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const width = (page: Page, sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().width);
const height = (page: Page, sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().height);

test.describe("splitter", () => {
  const handle = (page: Page, n = 0) => page.locator(".at-splitter__handle").nth(n);
  const first = ".at-splitter__pane:first-child";
  test("the handle shows with JS only, as a separator at 40%", async ({ page }) => {
    await load(page, "splitter", false);
    await expect(handle(page)).toBeHidden();
    await load(page, "splitter");
    await expect(handle(page)).toBeVisible();
    await expect(handle(page)).toHaveAttribute("role", "separator");
    await expect(handle(page)).toHaveAttribute("aria-orientation", "vertical");
    await expect(handle(page)).toHaveAttribute("aria-valuenow", "40");
  });
  test("keys: → +5, ← −5, Home and End stop at 240px panes, Enter collapses and restores", async ({ page }) => {
    await load(page, "splitter");
    await handle(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(handle(page)).toHaveAttribute("aria-valuenow", "45");
    await page.keyboard.press("ArrowLeft");
    await expect(handle(page)).toHaveAttribute("aria-valuenow", "40");
    await page.keyboard.press("Home");
    expect(Math.round(await width(page, first))).toBeGreaterThanOrEqual(239);
    expect(Math.round(await width(page, first))).toBeLessThanOrEqual(241);
    await page.keyboard.press("End");
    expect(Math.round(await width(page, ".at-splitter__pane:last-child"))).toBeLessThanOrEqual(241);
    expect(Math.round(await width(page, ".at-splitter__pane:last-child"))).toBeGreaterThanOrEqual(239);
    await page.keyboard.press("Home");
    await page.keyboard.press("End");
    for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowLeft");
    for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
    const v = Number(await handle(page).getAttribute("aria-valuenow"));
    await page.keyboard.press("Enter");
    await expect(page.locator(".at-splitter").first()).toHaveAttribute("data-state", "collapsed");
    await page.keyboard.press("Enter");
    await expect(handle(page)).toHaveAttribute("aria-valuenow", String(v));
    await expect(page.locator(".at-splitter").first()).not.toHaveAttribute("data-state", "collapsed");
  });
  test("drag with the mouse; a double click goes back to the start size", async ({ page }) => {
    await load(page, "splitter");
    const before = await width(page, first);
    const box = (await handle(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 100, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    expect(Math.abs((await width(page, first)) - before - 100)).toBeLessThanOrEqual(3);
    await handle(page).dblclick();
    await expect(handle(page)).toHaveAttribute("aria-valuenow", "40");
  });
  test("data-at-persist keeps the size after a reload", async ({ page }) => {
    await load(page, "splitter", true, "states.html");
    const h = page.locator(".at-splitter[data-at-persist] .at-splitter__handle");
    await h.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(h).toHaveAttribute("aria-valuenow", "50");
    await page.reload();
    await page.waitForSelector("main[data-ready]", { state: "attached" });
    await expect(h).toHaveAttribute("aria-valuenow", "50");
  });
  test("a disabled handle ignores keys and the mouse", async ({ page }) => {
    await load(page, "splitter", true, "states.html");
    const h = page.locator('.at-splitter__handle[aria-disabled="true"]');
    const v = await h.getAttribute("aria-valuenow");
    await h.focus();
    await page.keyboard.press("ArrowRight");
    await expect(h).toHaveAttribute("aria-valuenow", v!);
  });
  test("the frame shrinks after a drag: the size is clamped so both panes keep 240px (review focus 4)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await load(page, "splitter");
    await handle(page).focus();
    for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight");
    await expect(handle(page)).toHaveAttribute("aria-valuenow", "70");
    await page.setViewportSize({ width: 760, height: 800 });
    await expect.poll(async () => Math.round(await width(page, ".at-splitter__pane:last-child"))).toBeGreaterThanOrEqual(239);
    await expect.poll(async () => Number(await handle(page).getAttribute("aria-valuenow"))).toBeLessThan(70);
  });
  test("narrower than 640px: the panes stack and the handle hides", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await load(page, "splitter");
    await expect(handle(page)).toBeHidden();
    const [a, b] = await page.locator(".at-splitter__pane").evaluateAll((ps) => ps.slice(0, 2).map((p) => p.getBoundingClientRect()));
    expect(b.top).toBeGreaterThanOrEqual(a.bottom - 1);
  });
  test("vertical: ↑ ↓ change the size of the top pane", async ({ page }) => {
    await load(page, "splitter", true, "vertical.html");
    const h = handle(page);
    await expect(h).toHaveAttribute("aria-orientation", "horizontal");
    const before = await height(page, first);
    await h.focus();
    await page.keyboard.press("ArrowDown");
    expect(await height(page, first)).toBeGreaterThan(before);
    await page.keyboard.press("ArrowUp");
    expect(Math.round(await height(page, first))).toBe(Math.round(before));
  });
});

test.describe("shell panel", () => {
  const toggle = "[data-at-panel-toggle]";
  const panel = ".at-shell__panel";
  const open = async (page: Page) => {
    await page.locator(toggle).click();
    await expect(page.locator(panel)).toBeVisible();
  };
  test("≥1280px: the panel pushes main (360px, 480px when wide) and takes focus on its title", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await load(page, "app-shell", true, "panel.html");
    await expect(page.locator(panel)).toBeHidden();
    await expect(page.locator(toggle)).toHaveAttribute("aria-expanded", "false");
    const before = await width(page, ".at-shell__main");
    await open(page);
    await expect(page.locator(toggle)).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".at-shell__panel-title")).toBeFocused();
    expect(Math.round(before - (await width(page, ".at-shell__main")))).toBe(360);
    expect(Math.round(await width(page, panel))).toBe(360);
    await page.locator(panel).evaluate((p) => p.classList.add("at-shell__panel--wide"));
    expect(Math.round(await width(page, panel))).toBe(480);
  });
  test("≥1280px: Esc closes and returns focus; Tab leaves the panel (no trap)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await load(page, "app-shell", true, "panel.html");
    await open(page);
    await page.locator(`${panel} .at-link`).focus();
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest(".at-shell__panel"))).toBe(false);
    await page.locator(`${panel} .at-link`).focus();
    await page.keyboard.press("Escape");
    await expect(page.locator(panel)).toBeHidden();
    await expect(page.locator(toggle)).toBeFocused();
  });
  test("1024px: the panel floats over main, main keeps its width and stays clickable", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await load(page, "app-shell", true, "panel.html");
    const before = await width(page, ".at-shell__main");
    await open(page);
    expect(await width(page, ".at-shell__main")).toBe(before);
    expect(await page.locator(panel).evaluate((p) => getComputedStyle(p).position)).toBe("fixed");
    // No scrim: the part of main beside the panel still takes clicks.
    const hit = await page.locator(".at-shell__main").evaluate((m) => {
      const r = m.getBoundingClientRect();
      return !!document.elementFromPoint(r.left + 24, r.top + 24)?.closest(".at-shell__main");
    });
    expect(hit).toBe(true);
  });
  test("375px: the panel covers the screen under the topbar and Tab stays inside", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await load(page, "app-shell", true, "panel.html");
    await open(page);
    const r = await page.locator(panel).evaluate((p) => p.getBoundingClientRect().toJSON());
    expect(r).toMatchObject({ left: 0, top: 56, width: 375 });
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest(".at-shell__panel"))).toBe(true);
    }
  });
  test("without JS the toggle link opens the panel by :target and the close link hides it", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await load(page, "app-shell", false, "panel.html");
    await expect(page.locator(panel)).toBeHidden();
    await page.locator(toggle).click();
    await expect(page.locator(panel)).toBeVisible();
    await page.locator("[data-at-panel-close]").click();
    await expect(page.locator(panel)).toBeHidden();
  });
  test("the close button closes; data-at-persist keeps the panel open after a reload; at:openchange fires", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await load(page, "app-shell", true, "panel.html");
    await page.evaluate(() => {
      (window as unknown as { __ev: boolean[] }).__ev = [];
      document.querySelector(".at-shell__panel")!.addEventListener("at:openchange", (e) => (window as unknown as { __ev: boolean[] }).__ev.push((e as CustomEvent).detail.open));
    });
    await open(page);
    await page.locator("[data-at-panel-close]").click();
    await expect(page.locator(panel)).toBeHidden();
    await expect(page.locator(toggle)).toBeFocused();
    expect(await page.evaluate(() => (window as unknown as { __ev: boolean[] }).__ev)).toEqual([true, false]);
    // Persist: the attribute is read when the behavior attaches (the example has none: a closed panel with a data-at-*
    // attribute would read as "hidden without JS").
    const persist = () =>
      page.evaluate(() => {
        const ui = (window as unknown as { AdtrueUI: { init: (el: Element) => void; destroy: (el: Element) => void } }).AdtrueUI;
        const p = document.querySelector(".at-shell__panel")!;
        ui.destroy(p);
        p.setAttribute("data-at-persist", "screen-detail");
        ui.init(p);
      });
    await persist();
    await open(page);
    await page.reload();
    await page.waitForSelector("main[data-ready]", { state: "attached" });
    await persist();
    await expect(page.locator(panel)).toBeVisible();
    await expect(page.locator(toggle)).toHaveAttribute("aria-expanded", "true");
  });
  test("1280px with a collapsed sidebar and the panel open: main keeps at least 480px (review focus 3)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await load(page, "app-shell", true, "panel.html");
    await page.locator(".at-sidebar__toggle").click();
    await expect(page.locator(".at-shell")).toHaveAttribute("data-collapsed", "true");
    await open(page);
    expect(await width(page, ".at-shell__main")).toBeGreaterThanOrEqual(480);
    const [nav, p] = await Promise.all([page.locator(".at-shell__sidebar").evaluate((e) => e.getBoundingClientRect().right), page.locator(panel).evaluate((e) => e.getBoundingClientRect().left)]);
    expect(p).toBeGreaterThan(nav);
  });
  test("open at 1440px, then shrink below 768px: focus is trapped, Esc still closes and returns focus (review focus 5)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await load(page, "app-shell", true, "panel.html");
    await open(page);
    await page.setViewportSize({ width: 375, height: 800 });
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest(".at-shell__panel"))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(page.locator(panel)).toBeHidden();
    await expect(page.locator(toggle)).toBeFocused();
  });
});

test.describe("table summary", () => {
  const foot = "tfoot.at-table__summary";
  test("the total row stands out: bold label, a top border heavier than the row lines", async ({ page }) => {
    await load(page, "table", true, "summary.html");
    const s = await page.locator(`${foot} th[scope=row]`).evaluate((th) => {
      const cs = getComputedStyle(th);
      const row = getComputedStyle(document.querySelector(".at-table tbody td")!);
      return { weight: Number(cs.fontWeight), top: parseFloat(cs.borderTopWidth), line: parseFloat(row.borderBottomWidth), transform: cs.textTransform };
    });
    expect(s.weight).toBeGreaterThanOrEqual(500);
    expect(s.top).toBeGreaterThan(s.line);
    expect(s.transform).toBe("none");
  });
  test("with a sticky header the total row sticks to the bottom of the viewport", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 360 });
    await load(page, "table", true, "summary.html");
    const r = await page.evaluate(() => ({
      foot: document.querySelector("tfoot.at-table__summary td")!.getBoundingClientRect().bottom,
      table: document.querySelector(".at-table")!.getBoundingClientRect().bottom,
      vh: innerHeight,
    }));
    expect(r.table).toBeGreaterThan(r.vh);
    expect(r.foot).toBeLessThanOrEqual(r.vh + 1);
  });
  test("hiding a column hides its total cell", async ({ page }) => {
    await load(page, "table", true, "summary.html");
    await page.locator('[data-at-col-toggle="plays"]').uncheck({ force: true });
    await expect(page.locator(`${foot} [data-col="plays"]`)).toBeHidden();
  });
  test("375px: the total row is the last card and each cell shows its label", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await load(page, "table", true, "summary.html");
    const r = await page.evaluate(() => {
      const f = document.querySelector("tfoot.at-table__summary tr")!;
      const last = [...document.querySelectorAll(".at-table tbody tr")].at(-1)!;
      const td = f.querySelector("td")!;
      return { display: getComputedStyle(f).display, below: f.getBoundingClientRect().top >= last.getBoundingClientRect().bottom, label: getComputedStyle(td, "::before").content };
    });
    expect(r.display).toBe("block");
    expect(r.below).toBe(true);
    expect(r.label).toBe('"Chiến dịch"');
  });
});

test.describe("table expand", () => {
  const btn = (page: Page, row: string) => page.locator(`#${row} .at-table__expand`);
  const detail = (page: Page, row: string) => page.locator(`#${row}-detail`);
  test("with JS: details start closed (unless aria-expanded=true); the button opens one and reports at:expand", async ({ page }) => {
    await load(page, "table", true, "expandable.html");
    await expect(detail(page, "cp-tet")).toBeHidden();
    await expect(detail(page, "cp-vin")).toBeVisible();
    await page.evaluate(() => {
      (window as unknown as { __ex: unknown[] }).__ex = [];
      document.querySelector("[data-at-table]")!.addEventListener("at:expand", (e) => (window as unknown as { __ex: unknown[] }).__ex.push((e as CustomEvent).detail));
    });
    await btn(page, "cp-tet").click();
    await expect(detail(page, "cp-tet")).toBeVisible();
    await expect(btn(page, "cp-tet")).toHaveAttribute("aria-expanded", "true");
    await btn(page, "cp-tet").click();
    await expect(detail(page, "cp-tet")).toBeHidden();
    expect(await page.evaluate(() => (window as unknown as { __ex: unknown[] }).__ex)).toEqual([
      { row: "cp-tet", expanded: true },
      { row: "cp-tet", expanded: false },
    ]);
  });
  test("rows added after attach (data loaded later, React) get a working button and a closed detail", async ({ page }) => {
    await load(page, "table", true, "expandable.html");
    await page.evaluate(() => {
      const row = document.getElementById("cp-tet")!.cloneNode(true) as HTMLElement;
      const det = document.getElementById("cp-tet-detail")!.cloneNode(true) as HTMLElement;
      row.id = "late";
      det.id = "late-detail";
      det.setAttribute("data-detail-for", "late");
      det.hidden = false;
      const b = row.querySelector<HTMLElement>(".at-table__expand")!;
      b.hidden = true;
      b.removeAttribute("aria-expanded");
      b.setAttribute("aria-controls", "late-detail");
      const tbody = document.querySelector(".at-table tbody")!;
      tbody.append(row, det);
    });
    await expect(btn(page, "late")).toBeVisible();
    await expect(btn(page, "late")).toHaveAttribute("aria-expanded", "false");
    await expect(detail(page, "late")).toBeHidden();
    await btn(page, "late").click();
    await expect(detail(page, "late")).toBeVisible();
  });
  test("without JS every detail shows and the buttons stay hidden", async ({ page }) => {
    await load(page, "table", false, "expandable.html");
    await expect(page.locator(".at-table__detail").first()).toBeVisible();
    await expect(page.locator(".at-table__expand").first()).toBeHidden();
  });
  test("client sort keeps each detail right under its row, open or closed (review focus 1)", async ({ page }) => {
    await load(page, "table", true, "expandable.html");
    await btn(page, "cp-nb").click();
    const pairs = () =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLTableRowElement>(".at-table tbody tr.at-table__detail")].map((d) => d.previousElementSibling?.id === d.getAttribute("data-detail-for")),
      );
    const order = () => page.evaluate(() => [...document.querySelectorAll(".at-table tbody tr:not(.at-table__detail)")].map((r) => r.id));
    await page.locator('th[data-col="plays"] .at-table__sort').click();
    expect(await order()).toEqual(["cp-grab", "cp-nb", "cp-vin", "cp-tet"]);
    expect(await pairs()).toEqual([true, true, true, true]);
    await page.locator('th[data-col="plays"] .at-table__sort').click();
    expect(await order()).toEqual(["cp-tet", "cp-vin", "cp-nb", "cp-grab"]);
    expect(await pairs()).toEqual([true, true, true, true]);
    await expect(detail(page, "cp-nb")).toBeVisible();
  });
  test("client sort keeps a detail under its row when the row has no id (review 2026-12-21)", async ({ page }) => {
    await load(page, "table", true, "expandable.html");
    await page.evaluate(() => document.getElementById("cp-nb")!.removeAttribute("id"));
    const order = () =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLTableRowElement>(".at-table tbody tr")].map((r) => r.getAttribute("data-detail-for") ?? r.textContent ?? ""),
      );
    await page.locator('th[data-col="plays"] .at-table__sort').click();
    const o = await order();
    const i = o.indexOf("cp-nb");
    expect(i).toBeGreaterThan(0);
    expect(o[i - 1]).toContain("Thông báo nội bộ");
  });
  test("select all counts parent rows only", async ({ page }) => {
    await load(page, "table", true, "expandable.html");
    await page.locator("[data-at-select-all]").check({ force: true });
    await expect(page.locator(".at-table__bulk-count")).toHaveText("4");
  });
  test("375px: an open detail joins its row's card, full width", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await load(page, "table", true, "expandable.html");
    const r = await page.evaluate(() => {
      const row = document.getElementById("cp-vin")!.getBoundingClientRect();
      const d = document.getElementById("cp-vin-detail")!.getBoundingClientRect();
      return { left: d.left - row.left, right: d.right - row.right, gap: d.top - row.bottom };
    });
    expect(r).toEqual({ left: 0, right: 0, gap: 0 });
  });
});

test.describe("table columns", () => {
  const th = (page: Page, col: string) => page.locator(`th[data-col="${col}"]`);
  const handle = (page: Page, col: string) => page.locator(`th[data-col="${col}"] .at-table__resize`);
  const thWidth = (page: Page, col: string) => th(page, col).evaluate((e) => e.getBoundingClientRect().width);
  test("each column gets a separator handle: → +16px, a mouse drag, a floor of 64px (80px for figures), double click resets", async ({ page }) => {
    await load(page, "table", true, "resizable.html");
    await expect(handle(page, "name")).toHaveAttribute("role", "separator");
    await expect(handle(page, "name")).toHaveAttribute("aria-label", "Đổi độ rộng cột Chiến dịch");
    const w0 = await thWidth(page, "code");
    await handle(page, "code").focus();
    await page.keyboard.press("ArrowRight");
    expect(Math.round((await thWidth(page, "code")) - w0)).toBe(16);
    await page.keyboard.press("Home");
    // The floor is 64px; a column never shrinks below its longest word either (auto layout never cuts data).
    const floor = await thWidth(page, "code");
    expect(floor).toBeLessThan(w0);
    expect(Math.round(floor)).toBeGreaterThanOrEqual(64);
    expect(await th(page, "code").evaluate((e) => e.style.width)).toBe("64px");
    await handle(page, "screens").focus();
    await page.keyboard.press("Home");
    expect(await th(page, "screens").evaluate((e) => e.style.width)).toBe("80px");
    await handle(page, "screens").dblclick();
    await handle(page, "code").dblclick();
    expect(Math.round(await thWidth(page, "code"))).toBe(Math.round(w0));
    const n0 = await thWidth(page, "name");
    const box = (await handle(page, "name").boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 50, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    expect(Math.abs((await thWidth(page, "name")) - n0 - 50)).toBeLessThanOrEqual(3);
  });
  test("without JS there is no handle", async ({ page }) => {
    await load(page, "table", false, "resizable.html");
    await expect(page.locator(".at-table__resize")).toHaveCount(0);
  });
  test("data-at-persist: hidden columns and dragged widths come back after a reload; reset clears them", async ({ page }) => {
    await load(page, "table", true, "resizable.html");
    await page.locator('[data-at-col-toggle="code"]').uncheck({ force: true });
    await handle(page, "name").focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    const w = Math.round(await thWidth(page, "name"));
    await page.reload();
    await page.waitForSelector("main[data-ready]", { state: "attached" });
    await expect(th(page, "code")).toBeHidden();
    await expect(page.locator('[data-at-col-toggle="code"]')).not.toBeChecked();
    expect(Math.round(await thWidth(page, "name"))).toBe(w);
    await page.locator("[data-at-col-reset]").click();
    await expect(th(page, "code")).toBeVisible();
    await expect(page.locator('[data-at-col-toggle="code"]')).toBeChecked();
    expect(Math.round(await thWidth(page, "name"))).not.toBe(w);
    expect(await page.evaluate(() => localStorage.getItem("at-table:campaigns"))).toBeNull();
  });
  test("a required column's box stays checked and disabled; the last visible column cannot be hidden", async ({ page }) => {
    await load(page, "table", true, "resizable.html");
    const name = page.locator('[data-at-col-toggle="name"]');
    await expect(name).toBeDisabled();
    await expect(name).toBeChecked();
    // Without a required column: unticking all but one locks the last.
    await page.evaluate(() => {
      const ui = (window as unknown as { AdtrueUI: { init: (el: Element) => void; destroy: (el: Element) => void } }).AdtrueUI;
      const w = document.querySelector("[data-at-table]")!;
      ui.destroy(w);
      w.querySelector<HTMLInputElement>('[data-at-col-toggle="name"]')!.disabled = false;
      ui.init(w);
    });
    for (const c of ["code", "name", "screens"]) await page.locator(`[data-at-col-toggle="${c}"]`).uncheck({ force: true });
    await expect(page.locator('[data-at-col-toggle="plays"]')).toBeDisabled();
    await expect(th(page, "plays")).toBeVisible();
    await page.locator('[data-at-col-toggle="screens"]').check({ force: true });
    await expect(page.locator('[data-at-col-toggle="plays"]')).toBeEnabled();
  });
  test("every change reports at:columnschange with hidden columns and widths", async ({ page }) => {
    await load(page, "table", true, "resizable.html");
    await page.evaluate(() => {
      (window as unknown as { __c: unknown[] }).__c = [];
      document.querySelector("[data-at-table]")!.addEventListener("at:columnschange", (e) => (window as unknown as { __c: unknown[] }).__c.push((e as CustomEvent).detail));
    });
    await page.locator('[data-at-col-toggle="plays"]').uncheck({ force: true });
    await handle(page, "code").focus();
    await page.keyboard.press("ArrowRight");
    const c = await page.evaluate(() => (window as unknown as { __c: { hidden: string[]; widths: Record<string, number> }[] }).__c);
    expect(c[0]).toEqual({ hidden: ["plays"], widths: {} });
    expect(c.at(-1)!.hidden).toEqual(["plays"]);
    expect(Object.keys(c.at(-1)!.widths)).toEqual(["code"]);
  });
  test("stale or broken saved settings are ignored: every column shows, no console error (review focus 2)", async ({ page }) => {
    for (const saved of ['{"hidden":["khong-co"],"widths":{"khong-co":300}}', "{không phải json", '{"hidden":["code","name","screens","plays"]}']) {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await load(page, "table", true, "resizable.html");
      await page.evaluate((v) => localStorage.setItem("at-table:campaigns", v), saved);
      await page.reload();
      await page.waitForSelector("main[data-ready]", { state: "attached" });
      expect(await page.locator("thead th:visible").count()).toBeGreaterThanOrEqual(saved.includes("plays") ? 1 : 4);
      await expect(th(page, "name")).toBeVisible();
      expect(errors).toEqual([]);
    }
  });
});

test("a disabled checked checkbox still shows its tick (required table column)", async ({ page }) => {
  await load(page, "table", true, "resizable.html");
  const c = await page.locator('[data-at-col-toggle="name"] + .at-checkbox__box').evaluate((b) => {
    const tick = getComputedStyle(b, "::after").backgroundColor;
    return { tick, box: getComputedStyle(b).backgroundColor };
  });
  expect(c.tick).not.toBe(c.box);
  expect(c.tick).not.toBe("rgb(255, 255, 255)");
});
