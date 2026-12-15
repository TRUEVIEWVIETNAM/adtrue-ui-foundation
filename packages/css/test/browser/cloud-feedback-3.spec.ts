import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

const open = async (page: Page, component: string, file: string, width = 1280, js = false, theme: "light" | "dark" = "light") => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(harnessUrl(component, file, { js, theme }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const css = (page: Page, sel: string, prop: string) => page.locator(sel).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);
const token = (page: Page, name: string) =>
  page.evaluate((n) => {
    const p = document.createElement("span");
    p.style.color = `var(${n})`;
    document.body.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  }, name);

const SUB = (n: number) =>
  Array.from({ length: n }, (_, i) => `<li><a class="at-sidebar__subitem" href="#r${i}">Mục báo cáo số ${i + 1}</a></li>`).join("");
const group = (n: number) =>
  `<details class="at-sidebar__group"><summary class="at-sidebar__item"><svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-chart-bar"/></svg><span class="at-sidebar__label">Báo cáo</span><svg class="at-icon at-sidebar__chevron" width="16" height="16" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-chevron-down"/></svg></summary><ul class="at-sidebar__sub">${SUB(n)}</ul></details>`;

test.describe("sidebar flyout (67)", () => {
  test("flyout stays above positioned content", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 1000, true);
    await page.locator(".at-sidebar__nav").evaluate((n, g) => n.insertAdjacentHTML("beforeend", g), group(3));
    await page
      .locator(".at-shell__main")
      .evaluate((m) => m.insertAdjacentHTML("afterbegin", '<div id="blocker" style="position:relative;height:2000px;background:#fff"></div>'));
    await page.locator(".at-sidebar__group > summary").hover();
    const item = page.locator(".at-sidebar__subitem").nth(1);
    await expect(item).toBeVisible();
    const box = (await item.boundingBox())!;
    const hit = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest(".at-sidebar__sub"), [box.x + box.width / 2, box.y + box.height / 2]);
    expect(hit).toBe(true);
  });

  test("overlays still cover the sidebar", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 1000, true);
    const z = Number(await css(page, ".at-shell__sidebar", "z-index"));
    const overlay = Number(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--at-z-overlay")));
    expect(z).toBe(1101);
    expect(z).toBeLessThan(overlay);
  });

  test("long flyout fits the viewport and scrolls", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 768, true);
    await page.locator(".at-sidebar__nav").evaluate((n, g) => n.insertAdjacentHTML("beforeend", g), group(30));
    await page.locator(".at-sidebar__group > summary").hover();
    const sub = page.locator(".at-sidebar__group .at-sidebar__sub");
    await expect(sub).toHaveAttribute("data-at-placed", "");
    const box = (await sub.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(800);
    expect(await css(page, ".at-sidebar__group .at-sidebar__sub", "overflow-y")).toBe("auto");
    expect(await sub.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  });
});

const early = (page: Page, rule: string) => page.evaluate((r) => document.head.insertAdjacentHTML("afterbegin", `<style>${r}</style>`), rule);
const inject = (page: Page, sel: string, html: string) => page.locator(sel).first().evaluate((e, h) => e.insertAdjacentHTML("beforeend", h), html);

