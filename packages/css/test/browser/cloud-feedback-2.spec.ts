import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";
import { contrastRatio } from "../../../tokens/src/contrast";

// AdTRUE Cloud migration feedback, batch 2 group A: small CSS fixes and additions.
test.beforeEach(({}, info) => test.skip(info.project.name !== "light"));

const open = async (page: Page, component: string, file: string, width = 1024, js = false) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(harnessUrl(component, file, { js, theme: "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};
const css = (page: Page, sel: string, prop: string) =>
  page.locator(sel).first().evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

const PRESSED = '<div class="at-tabs at-tabs--pills at-tabs--flush" data-at-tabs><div class="at-tabs__list" role="group" aria-label="Khoảng thời gian"><button class="at-tabs__tab" type="button" aria-pressed="true">7 ngày</button><button class="at-tabs__tab" type="button" aria-pressed="false">14 ngày</button></div></div>';
// Pills are deprecated since 1.18 (feedback 89) and no example uses them; the styling stays for existing markup.
const CURRENT = '<div class="at-tabs at-tabs--pills"><nav class="at-tabs__list" aria-label="Khoảng"><a class="at-tabs__tab" href="?range=day" aria-current="page">Hôm nay</a></nav></div>';
const pressed = async (page: Page) => {
  await open(page, "tabs", "toolbar.html");
  await page.locator("main").evaluate((m, h) => m.insertAdjacentHTML("beforeend", h), PRESSED + CURRENT);
};

test.describe("tabs: flush and aria-pressed", () => {
  test("flush tabs have no gap under the list", async ({ page }) => {
    await open(page, "tabs", "toolbar.html");
    expect(await css(page, ".at-tabs--flush .at-tabs__list", "margin-bottom")).toBe("0px");
    const [tabs, select] = await Promise.all([
      page.locator(".at-tabs--flush").first().boundingBox(),
      page.locator(".at-btn").first().boundingBox(),
    ]);
    expect(Math.abs(tabs!.y + tabs!.height - (select!.y + select!.height))).toBeLessThanOrEqual(1);
  });

  test("aria-pressed=true looks like the selected pill", async ({ page }) => {
    await pressed(page);
    const current = await css(page, '.at-tabs--pills .at-tabs__tab[aria-current="page"]', "background-color");
    expect(await css(page, '.at-tabs__tab[aria-pressed="true"]', "background-color")).toBe(current);
    expect(await css(page, '.at-tabs__tab[aria-pressed="false"]', "background-color")).not.toBe(current);
  });

  test("pressed tab stays visible with forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await pressed(page);
    expect(await css(page, '.at-tabs__tab[aria-pressed="true"]', "outline-style")).not.toBe("none");
    expect(await css(page, '.at-tabs__tab[aria-pressed="false"]', "outline-style")).toBe("none");
  });
});

test.describe("chip as button or link", () => {
  const look = (page: Page, sel: string) =>
    page.locator(sel).first().evaluate((el) => {
      const s = getComputedStyle(el);
      return { bg: s.backgroundColor, fg: s.color, border: s.borderTopColor, font: s.fontFamily, size: s.fontSize };
    });

  test("pressed and current chips match a checked chip; unpressed match an unchecked one", async ({ page }) => {
    await open(page, "chip", "basic.html");
    const on = await look(page, ".at-chip__input:checked + .at-chip__label");
    const off = await look(page, ".at-chip__input:not(:checked):not(:disabled) + .at-chip__label");
    await open(page, "chip", "states.html");
    const onLight = await look(page, ".at-chip--light .at-chip__input:checked + .at-chip__label");
    await open(page, "chip", "filter-buttons.html");
    expect(await look(page, 'button.at-chip__label[aria-pressed="true"]')).toEqual(on);
    expect(await look(page, 'a.at-chip__label[aria-current="page"]')).toEqual(onLight);
    expect(await look(page, 'button.at-chip__label[aria-pressed="false"]:not(:disabled)')).toEqual(off);
    expect(await look(page, "a.at-chip__label:not([aria-current])")).toEqual(off);
  });

  test("chip link has no underline and a pointer", async ({ page }) => {
    await open(page, "chip", "filter-buttons.html");
    expect(await css(page, "a.at-chip__label", "text-decoration-line")).toBe("none");
    expect(await css(page, "a.at-chip__label", "cursor")).toBe("pointer");
    expect(await css(page, "button.at-chip__label", "cursor")).toBe("pointer");
  });

  test("disabled chip button looks locked and ignores hover", async ({ page }) => {
    await open(page, "chip", "states.html");
    const locked = await look(page, ".at-chip__input:disabled + .at-chip__label");
    await open(page, "chip", "filter-buttons.html");
    const btn = page.locator("button.at-chip__label:disabled").first();
    expect(await look(page, "button.at-chip__label:disabled")).toEqual(locked);
    await btn.hover({ force: true });
    expect(await look(page, "button.at-chip__label:disabled")).toEqual(locked);
    expect(await css(page, "button.at-chip__label:disabled", "cursor")).toBe("not-allowed");
  });

  test("pressed chip stays visible with forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await open(page, "chip", "filter-buttons.html");
    expect(await css(page, 'button.at-chip__label[aria-pressed="true"]', "outline-style")).not.toBe("none");
    expect(await css(page, 'a.at-chip__label[aria-current="page"]', "outline-style")).not.toBe("none");
    expect(await css(page, 'button.at-chip__label[aria-pressed="false"]', "outline-style")).toBe("none");
  });
});

test.describe("segmented as links", () => {
  const look = (page: Page, sel: string) =>
    page.locator(sel).first().evaluate((el) => {
      const s = getComputedStyle(el);
      return { bg: s.backgroundColor, fg: s.color, border: s.borderTopColor, shadow: s.boxShadow };
    });

  test("current link matches the checked option, others the unchecked ones", async ({ page }) => {
    await open(page, "segmented", "basic.html");
    const on = await look(page, ".at-segmented__input:checked + .at-segmented__label");
    const off = await look(page, ".at-segmented__input:not(:checked) + .at-segmented__label");
    await open(page, "segmented", "links.html");
    expect(await look(page, '.at-segmented__label[aria-current="page"]')).toEqual(on);
    expect(await look(page, ".at-segmented__label:not([aria-current])")).toEqual(off);
    expect(await css(page, ".at-segmented__label", "text-decoration-line")).toBe("none");
  });

  test("a focused segmented link shows the focus ring", async ({ page }) => {
    await open(page, "segmented", "links.html");
    await page.locator(".at-segmented__label").nth(1).focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    expect(await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)).toBe("solid");
  });
});

