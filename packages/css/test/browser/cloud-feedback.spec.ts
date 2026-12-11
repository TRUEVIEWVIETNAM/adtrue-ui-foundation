import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

// Fixes from the AdTRUE Cloud migration feedback (1.16.0): table, field hint, group legend, menu trigger.
test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const open = async (page: Page, component: string, file: string, width = 1024, js = false) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(harnessUrl(component, file, { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test("table wrap scrolls sideways from 768px", async ({ page }) => {
  await open(page, "table", "basic.html");
  expect(await page.locator(".at-table-wrap").evaluate((w) => getComputedStyle(w).overflowX)).toBe("auto");
});

test("header cells wrap; num, actions and select headers do not", async ({ page }) => {
  await open(page, "table", "basic.html");
  const ws = (sel: string) => page.locator(sel).first().evaluate((th) => getComputedStyle(th).whiteSpace);
  expect(await ws("th[data-col='name']")).toBe("normal");
  expect(await ws("th.at-table__num")).toBe("nowrap");
  expect(await ws("th.at-table__actions")).toBe("nowrap");
  expect(await ws("th.at-table__select")).toBe("nowrap");
});

test("a sticky-first-col matrix keeps one-line headers and scrolls sideways", async ({ page }) => {
  await open(page, "table", "sticky-first-col.html", 800);
  expect(await page.locator("thead th:nth-child(3)").evaluate((th) => getComputedStyle(th).whiteSpace)).toBe("nowrap");
});

// With JS (the real case) menus are placed with position: fixed, so the scrolling wrapper does not clip them.
test("a menu in the last table row is not clipped by the scrolling wrap", async ({ page }) => {
  await open(page, "table", "basic.html", 1024, true);
  await page.locator("tbody tr:last-child td.at-table__actions").evaluate((td) => {
    td.innerHTML =
      '<details class="at-menu at-menu--end" data-at-menu><summary class="at-menu__trigger">Thêm</summary>' +
      '<div class="at-menu__content" role="menu"><a class="at-menu__item" role="menuitem" href="#">Sửa</a><a class="at-menu__item" role="menuitem" href="#">Xoá</a><a class="at-menu__item" role="menuitem" href="#">Tạm dừng</a></div></details>';
    (window as unknown as { AdtrueUI: { init: (el: Element) => void } }).AdtrueUI.init(td);
  });
  await page.locator("tbody tr:last-child .at-menu__trigger").click();
  const content = page.locator("tbody tr:last-child .at-menu__content");
  await expect(content).toBeVisible();
  await page.waitForTimeout(100);
  const visible = await content.evaluate((menu) => {
    const r = menu.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.bottom - 4);
    return !!hit && menu.contains(hit);
  });
  expect(visible).toBe(true);
});

for (const c of ["radio-card", "checkbox-card"]) {
  test(`${c} group legend does not float into the card grid`, async ({ page }) => {
    await open(page, c, "basic.html", 1000);
    // Bootstrap / Tabler reboot: legend { float: left; width: 100% }
    await page.addStyleTag({ content: "legend { float: left; width: 100%; }" });
    const boxes = await page.locator(`.at-${c}__group`).first().evaluate((g) => {
      const fs = g.getBoundingClientRect();
      return { fsX: Math.round(fs.left), cards: [...g.querySelectorAll(`label`)].filter((l) => l.parentElement === g).map((l) => Math.round(l.getBoundingClientRect().top)), firstX: Math.round(g.querySelector(":scope > label")!.getBoundingClientRect().left) };
    });
    expect(boxes.firstX).toBe(boxes.fsX);
    expect(new Set(boxes.cards).size).toBe(1);
  });
}

test("hint text with inline elements flows as one paragraph", async ({ page }) => {
  await open(page, "form-field", "basic.html");
  const r = await page.locator(".at-field").first().evaluate((f) => {
    f.insertAdjacentHTML("beforeend", '<p class="at-field__hint" id="probe-h">Gõ <em>%name</em> rồi bấm Lưu để tiếp tục</p>');
    const p = document.getElementById("probe-h")!;
    const before = document.createRange();
    before.selectNodeContents(p.firstChild!);
    const em = p.querySelector("em")!.getBoundingClientRect();
    const t = before.getBoundingClientRect();
    return { display: getComputedStyle(p).display, sameLine: Math.abs(em.top - t.top) < 2, gap: em.left - t.right };
  });
  expect(r.display).toBe("block");
  expect(r.sameLine).toBe(true);
  expect(r.gap).toBeLessThan(6);
});

test("error with an icon stays a flex row", async ({ page }) => {
  await open(page, "form-field", "states.html");
  expect(await page.locator("#ff-2-e").evaluate((e) => getComputedStyle(e).display)).toBe("flex");
});

for (const [c, f] of [["dropdown-menu", "basic.html"], ["topbar", "account.html"]]) {
  test(`menu triggers show a pointer (${c})`, async ({ page }) => {
    await open(page, c, f);
    const cursors = await page.locator(".at-menu__trigger").evaluateAll((els) => els.map((e) => getComputedStyle(e).cursor));
    expect(cursors.length).toBeGreaterThan(0);
    expect(cursors.every((x) => x === "pointer")).toBe(true);
  });
}

// Final review of 1.16.0: side effects of the scrolling table wrapper.
test("a sticky-header table still sticks to the viewport when the page scrolls", async ({ page }) => {
  await open(page, "table", "basic.html", 1280);
  await page.evaluate(() => {
    document.querySelector(".at-table")!.classList.add("at-table--sticky-header");
    const tbody = document.querySelector(".at-table tbody")!;
    for (let i = 0; i < 6; i++) tbody.append(...[...tbody.rows].map((r) => r.cloneNode(true)));
    document.body.style.paddingBottom = "2000px";
  });
  const thTop = await page.evaluate(() => {
    const th = document.querySelector(".at-table thead th")!;
    window.scrollTo(0, th.getBoundingClientRect().top + window.scrollY + 300);
    return th.getBoundingClientRect().top;
  });
  expect(Math.abs(thTop)).toBeLessThanOrEqual(1);
});

test("a no-stack table scrolls inside its wrapper on phones", async ({ page }) => {
  await open(page, "table", "basic.html", 360);
  await page.evaluate(() => {
    document.querySelector(".at-table")!.classList.add("at-table--no-stack");
    (document.querySelector(".at-table tbody td[data-label='Màn hình']") as HTMLElement).style.minWidth = "700px";
  });
  const r = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, view: document.documentElement.clientWidth, wrap: getComputedStyle(document.querySelector(".at-table-wrap")!).overflowX }));
  expect(r.wrap).toBe("auto");
  expect(r.page).toBeLessThanOrEqual(r.view);
});