test.describe("links yield to project classes (68, 43)", () => {
  test("a project class beats the base link rule whatever the load order", async ({ page }) => {
    await open(page, "table", "basic.html");
    await early(page, ".cloud-bar { color: rgb(1, 2, 3) }");
    await inject(page, "main", '<p><a class="cloud-bar" id="own" href="#">x</a></p>');
    expect(await css(page, "#own", "color")).toBe("rgb(1, 2, 3)");
  });

  test("a project class beats the table link rule", async ({ page }) => {
    await open(page, "table", "basic.html");
    await early(page, ".cloud-bar { color: rgb(1, 2, 3) }");
    await inject(page, ".at-table tbody td:not(.at-table__actions)", '<a class="cloud-bar" id="own" href="#">x</a>');
    await inject(page, ".at-table tbody td.at-table__actions", '<a class="cloud-bar" id="own2" href="#">y</a>');
    expect(await css(page, "#own", "color")).toBe("rgb(1, 2, 3)");
    expect(await css(page, "#own2", "color")).toBe("rgb(1, 2, 3)");
  });

  test("plain links still take the link token; in a cell they are text coloured, underlined on hover", async ({ page }) => {
    await open(page, "table", "basic.html");
    await inject(page, "main", '<p><a id="plain" href="#">x</a></p>');
    await inject(page, ".at-table tbody td:not(.at-table__actions)", '<a id="cell" href="#">x</a>');
    expect(await css(page, "#plain", "color")).toBe(await token(page, "--at-color-link"));
    expect(await css(page, "#cell", "color")).toBe(await token(page, "--at-color-text"));
    expect(await css(page, "#cell", "text-decoration-line")).toBe("none");
    await page.locator("#cell").hover();
    expect(await css(page, "#cell", "text-decoration-line")).toBe("underline");
  });

  test("prose links keep the underline", async ({ page }) => {
    await open(page, "table", "basic.html");
    await inject(page, "main", '<p><a id="plain" href="#">x</a></p>');
    expect(await css(page, "#plain", "text-decoration-line")).toBe("underline");
  });

  test("dark regions keep their link colour over a host a {} rule", async ({ page }) => {
    await open(page, "sidebar", "basic.html");
    await early(page, "a { color: rgb(0, 0, 255) }");
    await inject(page, ".at-sidebar", '<a id="side" href="#">x</a>');
    await inject(page, "main", '<div class="at-alert at-alert--filled" role="status"><p>Đã lưu <a id="alert" href="#">xem</a></p></div>');
    expect(await css(page, "#side", "color")).not.toBe("rgb(0, 0, 255)");
    expect(await css(page, "#side", "color")).toBe(await css(page, ".at-sidebar", "color"));
    expect(await css(page, "#alert", "color")).not.toBe("rgb(0, 0, 255)");
  });
});

const menu = (end: boolean) => `<details class="at-menu${end ? " at-menu--end" : ""}" data-at-menu><summary class="at-menu__trigger at-icon-btn" aria-haspopup="menu" aria-label="Thao tác">⋮</summary><div class="at-menu__content" role="menu" aria-label="Thao tác"><a class="at-menu__item" role="menuitem" href="#">Sửa</a><a class="at-menu__item" role="menuitem" href="#">Nhân bản</a><a class="at-menu__item" role="menuitem" href="#">Tải nhật ký</a><a class="at-menu__item" role="menuitem" href="#">Xoá</a></div></details>`;

const menuOnTop = async (page: Page, cell: string, end = false) => {
  await page.locator(cell).first().evaluate((c, m) => {
    c.innerHTML = m;
    (window as unknown as { AdtrueUI: { init: (n: Node) => void } }).AdtrueUI.init(c);
  }, menu(end));
  await page.locator(`${cell} summary`).first().click();
  const last = page.locator(".at-menu[open] .at-menu__item").last();
  await expect(last).toBeVisible();
  // Measure once the opening animation and placement have settled.
  await page.locator(".at-menu[open] .at-menu__content").evaluate((c) => Promise.all(c.getAnimations({ subtree: true }).map((a) => a.finished)));
  // The menu is placed by script (position: fixed); wait until it sits inside the viewport and stops moving.
  const rect = () => last.evaluate((e) => JSON.stringify(e.getBoundingClientRect()));
  await expect.poll(async () => { const a = await rect(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(r))); return a === (await rect()) && JSON.parse(a).x >= 0; }).toBe(true);
  const b = (await last.boundingBox())!;
  return page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest(".at-menu__content"), [b.x + b.width / 2, b.y + b.height / 2]);
};