test.describe("grid main / aside", () => {
  const cells = (page: Page, grid: string) =>
    page.locator(`${grid} > .at-grid__cell`).evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ x: r.left, y: r.top, w: r.width, b: r.bottom })));

  test("main-aside is 2fr 1fr from 1024px", async ({ page }) => {
    await open(page, "grid", "main-aside.html", 1280);
    const [a, b] = await cells(page, ".at-grid--main-aside");
    expect(a.w / b.w).toBeGreaterThan(1.9);
    expect(a.w / b.w).toBeLessThan(2.1);
    expect(Math.round(a.y)).toBe(Math.round(b.y));
  });

  test("main-aside is one column below 1024px", async ({ page }) => {
    await open(page, "grid", "main-aside.html", 1000);
    const [a, b] = await cells(page, ".at-grid--main-aside");
    expect(Math.round(a.x)).toBe(Math.round(b.x));
    expect(b.y).toBeGreaterThanOrEqual(a.b);
  });

  test("aside-main puts the narrow column first", async ({ page }) => {
    await open(page, "grid", "main-aside.html", 1280);
    const [a, b] = await cells(page, ".at-grid--aside-main");
    expect(b.w / a.w).toBeGreaterThan(1.9);
    expect(a.x).toBeLessThan(b.x);
  });

  test("a long unbreakable line does not widen the main column", async ({ page }) => {
    await open(page, "grid", "main-aside.html", 1280);
    const r = await page.locator(".at-grid--main-aside").first().evaluate((g) => {
      g.querySelector(".at-grid__cell")!.insertAdjacentHTML("beforeend", `<p>${"x".repeat(300)}</p>`);
      const [a, b] = [...g.children].map((c) => c.getBoundingClientRect().width);
      return { ratio: a / b, grid: g.getBoundingClientRect().width, parent: g.parentElement!.getBoundingClientRect().width };
    });
    expect(r.ratio).toBeLessThan(2.1);
    expect(r.grid).toBeLessThanOrEqual(r.parent);
  });
});

