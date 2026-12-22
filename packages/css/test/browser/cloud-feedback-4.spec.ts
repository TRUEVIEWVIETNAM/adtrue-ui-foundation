import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

// AdTRUE Cloud feedback batch 4 (spec 2026-12-21-cloud-feedback-batch4-design.md).

const open = async (page: Page, component: string, file: string, opts: { width?: number; js?: boolean; theme?: "light" | "dark" } = {}) => {
  await page.setViewportSize({ width: opts.width ?? 1280, height: 800 });
  await page.goto(harnessUrl(component, file, { js: opts.js ?? false, theme: opts.theme ?? "light" }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test.describe("preset tiles on phones (93)", () => {
  test("two columns in a 282px list; a pressed tile keeps its label on one line", async ({ page }) => {
    await open(page, "preset", "tiles.html", { width: 375, js: true });
    const list = page.locator(".at-preset--tiles .at-preset__list").first();
    await list.evaluate((e) => ((e as HTMLElement).style.width = "282px"));
    expect(await list.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length)).toBe(2);
    const tile = list.locator(".at-preset__item", { hasText: "Chiều" });
    await tile.evaluate((e) => e.setAttribute("aria-pressed", "true"));
    expect(await tile.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    const labelLines = await tile.locator(".at-preset__body").evaluate((e) => {
      const r = document.createRange();
      r.selectNodeContents(e.firstChild!);
      return r.getClientRects().length;
    });
    expect(labelLines).toBe(1);
  });
});

test.describe("inline edit says Saved in the page's language (96)", () => {
  for (const [name, html, wrapper, said] of [
    ["en", "en", null, "Saved"],
    ["ja", "ja", null, "Saved"],
    ["no lang", null, null, "Đã lưu"],
    ["a vi part of an en page", "en", "vi", "Đã lưu"],
    ["VI in capitals", "VI", null, "Đã lưu"],
    ["an empty lang around it", "en", "", "Đã lưu"],
  ] as const) {
    test(name, async ({ page }) => {
      await open(page, "inline-edit", "basic.html", { js: true });
      const root = page.locator(".at-inline-edit").first();
      await root.evaluate(
        (el, [html, wrapper]) => {
          document.querySelectorAll("[lang]").forEach((e) => e.removeAttribute("lang"));
          if (html) document.documentElement.lang = html;
          if (wrapper !== null) el.parentElement!.setAttribute("lang", wrapper);
        },
        [html, wrapper] as const,
      );
      await root.locator(".at-inline-edit__edit").click();
      await root.evaluate((el) => (window as any).AdtrueUI.setValue(el, "Tên mới"));
      await expect(root.locator("[aria-live]")).toHaveText(said);
    });
  }
});

test.describe("table bottom corners (100)", () => {
  /** Bottom-left radius of the row's first cell and bottom-right radius of its last cell. */
  const corners = (page: Page, row: string) =>
    page
      .locator(row)
      .first()
      .evaluate((tr) => [getComputedStyle(tr.firstElementChild!).borderBottomLeftRadius, getComputedStyle(tr.lastElementChild!).borderBottomRightRadius]);
  const LAST = ".at-table tbody > tr:last-child";

  test("the last row follows the table's corners, the row before it does not", async ({ page }) => {
    await open(page, "table", "basic.html");
    expect(await corners(page, LAST)).toEqual(["8px", "8px"]);
    expect(await corners(page, ".at-table tbody > tr:nth-last-child(2)")).toEqual(["0px", "0px"]);
  });
  test("with a total row only the total row is rounded", async ({ page }) => {
    await open(page, "table", "summary.html");
    expect(await corners(page, LAST)).toEqual(["0px", "0px"]);
    expect(await corners(page, ".at-table__summary tr:last-child")).toEqual(["8px", "8px"]);
  });
  test("a hidden detail row at the end leaves the corners to the row shown last", async ({ page }) => {
    await open(page, "table", "basic.html");
    await page.locator(".at-table tbody").first().evaluate((b) => b.insertAdjacentHTML("beforeend", '<tr class="at-table__detail" hidden><td colspan="9">x</td></tr>'));
    expect(await corners(page, ".at-table tbody > tr:nth-last-child(2)")).toEqual(["8px", "8px"]);
    await page.locator(".at-table__detail").evaluate((d) => d.removeAttribute("hidden"));
    expect(await corners(page, ".at-table tbody > tr:nth-last-child(2)")).toEqual(["0px", "0px"]);
    expect(await corners(page, LAST)).toEqual(["8px", "8px"]);
  });
  test("several hidden rows at the end leave the corners to the row shown last", async ({ page }) => {
    await open(page, "table", "basic.html");
    await page.locator(".at-table tbody").first().evaluate((b) => [...b.children].slice(-2).forEach((tr) => ((tr as HTMLElement).hidden = true)));
    const shown = page.locator(".at-table").first().locator("tbody > tr:not([hidden])").last();
    expect(await shown.evaluate((tr) => [getComputedStyle(tr.firstElementChild!).borderBottomLeftRadius, getComputedStyle(tr.lastElementChild!).borderBottomRightRadius])).toEqual(["8px", "8px"]);
    expect(await shown.evaluate((tr) => getComputedStyle(tr.lastElementChild!).borderBottomWidth)).toBe("0px");
  });
  test("closed detail at the end: the row shown last has no line of its own on the table's border", async ({ page }) => {
    await open(page, "table", "expandable.html", { js: true });
    const line = (row: string) => page.locator(`.at-table tbody > ${row}`).evaluate((tr) => getComputedStyle(tr.lastElementChild!).borderBottomWidth);
    await expect(page.locator("#cp-grab-detail")).toBeHidden();
    expect(await line("#cp-grab")).toBe("0px");
    expect(await line("#cp-nb")).toBe("1px");
    await page.locator("#cp-grab .at-table__expand").click();
    await expect(page.locator("#cp-grab-detail")).toBeVisible();
    expect(await line("#cp-grab-detail")).toBe("0px");
  });
  test("one empty cell across the table rounds both corners", async ({ page }) => {
    await open(page, "table", "basic.html");
    await page.locator(".at-table tbody").first().evaluate((b) => (b.innerHTML = '<tr><td class="at-table__empty" colspan="9">Chưa có dữ liệu</td></tr>'));
    expect(await corners(page, LAST)).toEqual(["8px", "8px"]);
  });
  for (const wrap of [false, true]) {
    test(`square in a flush card${wrap ? " through at-table-wrap" : ""}`, async ({ page }) => {
      await open(page, "table", "basic.html");
      await page
        .locator(".at-table")
        .first()
        .evaluate((t, wrap) => {
          const card = document.createElement("section");
          card.className = "at-card at-card--flush";
          document.querySelector("main")!.append(card);
          const w = document.createElement("div");
          w.className = "at-table-wrap";
          if (wrap) card.append(w);
          (wrap ? w : card).append(t);
        }, wrap);
      expect(await corners(page, `.at-card--flush ${LAST}`)).toEqual(["0px", "0px"]);
      await page.locator(".at-card--flush .at-table").evaluate((t) => t.classList.add("at-table--no-stack"));
      expect(await corners(page, `.at-card--flush ${LAST}`)).toEqual(["0px", "0px"]);
    });
  }
  test("square in the shipped flush card (at-card__body around at-table-wrap)", async ({ page }) => {
    await open(page, "table", "in-card.html");
    await expect(page.locator(".at-card--flush > .at-card__body > .at-table-wrap > .at-table")).toHaveCount(1);
    expect(await corners(page, `.at-card--flush ${LAST}`)).toEqual(["0px", "0px"]);
    await page.locator(".at-card--flush .at-card__body").evaluate((b) => b.replaceChildren(b.querySelector(".at-table")!));
    expect(await corners(page, `.at-card--flush > .at-card__body > ${LAST}`)).toEqual(["0px", "0px"]);
  });
  test("phones: a stacked table's cells stay square, --no-stack is rounded", async ({ page }) => {
    await open(page, "table", "basic.html", { width: 375 });
    expect(await corners(page, LAST)).toEqual(["0px", "0px"]);
    await page.locator(".at-table").first().evaluate((t) => t.classList.add("at-table--no-stack"));
    expect(await corners(page, LAST)).toEqual(["8px", "8px"]);
  });
});

test.describe("save bar as a card (97)", () => {
  test("--sticky --card floats as a card; --card alone is a static card", async ({ page }) => {
    await open(page, "form-actions", "cards.html");
    const bar = page.locator(".at-form-actions--card");
    const css = () =>
      bar.evaluate((e) => {
        const c = getComputedStyle(e);
        return { position: c.position, bottom: c.bottom, padding: c.padding, borders: [c.borderTopWidth, c.borderRightWidth, c.borderBottomWidth, c.borderLeftWidth].join(" "), radius: c.borderRadius, shadow: c.boxShadow !== "none" };
      });
    const card = { padding: "12px 20px", borders: "1px 1px 1px 1px", radius: "8px", shadow: true };
    expect(await css()).toEqual({ ...card, position: "sticky", bottom: "12px" });
    await bar.evaluate((e) => e.classList.remove("at-form-actions--sticky"));
    expect(await css()).toEqual({ ...card, position: "static", bottom: "auto" });
  });
});

test("inline edit says data-at-saved-text when it is set (96)", async ({ page }) => {
  await open(page, "inline-edit", "basic.html", { js: true });
  const root = page.locator(".at-inline-edit").first();
  await root.evaluate((el) => {
    document.documentElement.lang = "en";
    el.setAttribute("data-at-saved-text", "保存しました");
  });
  await root.locator(".at-inline-edit__edit").click();
  await root.evaluate((el) => (window as any).AdtrueUI.setValue(el, "Tên mới"));
  await expect(root.locator("[aria-live]")).toHaveText("保存しました");
});

test.describe("the page clears the floating assistant button (98)", () => {
  type Extra = { launcher?: boolean | "hidden"; bar?: boolean; tall?: boolean; after?: boolean; bottomNav?: boolean; panel?: boolean };
  const build = async (page: Page, width: number, x: Extra) => {
    await open(page, "app-shell", "basic.html", { width });
    await page.evaluate((x) => {
      const shell = document.querySelector<HTMLElement>(".at-shell")!;
      const main = document.querySelector<HTMLElement>(".at-shell__main")!;
      const add = (to: Element, html: string) => to.insertAdjacentHTML("beforeend", html);
      add(shell, '<a class="at-back-to-top" href="#top" aria-label="Lên đầu trang"></a><div class="at-toaster"></div>');
      if (x.launcher) add(shell, `<button class="at-btn at-btn--filled at-chat__launcher" type="button"${x.launcher === "hidden" ? " hidden" : ""}>Trợ lý AI</button>`);
      if (x.tall) add(main, '<div style="min-height: 3000px"></div>');
      if (x.bar) add(main, '<div class="at-form-actions at-form-actions--sticky at-form-actions--card"><button class="at-btn at-btn--filled" type="button">Lưu</button></div>');
      if (x.after) add(main, '<div style="display: flex; justify-content: flex-end"><button id="after" class="at-btn" type="button">Xoá nhật ký</button></div>');
      if (x.bottomNav) {
        shell.classList.add("at-shell--bottom-nav");
        add(shell, '<nav class="at-bottom-nav" aria-label="Menu"><a class="at-bottom-nav__item" href="#">Tổng quan</a></nav>');
      }
      if (x.panel) {
        shell.setAttribute("data-panel", "open");
        add(shell, '<aside class="at-shell__panel" aria-label="Trợ lý"></aside>');
      }
    }, x);
  };
  const bottoms = (page: Page) =>
    page.evaluate(() => {
      const css = (q: string) => getComputedStyle(document.querySelector(q)!);
      return { main: css(".at-shell__main").paddingBottom, toaster: css(".at-toaster").bottom, top: css(".at-back-to-top").bottom };
    });
  const rect = (page: Page, q: string) => page.locator(q).evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
  const meet = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const all = (v: string) => ({ main: v, toaster: v, top: v });
  const L = ".at-chat__launcher";
  const BAR = ".at-form-actions--sticky";

  for (const card of [false, true])
    test(`phones with a bottom nav: a sticky ${card ? "card " : ""}save bar stands above the nav, the launcher above both`, async ({ page }) => {
      await build(page, 375, { launcher: true, bar: true, tall: true, bottomNav: true });
      if (!card) await page.locator(BAR).evaluate((b) => b.classList.remove("at-form-actions--card"));
      const [bar, nav, l] = [await rect(page, BAR), await rect(page, ".at-bottom-nav"), await rect(page, L)];
      expect(bar.bottom).toBeLessThanOrEqual(nav.top + 1);
      expect(nav.top - bar.bottom).toBeLessThan(14);
      expect(meet(l, bar)).toBe(false);
      expect(l.bottom).toBeLessThan(bar.top);
    });
  test("phones with a bottom nav: a save bar in a dialog stays at the dialog's edge", async ({ page }) => {
    await build(page, 375, { bottomNav: true });
    await page.locator(".at-shell").evaluate((s) => s.insertAdjacentHTML("beforeend", '<dialog id="d"><div class="at-form-actions at-form-actions--sticky"></div></dialog>'));
    expect(await page.locator("#d .at-form-actions").evaluate((e) => getComputedStyle(e).bottom)).toBe("0px");
  });
  for (const launcher of [false, "hidden"] as const)
    test(`${launcher ? "a hidden launcher" : "no launcher"} changes nothing`, async ({ page }) => {
      await build(page, 1280, { launcher });
      expect(await bottoms(page)).toEqual({ main: "24px", toaster: "16px", top: "16px" });
      await page.setViewportSize({ width: 375, height: 800 });
      expect(await bottoms(page)).toEqual(all("16px"));
    });
  test("main, toasts and back to top stand above the launcher", async ({ page }) => {
    await build(page, 1280, { launcher: true });
    expect(await page.locator(L).evaluate((e) => getComputedStyle(e).bottom)).toBe("24px");
    expect(await bottoms(page)).toEqual(all("76px"));
  });
  for (const width of [1280, 375])
    test(`a sticky save bar lifts the launcher, ${width}px`, async ({ page }) => {
      await build(page, width, { launcher: true, bar: true, tall: true, after: true });
      expect(await page.locator(L).evaluate((e) => getComputedStyle(e).bottom)).toBe("88px");
      expect(await bottoms(page)).toEqual(all("140px"));
      expect(meet(await rect(page, L), await rect(page, BAR))).toBe(false);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      expect(meet(await rect(page, L), await rect(page, BAR))).toBe(false);
      expect(meet(await rect(page, L), await rect(page, "#after"))).toBe(false);
    });
  for (const width of [1280, 375])
    test(`fit shell: the bar stays where it was and the page end clears the launcher, ${width}px`, async ({ page }) => {
      await build(page, width, { launcher: true, bar: true, tall: true, after: true });
      await page.locator(".at-shell").evaluate((e) => e.classList.add("at-shell--fit"));
      const hide = (on: boolean) => page.locator(L).evaluate((e, on) => ((e as HTMLElement).hidden = on), on);
      await hide(true);
      const before = (await rect(page, BAR)).bottom;
      await hide(false);
      expect((await rect(page, BAR)).bottom).toBe(before);
      expect(meet(await rect(page, L), await rect(page, BAR))).toBe(false);
      await page.locator(".at-shell__main").evaluate((e) => e.scrollTo(0, e.scrollHeight));
      expect(meet(await rect(page, L), await rect(page, BAR))).toBe(false);
      expect(meet(await rect(page, L), await rect(page, "#after"))).toBe(false);
    });
  test("a sticky bar inside a dialog does not lift the launcher", async ({ page }) => {
    await build(page, 1280, { launcher: true });
    await page.locator(".at-shell").evaluate((e) => e.insertAdjacentHTML("beforeend", '<dialog class="at-dialog"><div class="at-form-actions at-form-actions--sticky"></div></dialog>'));
    expect(await bottoms(page)).toEqual(all("76px"));
  });
  for (const bar of [false, true])
    test(`phones: above the bottom nav${bar ? " and the save bar" : ""}`, async ({ page }) => {
      await build(page, 375, { launcher: true, bottomNav: true, bar, tall: true });
      expect(meet(await rect(page, L), await rect(page, ".at-bottom-nav"))).toBe(false);
      if (bar) expect(meet(await rect(page, L), await rect(page, BAR))).toBe(false);
    });
  test("an open right panel moves the launcher to its left", async ({ page }) => {
    await build(page, 1440, { launcher: true, panel: true });
    expect((await rect(page, L)).right).toBeLessThanOrEqual((await rect(page, ".at-shell__panel")).left);
  });
});

for (const theme of ["light", "dark"] as const)
  test(`a danger card has a danger border, a normal title and no fill (99), ${theme}`, async ({ page }) => {
    const look = () =>
      page.locator(".at-card").first().evaluate((e) => {
        const probe = document.createElement("i");
        probe.style.color = "var(--at-color-danger)";
        e.append(probe);
        const out = { border: getComputedStyle(e).borderTopColor, danger: getComputedStyle(probe).color, bg: getComputedStyle(e).backgroundColor, title: getComputedStyle(e.querySelector(".at-card__title")!).color };
        probe.remove();
        return out;
      });
    await open(page, "card", "basic.html", { theme });
    const plain = await look();
    await open(page, "card", "danger.html", { theme });
    const danger = await look();
    expect(danger.border).toBe(danger.danger);
    expect([danger.bg, danger.title]).toEqual([plain.bg, plain.title]);
  });

const sent = (page: Page, name: string) => page.evaluate((n) => new FormData(document.querySelector("form")!).getAll(n), name);
const box = (page: Page, value: string) => page.locator(`.at-tree__check[value="${value}"]`);
/** The treeitem of a node. */
const rowOf = (page: Page, value: string) =>
  page.locator(`.at-tree__leaf:has(> .at-tree__check[value="${value}"]), .at-tree__check[value="${value}"] + .at-tree__group > .at-tree__label`);
/** Keeps every at:change value of the page in window.__got. */
const record = (page: Page, root: string) =>
  page.evaluate((root) => {
    (window as any).__got = [];
    document.querySelector(root)!.addEventListener("at:change", (e) => e.target === e.currentTarget && (window as any).__got.push((e as CustomEvent).detail.value));
  }, root);
const got = (page: Page) => page.evaluate(() => (window as any).__got);

test.describe("tree: tick one node (94)", () => {
  const load = (page: Page) => open(page, "tree", "node.html", { js: true });
  test("ticking a node sends that node only; its descendants are included and locked", async ({ page }) => {
    await load(page);
    await record(page, ".at-tree");
    await box(page, "sanh").check();
    await box(page, "tang-1").check();
    expect(await sent(page, "targets[]")).toEqual(["tang-1"]);
    for (const v of ["sanh", "thang-may"]) {
      await expect(box(page, v)).toBeDisabled();
      await expect(box(page, v)).toBeChecked();
      await expect(box(page, v)).toHaveAttribute("data-at-included", "");
      await expect(rowOf(page, v)).toHaveAttribute("aria-checked", "true");
      await expect(rowOf(page, v)).toHaveAttribute("aria-disabled", "true");
    }
    await rowOf(page, "sanh").focus();
    await page.keyboard.press("Space");
    expect(await got(page)).toEqual([["sanh"], ["tang-1"]]);
    await box(page, "tang-1").uncheck();
    expect(await sent(page, "targets[]")).toEqual([]);
    for (const v of ["sanh", "thang-may"]) {
      await expect(box(page, v)).toBeEnabled();
      await expect(rowOf(page, v)).toHaveAttribute("aria-checked", "false");
      expect(await rowOf(page, v).getAttribute("aria-disabled")).toBeNull();
    }
  });
  test("a tree the server disabled shows what a ticked node includes; enabling it by script keeps one value", async ({ page }) => {
    await open(page, "tree", "node.html");
    await page.evaluate(() => {
      document.querySelectorAll(".at-tree__check").forEach((c) => c.setAttribute("disabled", ""));
      document.querySelector('.at-tree__check[value="tang-1"]')!.setAttribute("checked", "");
    });
    await page.addScriptTag({ url: "/adtrue-ui/adtrue.js" });
    const ui = (fn: "init" | "destroy") => page.evaluate((fn) => (window as any).AdtrueUI[fn](document.querySelector(".at-tree")), fn);
    await ui("init");
    for (const v of ["sanh", "thang-may"]) {
      await expect(box(page, v)).toBeChecked();
      await expect(box(page, v)).toBeDisabled();
      await expect(rowOf(page, v)).toHaveAttribute("aria-checked", "true");
    }
    await expect(box(page, "hanh-lang")).not.toBeChecked();
    await ui("destroy");
    await expect(box(page, "sanh")).toBeDisabled();
    await expect(box(page, "sanh")).not.toBeChecked();
    await ui("init");
    await page.evaluate(() => document.querySelectorAll<HTMLInputElement>(".at-tree__check").forEach((c) => (c.disabled = false)));
    await expect(box(page, "sanh")).toBeDisabled();
    expect(await sent(page, "targets[]")).toEqual(["tang-1"]);
  });
  for (const theme of ["light", "dark"] as const)
    test(`an included box shows a muted tick, like a disabled checked at-checkbox (${theme})`, async ({ page }) => {
      await open(page, "tree", "node.html", { js: true, theme });
      await box(page, "tang-1").check();
      const [tick, muted, size] = await box(page, "sanh").evaluate((c) => {
        const probe = document.createElement("i");
        probe.style.color = "var(--at-color-text-muted)";
        c.after(probe);
        const after = getComputedStyle(c, "::after");
        return [after.backgroundColor, getComputedStyle(probe).color, [after.width, after.height].join()];
      });
      expect(tick).toBe(muted);
      expect(size).toBe("14px,14px");
    });
  test("ticking every child does not tick the parent", async ({ page }) => {
    await load(page);
    await box(page, "sanh").check();
    await box(page, "thang-may").check();
    expect(await sent(page, "targets[]")).toEqual(["sanh", "thang-may"]);
    await expect(box(page, "tang-1")).not.toBeChecked();
    expect(await box(page, "tang-1").evaluate((e) => (e as HTMLInputElement).indeterminate)).toBe(false);
    await expect(page.locator('[aria-checked="mixed"]')).toHaveCount(0);
  });
  test("a box the server disabled stays disabled and is never marked", async ({ page }) => {
    await load(page);
    await box(page, "tang-2").check();
    expect(await box(page, "phong-hop").getAttribute("data-at-included")).toBeNull();
    await box(page, "tang-2").uncheck();
    await expect(box(page, "phong-hop")).toBeDisabled();
    await expect(box(page, "hanh-lang")).toBeEnabled();
  });
  test("server data with a node and its descendant is normalised; attach twice and destroy leave clean markup", async ({ page }) => {
    await open(page, "tree", "node.html");
    await page.evaluate(() => {
      for (const v of ["toa-a", "sanh"]) document.querySelector(`.at-tree__check[value="${v}"]`)!.setAttribute("checked", "");
    });
    await page.addScriptTag({ url: "/adtrue-ui/adtrue.js" });
    const ui = (fn: "init" | "destroy") => page.evaluate((fn) => (window as any).AdtrueUI[fn](document.querySelector(".at-tree")), fn);
    await ui("init");
    expect(await sent(page, "targets[]")).toEqual(["toa-a"]);
    await ui("destroy");
    await expect(page.locator("[data-at-included]")).toHaveCount(0);
    await expect(box(page, "sanh")).toBeEnabled();
    await expect(box(page, "phong-hop")).toBeDisabled();
    await ui("init");
    expect(await sent(page, "targets[]")).toEqual(["toa-a"]);
    await expect(box(page, "sanh")).toBeDisabled();
  });
  test("the app disables the whole field while saving, then enables it: included boxes stay locked", async ({ page }) => {
    await load(page);
    await box(page, "tang-1").check();
    const all = (off: boolean) => page.evaluate((off) => document.querySelectorAll<HTMLInputElement>(".at-tree__check").forEach((c) => (c.disabled = off)), off);
    await all(true);
    await all(false);
    await expect(box(page, "sanh")).toBeDisabled();
    expect(await sent(page, "targets[]")).toEqual(["tang-1"]);
  });
  test("form.reset() puts the locks back to the first values", async ({ page }) => {
    await load(page);
    await box(page, "sanh").evaluate((e) => ((e as HTMLInputElement).defaultChecked = true));
    await box(page, "tang-1").check();
    await expect(box(page, "sanh")).toBeDisabled();
    await page.evaluate(() => document.querySelector("form")!.reset());
    await expect(box(page, "sanh")).toBeEnabled();
    expect(await sent(page, "targets[]")).toEqual(["sanh"]);
  });
});

const trigger = (page: Page) => page.locator(".at-tree-select__trigger");
const popup = (page: Page) => page.locator(".at-tree-select__content");
const openAll = (page: Page) => page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));

test.describe("tree select: tick one node (94)", () => {
  const load = async (page: Page) => {
    await open(page, "tree-select", "node.html", { js: true });
    await record(page, ".at-tree-select");
    await openAll(page);
    await trigger(page).click();
  };
  const tags = (page: Page) => page.locator(".at-tree-select .at-tag");
  test("a node is one tag without a count; removing the tag frees its children", async ({ page }) => {
    await load(page);
    await box(page, "sanh").check();
    await box(page, "tang-1").check();
    await expect(tags(page)).toHaveText(["Tầng 1"]);
    expect((await got(page)).at(-1)).toEqual(["tang-1"]);
    expect(await sent(page, "targets[]")).toEqual(["tang-1"]);
    await tags(page).locator(".at-tag__remove").click();
    await expect(tags(page)).toHaveCount(0);
    expect((await got(page)).at(-1)).toEqual([]);
    await expect(box(page, "sanh")).toBeEnabled();
    await expect(box(page, "sanh")).not.toBeChecked();
  });
  test("searching keeps the pick", async ({ page }) => {
    await load(page);
    await box(page, "tang-1").check();
    await page.locator(".at-tree-select__search").fill("Sảnh");
    await expect(tags(page)).toHaveText(["Tầng 1"]);
    expect(await sent(page, "targets[]")).toEqual(["tang-1"]);
  });
  test("setValue picks nodes and drops descendants of a picked one", async ({ page }) => {
    await load(page);
    const set = (v: string[]) => page.evaluate((v) => (window as any).AdtrueUI.setValue(document.querySelector(".at-tree-select"), v), v);
    await set(["tang-1"]);
    await set(["tang-2"]);
    await expect(tags(page)).toHaveText(["Tầng 2"]);
    expect(await sent(page, "targets[]")).toEqual(["tang-2"]);
    await expect(box(page, "sanh")).toBeEnabled();
    await set(["tang-1", "sanh"]);
    await expect(tags(page)).toHaveText(["Tầng 1"]);
    expect(await sent(page, "targets[]")).toEqual(["tang-1"]);
  });
  test("form.reset() updates the tags", async ({ page }) => {
    await load(page);
    await box(page, "tang-1").check();
    await page.evaluate(() => document.querySelector("form")!.reset());
    await expect(tags(page)).toHaveCount(0);
    expect(await sent(page, "targets[]")).toEqual([]);
  });
});

test.describe("tree select: rows replaced by a remote search (review of 1.20.0)", () => {
  const load = async (page: Page, file: string) => {
    await open(page, "tree-select", file, { js: true });
    await openAll(page);
    await trigger(page).click();
  };
  const tags = (page: Page) => page.locator(".at-tree-select .at-tag");
  /** New rows the way a server sends results: nothing ticked. */
  const rows = async (page: Page, ...list: [string, string][]) => {
    // People are typing in the search when results arrive.
    await page.locator(".at-tree-select__search").focus();
    await page.locator(".at-tree").evaluate((t, list) => {
      t.innerHTML = list.map(([v, l]) => `<li class="at-tree__item"><label class="at-tree__leaf"><input class="at-tree__check" type="checkbox" name="targets[]" value="${v}">${l}</label></li>`).join("");
    }, list);
    await expect(page.locator(".at-tree [role=treeitem]")).toHaveCount(list.length);
  };
  const reset = (page: Page) => page.evaluate(() => document.querySelector("form")!.reset());
  const strip = (page: Page) => page.locator(".at-tree").evaluate((t) => (t.innerHTML = t.innerHTML.replace(/ checked(="")?/g, "")));
  test("single: reset returns to the first pick", async ({ page }) => {
    await load(page, "single.html");
    await strip(page);
    await expect(page.locator(".at-tree [role=treeitem]").first()).toBeAttached();
    await box(page, "2026").click();
    await reset(page);
    await expect(page.locator(".at-tree-select__value")).toHaveText("Mọi thư mục");
    expect(await sent(page, "folder")).toEqual([""]);
  });
  for (const file of ["basic.html", "node.html"])
    test(`${file}: reset returns to the first picks`, async ({ page }) => {
      const [name, first, other] = file === "basic.html" ? ["screens[]", "royal", "vincom-bt"] : ["targets[]", "sanh", "hanh-lang"];
      await open(page, "tree-select", file);
      await box(page, first).evaluate((c) => c.setAttribute("checked", ""));
      await page.locator(".at-field").first().evaluate((f) => {
        if (f.closest("form")) return;
        const form = document.createElement("form");
        f.before(form);
        form.append(f);
      });
      await page.addScriptTag({ url: "/adtrue-ui/adtrue.js" });
      await page.evaluate(() => (window as any).AdtrueUI.init(document.querySelector("main")));
      await expect(tags(page)).toHaveCount(1);
      await strip(page);
      await openAll(page);
      await trigger(page).click();
      await box(page, other).check();
      await reset(page);
      await expect(tags(page)).toHaveCount(1);
      expect(await sent(page, name)).toEqual([first]);
    });
  test("ticking an ancestor drops a picked descendant the results no longer show", async ({ page }) => {
    await load(page, "node.html");
    await box(page, "sanh").check();
    await rows(page, ["toa-a", "Toà A"]);
    await box(page, "toa-a").check();
    await expect(tags(page)).toHaveText(["Toà A"]);
    expect(await sent(page, "targets[]")).toEqual(["toa-a"]);
  });
  test("a result under a picked node shows as included until the pick goes", async ({ page }) => {
    await load(page, "node.html");
    await box(page, "tang-1").check();
    await rows(page, ["sanh", "Sảnh"], ["hanh-lang", "Hành lang"]);
    await expect(box(page, "sanh")).toBeDisabled();
    await expect(box(page, "sanh")).toBeChecked();
    await expect(box(page, "hanh-lang")).toBeEnabled();
    expect(await sent(page, "targets[]")).toEqual(["tang-1"]);
    await tags(page).locator(".at-tag__remove").click();
    await expect(box(page, "sanh")).toBeEnabled();
    await expect(box(page, "sanh")).not.toBeChecked();
    expect(await sent(page, "targets[]")).toEqual([]);
  });
  test("a node and its ancestor as two loose results: ticking the ancestor includes the node", async ({ page }) => {
    await load(page, "node.html");
    await rows(page, ["sanh", "Sảnh"], ["tang-1", "Tầng 1"]);
    await box(page, "sanh").check();
    await box(page, "tang-1").check();
    await expect(tags(page)).toHaveText(["Tầng 1"]);
    expect(await sent(page, "targets[]")).toEqual(["tang-1"]);
    await box(page, "tang-1").uncheck();
    await expect(box(page, "sanh")).toBeEnabled();
    expect(await sent(page, "targets[]")).toEqual([]);
  });
});

test.describe("tree select: pick one node (95)", () => {
  const load = async (page: Page) => {
    await open(page, "tree-select", "single.html", { js: true });
    await record(page, ".at-tree-select");
  };
  const show = async (page: Page) => {
    await openAll(page);
    await trigger(page).click();
    await expect(popup(page)).toBeVisible();
  };
  const value = (page: Page) => page.locator(".at-tree-select__value");
  test("without JS the radios sit on the page and send one value", async ({ page }) => {
    await open(page, "tree-select", "single.html");
    await openAll(page);
    await box(page, "2026").check();
    expect(await sent(page, "folder")).toEqual(["2026"]);
  });
  test("an empty value is a real choice", async ({ page }) => {
    await load(page);
    await expect(value(page)).toHaveText("Mọi thư mục");
    await expect(page.locator(".at-tree-select__placeholder")).toBeHidden();
    await expect(page.locator(".at-tag")).toHaveCount(0);
    await expect(trigger(page)).toHaveAccessibleName("Thư mục Mọi thư mục");
  });
  test("a group's name only opens its branch; its radio picks it, closes the popup and shows the path", async ({ page }) => {
    await load(page);
    await show(page);
    await rowOf(page, "media").click();
    await expect(popup(page)).toBeVisible();
    expect(await got(page)).toEqual([]);
    await openAll(page);
    await box(page, "2026").click();
    await expect(popup(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
    await expect(value(page)).toHaveText("Media › 2026");
    expect(await got(page)).toEqual(["2026"]);
    expect(await sent(page, "folder")).toEqual(["2026"]);
    await expect(rowOf(page, "2026")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('.at-tree [aria-selected="true"]')).toHaveCount(1);
    await expect(page.locator(".at-tree [aria-checked]")).toHaveCount(0);
    // Picking the same node again just closes.
    await show(page);
    await box(page, "2026").click();
    await expect(popup(page)).toBeHidden();
    expect(await got(page)).toEqual(["2026"]);
  });
  test("keyboard: Space picks a group, Enter picks a leaf", async ({ page }) => {
    await load(page);
    await show(page);
    await rowOf(page, "media").focus();
    await page.keyboard.press("Space");
    await expect(popup(page)).toBeHidden();
    await expect(value(page)).toHaveText("Media");
    await show(page);
    await rowOf(page, "tet").focus();
    await page.keyboard.press("Enter");
    await expect(popup(page)).toBeHidden();
    await expect(value(page)).toHaveText("Media › 2026 › Tết");
  });
  test("a leaf's label picks it with one click", async ({ page }) => {
    await load(page);
    await show(page);
    await rowOf(page, "tet").click();
    await expect(popup(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
    expect(await got(page)).toEqual(["tet"]);
  });
  test("search keeps the path to a match and its nodes can be picked", async ({ page }) => {
    await load(page);
    await trigger(page).click();
    await page.locator(".at-tree-select__search").fill("tết");
    for (const v of ["media", "2026", "tet"]) await expect(box(page, v)).toBeVisible();
    await expect(box(page, "logo")).toBeHidden();
    await box(page, "2026").click();
    await expect(value(page)).toHaveText("Media › 2026");
  });
  test("Backspace in an empty search and Esc change nothing", async ({ page }) => {
    await load(page);
    await trigger(page).click();
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Escape");
    await expect(popup(page)).toBeHidden();
    await expect(value(page)).toHaveText("Mọi thư mục");
    expect(await got(page)).toEqual([]);
  });
  test("setValue and form.reset() change trigger and form; neither opens or focuses anything", async ({ page }) => {
    await load(page);
    await page.evaluate(() => (window as any).AdtrueUI.setValue(document.querySelector(".at-tree-select"), "tet"));
    await expect(value(page)).toHaveText("Media › 2026 › Tết");
    await expect(rowOf(page, "tet")).toHaveAttribute("aria-selected", "true");
    expect(await sent(page, "folder")).toEqual(["tet"]);
    await expect(trigger(page)).not.toBeFocused();
    await page.evaluate(() => document.querySelector("form")!.reset());
    await expect(value(page)).toHaveText("Mọi thư mục");
    expect(await sent(page, "folder")).toEqual([""]);
  });
  for (const state of ["disabled", "readonly"] as const)
    test(`${state}: the popup does not open`, async ({ page }) => {
      await load(page);
      await trigger(page).evaluate((t, s) => (s === "disabled" ? t.setAttribute("disabled", "") : t.setAttribute("aria-readonly", "true")), state);
      await trigger(page).click({ force: true });
      await expect(popup(page)).toBeHidden();
      await expect(value(page)).toHaveText("Mọi thư mục");
    });
  test("a long path is cut on one line and kept whole in the title", async ({ page }) => {
    await open(page, "tree-select", "single.html", { js: true, width: 375 });
    await page.locator(".at-tree-select").evaluate((e) => ((e as HTMLElement).style.width = "140px"));
    await page.evaluate(() => (window as any).AdtrueUI.setValue(document.querySelector(".at-tree-select"), "tet"));
    expect((await trigger(page).boundingBox())!.height).toBeLessThan(30);
    await expect(value(page)).toHaveAttribute("title", "Media › 2026 › Tết");
    // The picked node's own name is what stays readable; its ancestors are cut first.
    const [name, path] = await value(page).evaluate((v) => [...v.children].reverse().map((e) => [e.textContent!.trim(), e.scrollWidth > e.clientWidth] as const));
    expect(name).toEqual(["Tết", false]);
    expect(path).toEqual(["Media › 2026 ›", true]);
  });
});

test.describe("table corners follow the columns shown (review of 1.19.1)", () => {
  /** Radii of the first / last cell shown: header top, last body row bottom, total row bottom (when there is one). */
  const radii = (page: Page) =>
    page
      .locator(".at-table")
      .first()
      .evaluate((t) => {
        const ends = (sel: string, side: "Top" | "Bottom") => {
          const tr = [...t.querySelectorAll<HTMLElement>(sel)].at(-1);
          const cells = [...(tr?.children ?? [])].filter((c) => !(c as HTMLElement).hidden);
          return cells.length ? [getComputedStyle(cells[0])[`border${side}LeftRadius`], getComputedStyle(cells.at(-1)!)[`border${side}RightRadius`]] : null;
        };
        return { head: ends("thead tr", "Top"), body: ends("tbody > tr:not([hidden])", "Bottom"), total: ends(".at-table__summary tr", "Bottom") };
      });
  const hide = (page: Page, which: "first" | "last") =>
    page
      .locator(".at-table")
      .first()
      .evaluate((t, which) => t.querySelectorAll("tr").forEach((tr) => ((which === "first" ? tr.firstElementChild : tr.lastElementChild) as HTMLElement).setAttribute("hidden", "")), which);
  for (const which of ["first", "last"] as const) {
    test(`${which} column hidden`, async ({ page }) => {
      await open(page, "table", "basic.html");
      await hide(page, which);
      expect(await radii(page)).toEqual({ head: ["8px", "8px"], body: ["8px", "8px"], total: null });
    });
    test(`${which} column hidden, total row`, async ({ page }) => {
      await open(page, "table", "summary.html");
      await hide(page, which);
      expect(await radii(page)).toEqual({ head: ["8px", "8px"], body: ["0px", "0px"], total: ["8px", "8px"] });
    });
    for (const file of ["basic.html", "summary.html"])
      test(`${which} column hidden, flush card, ${file}: square`, async ({ page }) => {
        await open(page, "table", file);
        await hide(page, which);
        await page
          .locator(".at-table")
          .first()
          .evaluate((t) => {
            const card = document.createElement("section");
            card.className = "at-card at-card--flush";
            t.before(card);
            card.append(t);
          });
        const r = await radii(page);
        expect([r.head, r.body, r.total ?? ["0px", "0px"]]).toEqual([["0px", "0px"], ["0px", "0px"], ["0px", "0px"]]);
      });
  }
});

test.describe("preset tiles keep their size when picked (review of 1.19.1)", () => {
  for (const width of [282, 1206])
    test(`${width}px list`, async ({ page }) => {
      await open(page, "preset", "tiles.html", { js: true });
      const list = page.locator(".at-preset--tiles .at-preset__list").first();
      await list.evaluate((e, w) => ((e as HTMLElement).style.width = `${w}px`), width);
      await list.locator(".at-preset__body").nth(1).evaluate((b) => (b.firstChild!.textContent = "Buổi sáng các ngày trong tuần"));
      const sizes = await list.evaluate((l) => {
        const items = [...l.querySelectorAll(".at-preset__item")];
        const text = (i: Element) => {
          const r = document.createRange();
          r.selectNode(i.querySelector(".at-preset__body")!.firstChild!);
          return r;
        };
        items.forEach((i) => i.setAttribute("aria-pressed", "false"));
        const state = () => ({ height: l.getBoundingClientRect().height, left: items.map((i) => Math.round(text(i).getBoundingClientRect().left)) });
        const before = state();
        return items.map((i) => {
          i.setAttribute("aria-pressed", "true");
          const after = state();
          const tick = i.querySelector(".at-preset__check")!.getBoundingClientRect();
          const hit = [...text(i).getClientRects()].some((r) => r.left < tick.right && r.right > tick.left && r.top < tick.bottom && r.bottom > tick.top);
          const box = i.getBoundingClientRect();
          i.setAttribute("aria-pressed", "false");
          return { same: JSON.stringify(after) === JSON.stringify(before), hit, corner: tick.width > 0 && box.right - tick.right < 16 && tick.top - box.top < 16 };
        });
      });
      for (const s of sizes) expect(s).toEqual({ same: true, hit: false, corner: true });
    });
});