test.describe("open row menu in a sticky column (51)", () => {
  test("sticky last column: the open menu is not covered by the next row", async ({ page }) => {
    await open(page, "table", "sticky-last-col.html", 1024, true);
    expect(await menuOnTop(page, ".at-table tbody tr:first-child > :last-child", true)).toBe(true);
  });
  test("sticky first column: the open menu is not covered by the next row", async ({ page }) => {
    await open(page, "table", "sticky-first-col.html", 1024, true);
    expect(await menuOnTop(page, ".at-table tbody tr:first-child > :first-child")).toBe(true);
  });
});

const wideTable = (cols: number, cell: (i: number) => string) =>
  `<div class="at-table-wrap" id="wide"><table class="at-table"><thead><tr>${Array.from({ length: cols }, (_, i) => `<th scope="col">${i === cols - 1 ? "Thao tác" : `Cột ${i + 1}`}</th>`).join("")}</tr></thead><tbody><tr>${Array.from({ length: cols }, (_, i) => `<td data-label="c${i}">${cell(i)}</td>`).join("")}</tr></tbody></table></div>`;

test.describe("plain tables do not squeeze words (16)", () => {
  test("a 16-column table keeps whole words at 1024px", async ({ page }) => {
    await open(page, "table", "basic.html", 1024);
    await page.locator("main").evaluate((m, h) => (m.innerHTML = h), wideTable(16, (i) => (i === 15 ? "Thao tác" : "Màn hình Vincom tầng trệt khu B")));
    const cell = page.locator("#wide td").last();
    const word = await page.evaluate(() => {
      const s = document.createElement("span");
      s.textContent = "Thao";
      s.style.whiteSpace = "nowrap";
      document.querySelector("#wide td:last-child")!.append(s);
      const w = s.getBoundingClientRect().width;
      s.remove();
      return w;
    });
    const content = await cell.evaluate((td) => {
      const cs = getComputedStyle(td);
      return td.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    });
    expect(content).toBeGreaterThanOrEqual(word - 0.5);
  });

  test("a long unbroken value scrolls inside the wrapper, never the page", async ({ page }) => {
    await open(page, "table", "basic.html", 1024);
    await page.locator("main").evaluate((m, h) => (m.innerHTML = h), wideTable(3, (i) => (i === 1 ? "https://cdn.example.com/" + "a".repeat(200) : "Màn hình")));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(await css(page, "#wide", "overflow-x")).toBe("auto");
  });

  test("phones keep overflow-wrap anywhere", async ({ page }) => {
    await open(page, "table", "basic.html", 375);
    expect(await css(page, ".at-table td", "overflow-wrap")).toBe("anywhere");
  });
});

test.describe("metric (61)", () => {
  test("value is 2xl by default and 40px with --display", async ({ page }) => {
    await open(page, "metric", "basic.html");
    expect(await css(page, ".at-metric:not(.at-metric--display) .at-metric__value", "font-size")).toBe("24px");
    expect(await css(page, ".at-metric--display .at-metric__value", "font-size")).toBe("40px");
    expect(await css(page, ".at-metric--display .at-metric__value", "line-height")).toBe("48px");
  });

  test("metric draws no frame of its own", async ({ page }) => {
    await open(page, "metric", "basic.html");
    expect(await css(page, ".at-metric", "border-top-width")).toBe("0px");
    expect(await css(page, ".at-metric", "box-shadow")).toBe("none");
    expect(await css(page, ".at-metric", "padding-top")).toBe("0px");
  });

  test("delta colours match the stat strip", async ({ page }) => {
    await open(page, "metric", "states.html");
    expect(await css(page, ".at-metric__delta--up", "color")).toBe(await token(page, "--at-color-success-light-text"));
    expect(await css(page, ".at-metric__delta--down", "color")).toBe(await token(page, "--at-color-danger-light-text"));
  });

  test("a long value wraps inside a 280px card", async ({ page }) => {
    await open(page, "metric", "longtext.html", 375);
    for (const card of await page.locator(".at-card").all()) expect(await card.evaluate((c) => c.scrollWidth <= c.clientWidth)).toBe(true);
  });
});