test.describe("select in a filter row", () => {
  const long = "Công ty TNHH Truyền thông Quảng cáo Ngoài trời Việt Nam số 1";
  const field = (id: string, opt: string) =>
    `<div class="at-field"><label class="at-field__label" for="${id}">Lọc</label><div class="at-field__control"><div class="at-select"><select class="at-select__control" id="${id}"><option>${opt}</option></select></div></div></div>`;
  const mount = (page: Page, html: string) =>
    page.locator("main").evaluate((m, h) => {
      m.innerHTML = h;
    }, html);

  test("filter-row select field stops at 16rem; short ones keep their width", async ({ page }) => {
    await open(page, "stack", "basic.html", 1280);
    await mount(page, `<div class="at-stack at-stack--row at-stack--wrap at-stack--align-end">${field("f1", long)}${field("f2", "Mới")}</div>`);
    const [a, b] = await page.locator(".at-stack--row > .at-field").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
    expect(Math.round(a)).toBe(256);
    expect(b).toBeLessThan(256);
  });

  test("a bare select in a row does not stretch", async ({ page }) => {
    await open(page, "stack", "basic.html", 1280);
    await mount(page, `<div class="at-stack at-stack--row"><div class="at-select"><select class="at-select__control" aria-label="Lọc"><option>${long}</option></select></div><button class="at-btn" type="button">Lọc</button></div>`);
    expect((await page.locator(".at-stack--row > .at-select").boundingBox())!.width).toBeLessThanOrEqual(256);
  });

  test("a select field outside a row is still full width", async ({ page }) => {
    await open(page, "stack", "basic.html", 1280);
    await mount(page, `<form class="at-stack">${field("f3", "Mới")}</form>`);
    const w = await page.locator(".at-field").evaluate((f) => [f.getBoundingClientRect().width, f.parentElement!.getBoundingClientRect().width]);
    expect(Math.round(w[0])).toBe(Math.round(w[1]));
  });
});

test.describe("skip link", () => {
  test("skip link is hidden until focused, then sits above the topbar", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 1280, true);
    const link = page.locator(".at-shell > .at-skip-link");
    expect((await link.boundingBox())!.width).toBeLessThanOrEqual(1);
    await page.locator("body").press("Tab");
    expect(await link.evaluate((a) => a === document.activeElement)).toBe(true);
    const box = (await link.boundingBox())!;
    expect(box.width).toBeGreaterThan(1);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(await link.evaluate((a) => {
      const r = a.getBoundingClientRect();
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === a;
    })).toBe(true);
  });

  test("skip link focus ring reaches 3:1 against the page", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 1280, true);
    await page.locator("body").press("Tab");
    const c = await page.locator(".at-skip-link").evaluate((a) => [getComputedStyle(a).outlineColor, getComputedStyle(a).outlineStyle, getComputedStyle(document.body).backgroundColor]);
    expect(c[1]).toBe("solid");
    expect(contrastRatio(c[0], c[2] === "rgba(0, 0, 0, 0)" ? "#ffffff" : c[2])).toBeGreaterThanOrEqual(3);
  });

  test("Enter on the skip link moves to main", async ({ page }) => {
    await open(page, "app-shell", "basic.html", 1280, true);
    await page.locator("body").press("Tab");
    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => location.hash)).toBe("#content");
  });
});