test("a tooltip in the actions column stays inside the scrolling wrapper", async ({ page }) => {
  await open(page, "table", "basic.html", 1024);
  const r = await page.locator("tbody tr:first-child td.at-table__actions").evaluate((td) => {
    td.innerHTML = '<span class="at-tooltip" data-state="open"><button class="at-icon-btn" type="button" aria-describedby="tt-probe">⋯</button><span class="at-tooltip__content" role="tooltip" id="tt-probe">Xem chi tiết màn hình và lịch phát hôm nay</span></span>';
    const wrap = td.closest(".at-table-wrap")!;
    const tip = td.querySelector(".at-tooltip__content")!.getBoundingClientRect();
    return { grows: wrap.scrollWidth > wrap.clientWidth, tipRight: tip.right, wrapRight: wrap.getBoundingClientRect().right };
  });
  expect(r.grows).toBe(false);
  expect(r.tipRight).toBeLessThanOrEqual(r.wrapRight);
});

test("the table's contact shadow is not cut below by the scrolling wrapper, and the table does not move", async ({ page }) => {
  await open(page, "table", "basic.html", 1024);
  const r = await page.evaluate(() => {
    const wrap = document.querySelector(".at-table-wrap")!;
    const table = wrap.querySelector(".at-table")!.getBoundingClientRect();
    const w = wrap.getBoundingClientRect();
    const parent = wrap.parentElement!.getBoundingClientRect();
    const cs = getComputedStyle(wrap.parentElement!);
    return { below: w.bottom - table.bottom, left: table.left - w.left, right: w.right - table.right, tableLeft: table.left, parentLeft: parent.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth) };
  });
  expect(r.below).toBeGreaterThanOrEqual(3);
  expect(Math.abs(r.tableLeft - r.parentLeft)).toBeLessThanOrEqual(0.5);
});