test.describe("AdtrueUI.alert() (62)", () => {
  const tell = (page: Page, opts: object, triggerId = "trigger") =>
    page.evaluate(
      ([o, id]) => {
        let b = document.getElementById(id as string);
        if (!b) {
          b = document.createElement("button");
          b.id = id as string;
          b.textContent = "Lưu";
          document.querySelector("main")!.append(b);
        }
        b.focus();
        const w = window as unknown as { __done?: boolean | string; AdtrueUI: { alert: (o: object) => Promise<void> } };
        w.__done = false;
        w.AdtrueUI.alert(o as object).then(() => (w.__done = document.querySelector("dialog.at-confirm[data-at-generated]") ? "still-open" : true));
      },
      [opts, triggerId] as const,
    );
  const done = (page: Page) => page.evaluate(() => (window as unknown as { __done?: boolean | string }).__done);
  const dialog = (page: Page) => page.locator("dialog.at-confirm[data-at-generated]");

  test("one OK button that takes focus; resolves once the dialog is gone; focus returns", async ({ page }) => {
    await open(page, "confirm", "basic.html", 1280, true);
    await tell(page, { title: "Đã lưu lịch phát" });
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page)).toHaveAttribute("role", "alertdialog");
    await expect(dialog(page)).toHaveAccessibleName("Đã lưu lịch phát");
    await expect(dialog(page).locator(".at-btn")).toHaveCount(1);
    await expect(dialog(page).locator(".at-btn")).toHaveText("Đồng ý");
    await expect(dialog(page).locator(".at-btn")).toBeFocused();
    await dialog(page).locator(".at-btn").click();
    await expect.poll(() => done(page)).toBe(true);
    await expect(page.locator("#trigger")).toBeFocused();
  });

  test("Esc also resolves", async ({ page }) => {
    await open(page, "confirm", "basic.html", 1280, true);
    await tell(page, { title: "Đã lưu" });
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect.poll(() => done(page)).toBe(true);
  });

  test("English page says OK; danger shows the warning icon and a danger button", async ({ page }) => {
    await open(page, "confirm", "basic.html", 1280, true);
    await page.evaluate(() => (document.documentElement.lang = "en"));
    await tell(page, { title: "Upload failed", text: "The file is larger than 2 GB.", danger: true });
    await expect(dialog(page).locator(".at-btn")).toHaveText("OK");
    await expect(dialog(page).locator(".at-confirm__icon")).toHaveCount(1);
    await expect(dialog(page).locator(".at-btn--danger")).toBeFocused();
    await expect(dialog(page)).toHaveAccessibleDescription("The file is larger than 2 GB.");
  });

  test("an alert over an open confirm returns focus to the confirm", async ({ page }) => {
    await open(page, "confirm", "basic.html", 1280, true);
    await page.evaluate(() => {
      void (window as unknown as { AdtrueUI: { confirm: (o: object) => Promise<boolean> } }).AdtrueUI.confirm({ title: "Gửi duyệt?" });
    });
    const ok = page.locator("dialog.at-confirm[data-at-generated] .at-btn--filled").first();
    await expect(ok).toBeFocused();
    await page.evaluate(() => {
      void (window as unknown as { AdtrueUI: { alert: (o: object) => Promise<void> } }).AdtrueUI.alert({ title: "Thiếu tên lịch" });
    });
    await expect(page.locator("dialog.at-confirm[data-at-generated]")).toHaveCount(2);
    await page.locator("dialog.at-confirm[data-at-generated]").last().locator(".at-btn").click();
    await expect(page.locator("dialog.at-confirm[data-at-generated]")).toHaveCount(1);
    await expect(ok).toBeFocused();
  });
});