test.describe("progress colors", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`colored bars use the filled color and reach 3:1 on the track (${theme})`, async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 900 });
      await page.goto(harnessUrl("progress", "states.html", { js: false, theme }));
      await page.waitForSelector("main[data-ready]", { state: "attached" });
      for (const c of ["success", "warning", "danger", "info"]) {
        const r = await page.locator(`.at-progress--${c}`).first().evaluate((p, color) => {
          const probe = document.createElement("span");
          // Warning uses the status token: warning-filled is 2.05:1 on the track in light mode (user decision 2026-12-11).
          probe.style.color = color === "warning" ? "var(--at-color-warning)" : `var(--at-color-${color}-filled)`;
          p.append(probe);
          const want = getComputedStyle(probe).color;
          probe.remove();
          return { bar: getComputedStyle(p.querySelector(".at-progress__bar")!).backgroundColor, track: getComputedStyle(p).backgroundColor, want };
        }, c);
        expect(r.bar, c).toBe(r.want);
        expect(contrastRatio(r.bar, r.track), `${c} ${theme}`).toBeGreaterThanOrEqual(3);
      }
    });
  }
});

test.describe("list rows as links", () => {
  const token = (page: Page, name: string) =>
    page.evaluate((n) => {
      const p = document.createElement("span");
      p.style.color = `var(${n})`;
      document.body.append(p);
      const c = getComputedStyle(p).color;
      p.remove();
      return c;
    }, name);

  test("linked body keeps text color and no underline", async ({ page }) => {
    await open(page, "list", "linked.html");
    expect(await css(page, "a.at-list__body", "color")).toBe(await token(page, "--at-color-text"));
    expect(await css(page, "a.at-list__body", "text-decoration-line")).toBe("none");
  });

  test("hovering the link highlights the row and underlines the title", async ({ page }) => {
    await open(page, "list", "linked.html");
    await page.locator("a.at-list__body").first().hover();
    expect(await css(page, ".at-list__item", "background-color")).toBe(await token(page, "--at-color-surface-hover"));
    expect(await css(page, "a.at-list__body .at-list__title", "text-decoration-line")).toBe("underline");
  });

  test("focus ring is drawn on the row", async ({ page }) => {
    await open(page, "list", "linked.html");
    await page.locator("a.at-list__body").first().focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    expect(await css(page, ".at-list__item", "outline-style")).toBe("solid");
  });

  test("tab order: row links, then the row's own action", async ({ page }) => {
    await open(page, "list", "linked.html");
    await page.locator("a.at-list__body").first().focus();
    const seen = [await page.evaluate(() => document.activeElement!.textContent)];
    for (let i = 0; i < 2; i++) {
      await page.keyboard.press("Tab");
      seen.push(await page.evaluate(() => document.activeElement!.textContent));
    }
    expect(seen[0]).toContain("LED 01");
    expect(seen[1]).toContain("LED 02");
    expect(seen[2]).toBe("Xem log");
  });

  test("the link fills the row height", async ({ page }) => {
    await open(page, "list", "linked.html");
    const h = await page.locator(".at-list__item").first().evaluate((li) => {
      const s = getComputedStyle(li);
      return [li.querySelector("a")!.getBoundingClientRect().height, li.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)];
    });
    expect(Math.abs(h[0] - h[1])).toBeLessThanOrEqual(1);
  });
});

test.describe("plain links inside .at-root", () => {
  const mount = async (page: Page, html: string) => {
    await open(page, "stack", "basic.html");
    await page.locator("main").evaluate((m, h) => {
      m.innerHTML = h;
    }, html);
  };
  const color = (page: Page, name: string) =>
    page.evaluate((n) => {
      const p = document.createElement("span");
      p.style.color = `var(${n})`;
      document.body.append(p);
      const c = getComputedStyle(p).color;
      p.remove();
      return c;
    }, name);

  test("host-classed links use the link token, paragraph links stay underlined", async ({ page }) => {
    await mount(page, '<p><a class="active" href="#">a</a> <a class="format-link" href="#">b</a> <a class="cat-item" href="#">c</a></p>');
    const link = await color(page, "--at-color-link");
    for (const c of ["active", "format-link", "cat-item"]) {
      expect(await css(page, `a.${c}`, "color"), c).toBe(link);
      expect(await css(page, `a.${c}`, "text-decoration-line"), c).toBe("underline");
    }
  });

  test("component links keep their own color", async ({ page }) => {
    await mount(page, '<a class="at-btn at-btn--filled" href="#">Lưu</a><a class="x at-tabs__tab" href="#">Tab</a>');
    const link = await color(page, "--at-color-link");
    expect(await css(page, ".at-btn", "color")).toBe(await color(page, "--at-color-primary-on-filled"));
    expect(await css(page, ".at-tabs__tab", "color")).not.toBe(link);
  });

  test("host-classed links in table cells follow the table rule", async ({ page }) => {
    await mount(page, '<table class="at-table"><tbody><tr><td><a class="active" href="#">LED 01</a></td></tr></tbody></table>');
    expect(await css(page, "td a", "color")).toBe(await color(page, "--at-color-text"));
    expect(await css(page, "td a", "text-decoration-line")).toBe("none");
    await page.locator("td a").hover();
    expect(await css(page, "td a", "color")).toBe(await color(page, "--at-color-link"));
    expect(await css(page, "td a", "text-decoration-line")).toBe("underline");
  });

  test("a host rule still wins over the link color", async ({ page }) => {
    await mount(page, '<style>.x a { color: rgb(1, 2, 3); }</style><div class="x"><a class="active" href="#">a</a></div>');
    expect(await css(page, ".x a", "color")).toBe("rgb(1, 2, 3)");
  });
});

test.describe("form actions", () => {
  test("actions sit at the end, 8px apart", async ({ page }) => {
    await open(page, "form-actions", "basic.html");
    const r = await page.locator(".at-form-actions").first().evaluate((row) => {
      const [a, b] = [...row.children].map((c) => c.getBoundingClientRect());
      return { end: row.getBoundingClientRect().right - b.right, gap: b.left - a.right };
    });
    expect(Math.abs(r.end)).toBeLessThanOrEqual(1);
    expect(Math.round(r.gap)).toBe(8);
  });

  test("sticky actions stay in view while the form scrolls; opaque with a top border", async ({ page }) => {
    await open(page, "form-actions", "states.html", 375);
    await page.setViewportSize({ width: 375, height: 700 });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 3));
    const box = (await page.locator(".at-form-actions--sticky").boundingBox())!;
    expect(Math.abs(box.y + box.height - 700)).toBeLessThanOrEqual(1);
    await expect(page.getByRole("button", { name: "Lưu lịch" })).toBeInViewport();
    const surface = await page.evaluate(() => {
      const p = document.createElement("span");
      p.style.color = "var(--at-color-surface)";
      document.body.append(p);
      const c = getComputedStyle(p).color;
      p.remove();
      return c;
    });
    expect(await css(page, ".at-form-actions--sticky", "background-color")).toBe(surface);
    expect(await css(page, ".at-form-actions--sticky", "border-top-width")).toBe("1px");
  });

  test("inside at-shell--fit it sticks to the bottom of the main area", async ({ page }) => {
    await open(page, "form-actions", "states.html", 1024);
    await page.setViewportSize({ width: 1024, height: 600 });
    await page.locator("main").evaluate((m) => {
      const form = m.innerHTML;
      m.innerHTML = `<div class="at-shell at-shell--fit" style="height:600px;min-height:0"><div class="at-shell__main" id="content"><div>${form}</div></div></div>`;
    });
    const r = await page.locator(".at-shell__main").evaluate((main) => {
      main.scrollTop = main.scrollHeight / 3;
      const bar = main.querySelector(".at-form-actions--sticky")!.getBoundingClientRect();
      return { bar: bar.bottom, main: main.getBoundingClientRect().bottom - parseFloat(getComputedStyle(main).paddingBottom), scrolled: main.scrollTop > 0 };
    });
    expect(r.scrolled).toBe(true);
    expect(r.bar).toBeLessThanOrEqual(r.main + 1);
    expect(r.bar).toBeGreaterThan(r.main - 40);
  });
});