test.describe("empty table cell (63)", () => {
  test("centred, muted, roomy from 768px", async ({ page }) => {
    await open(page, "table", "empty.html", 1024);
    const cell = ".at-table td.at-table__empty";
    expect(await css(page, cell, "text-align")).toBe("center");
    expect(await css(page, cell, "color")).toBe(await token(page, "--at-color-text-muted"));
    expect(await css(page, cell, "padding-top")).toBe("32px");
  });

  test("phones show it without a label or card chrome", async ({ page }) => {
    await open(page, "table", "empty.html", 375);
    const cell = page.locator(".at-table td.at-table__empty").first();
    expect(await cell.evaluate((e) => getComputedStyle(e, "::before").content)).toBe("none");
    expect(await cell.evaluate((e) => getComputedStyle(e).display)).toBe("block");
    expect(await cell.evaluate((e) => getComputedStyle(e.closest("tr")!).borderTopWidth)).toBe("0px");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe("toned numbers in tables (65)", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`toned numbers use the light-text colour, medium weight, and reach 4.5:1 on every row background (${theme})`, async ({ page }) => {
      await open(page, "table", "num-tones.html", 1024, false, theme);
      for (const c of ["success", "danger", "warning"]) {
        const sel = `.at-table__num--${c}`;
        expect(await css(page, sel, "color")).toBe(await token(page, `--at-color-${c}-light-text`));
        expect(await css(page, sel, "font-weight")).toBe("500");
      }
      const ratios = await page.evaluate(() => {
        const lum = (rgb: string) => {
          const [r, g, b] = rgb.match(/[\d.]+/g)!.slice(0, 3).map(Number).map((v) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const bg = (e: Element | null): string => {
          for (; e; e = e.parentElement) {
            const c = getComputedStyle(e).backgroundColor;
            if (c && !/rgba\(.*,\s*0\)$/.test(c) && c !== "transparent") return c;
          }
          return "rgb(255, 255, 255)";
        };
        const out: number[] = [];
        const measure = () => {
          for (const td of document.querySelectorAll("[class*='at-table__num--']")) {
            const a = lum(getComputedStyle(td).color), b = lum(bg(td));
            out.push((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
          }
        };
        measure();
        for (const tr of document.querySelectorAll(".at-table tbody tr")) tr.setAttribute("aria-selected", "true");
        measure();
        return out;
      });
      for (const r of ratios) expect(r).toBeGreaterThanOrEqual(4.5);
    });
  }
});

test.describe("category colours (42)", () => {
  test("a schedule block in a category colour keeps white text at 4.5:1 in dark mode", async ({ page }) => {
    await open(page, "schedule", "states.html", 1280, false, "dark");
    const block = "[aria-labelledby=\"ss-5\"] .at-schedule__block";
    expect(await css(page, block, "color")).toBe("rgb(255, 255, 255)");
    expect(await css(page, block, "background-color")).toBe("rgb(180, 83, 9)");
  });
});

test.describe("record pager (69)", () => {
  test("fits at 375px, keeps the counter on one line, and skips the disabled end in Tab order", async ({ page }) => {
    await open(page, "button-group", "record-pager.html", 375);
    expect(await page.evaluate(() => { const m = document.querySelector("main")!; return m.scrollWidth <= m.clientWidth; })).toBe(true);
    const counters = page.locator("[data-at-counter]");
    expect(await counters.count()).toBe(2);
    for (const c of await counters.all()) {
      const lines = await c.evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)));
      expect(lines).toBe(1);
    }
    // The first record: "previous" is a disabled <button>, named, out of the Tab order.
    const disabled = page.locator(".at-btn-group :disabled");
    await expect(disabled).toHaveCount(1);
    await expect(disabled).toHaveAccessibleName("Lịch trước");
    await page.locator("a[href='?item=1']").focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(page.locator("a[href='?item=2']")).toBeFocused();
    await expect(page.locator('.at-btn-group[role="group"]').first()).toHaveAccessibleName("Chuyển lịch chờ duyệt");
    await expect(page.locator("summary.at-menu__trigger.at-icon-btn").first()).toHaveAccessibleName("Thao tác khác");
  });
});