test.describe("forced colors: selected and focused stay distinct", () => {
  const ring = (page: Page, sel: string) =>
    page.locator(sel).first().evaluate((e) => {
      const s = getComputedStyle(e);
      return `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor} ${s.outlineOffset}`;
    });
  const cases: [string, string, string, string][] = [
    ["tabs", "toolbar.html", '.at-tabs__tab[aria-current="page"]', ".at-tabs__tab:not([aria-current])"],
    ["chip", "filter-buttons.html", '.at-chip__label[aria-pressed="true"]', '.at-chip__label[aria-pressed="false"]:not(:disabled)'],
    ["segmented", "links.html", '.at-segmented__label[aria-current="page"]', ".at-segmented__label:not([aria-current])"],
  ];
  for (const [component, file, on, off] of cases) {
    test(`${component}: the selected item has an outline the others lack, and focus changes it`, async ({ page }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await open(page, component, file);
      const selected = await ring(page, on);
      expect(selected).not.toBe(await ring(page, off));
      await page.locator(on).first().focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      expect(await page.locator(on).first().evaluate((e) => e.matches(":focus-visible"))).toBe(true);
      expect(await ring(page, on)).not.toBe(selected);
    });
  }
});

test.describe("host-classed links on dark surfaces", () => {
  const regions: [string, string][] = [
    ["sidebar", '<aside class="at-sidebar" aria-label="Menu"><p><a class="active" href="#">Trợ giúp</a></p></aside>'],
    ["filled alert", '<div class="at-alert at-alert--filled at-alert--danger" role="alert"><div class="at-alert__body"><p class="at-alert__text">Lỗi. <a class="active" href="#">Xem log</a></p></div></div>'],
    ["tooltip", '<div class="at-tooltip" role="tooltip" style="position:static;opacity:1;visibility:visible"><a class="active" href="#">Chi tiết</a></div>'],
    ["auth brand", '<div class="at-auth__brand"><a class="active" href="#">AdTRUE</a></div>'],
  ];
  for (const theme of ["light", "dark"] as const) {
    for (const [name, html] of regions) {
      test(`${name} (${theme}): the link reaches 4.5:1 on its background`, async ({ page }) => {
        await open(page, "stack", "basic.html");
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await page.locator("main").evaluate((m, h) => (m.innerHTML = h), html);
        const [fg, bg] = await page.locator("a.active").evaluate((a) => {
          let e: Element | null = a;
          let bg = "rgba(0, 0, 0, 0)";
          while (e && (bg === "rgba(0, 0, 0, 0)" || bg === "transparent")) {
            bg = getComputedStyle(e).backgroundColor;
            e = e.parentElement;
          }
          return [getComputedStyle(a).color, bg];
        });
        const hex = (rgb: string) => "#" + rgb.match(/\d+/g)!.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join("");
        expect(contrastRatio(hex(fg), hex(bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

test("list: hovering a selected linked row keeps the selection colour", async ({ page }) => {
  await open(page, "list", "linked.html");
  const item = page.locator(".at-list__item").first();
  await item.evaluate((e) => e.setAttribute("aria-selected", "true"));
  const selected = await item.evaluate((e) => getComputedStyle(e).backgroundColor);
  await item.locator(".at-list__body").hover();
  expect(await item.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(selected);
});
