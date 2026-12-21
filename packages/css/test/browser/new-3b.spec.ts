import { expect, test, type Page } from "@playwright/test";
import { harnessUrl } from "./harness";

// Spec 2026-12-17-components-3b-design.md §1–4: batch 3b components.
const load = async (page: Page, c: string, js = true, file = "basic.html", theme: "light" | "dark" = "light") => {
  await page.goto(harnessUrl(c, file, { js, theme }));
  await page.waitForSelector("main[data-ready]", { state: "attached" });
};

test.describe("inline-edit", () => {
  test("pencil opens the form with the text selected; Esc restores and returns focus", async ({ page }) => {
    await load(page, "inline-edit");
    const root = page.locator(".at-inline-edit").first();
    const edit = root.locator(".at-inline-edit__edit");
    const input = root.locator(".at-inline-edit__form input");
    const before = await input.inputValue();
    await edit.click();
    await expect(root.locator(".at-inline-edit__form")).toBeVisible();
    await expect(input).toBeFocused();
    expect(await input.evaluate((i: HTMLInputElement) => [i.selectionStart, i.selectionEnd])).toEqual([0, before.length]);
    await expect(root.locator(".at-inline-edit__value")).toBeHidden();
    await input.fill("Tên mới");
    await page.keyboard.press("Escape");
    await expect(root.locator(".at-inline-edit__form")).toBeHidden();
    await expect(input).toHaveValue(before);
    await expect(edit).toBeFocused();
    expect(page.url()).toContain("basic.html");
  });
  test("Enter emits a cancelable at:submit; cancelled, nothing is sent", async ({ page }) => {
    await load(page, "inline-edit");
    const root = page.locator(".at-inline-edit").first();
    await root.evaluate((el) => el.addEventListener("at:submit", (e) => { (window as any).__v = (e as CustomEvent).detail.value; e.preventDefault(); }));
    const url = page.url();
    await root.locator(".at-inline-edit__edit").click();
    await root.locator(".at-inline-edit__form input").fill("Khuyến mãi hè");
    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => (window as any).__v)).toBe("Khuyến mãi hè");
    expect(page.url()).toBe(url);
  });
  test("Enter never submits an outer form (review focus 3)", async ({ page }) => {
    await load(page, "inline-edit");
    await page.evaluate(() => {
      const root = document.querySelector(".at-inline-edit")!;
      const outer = document.createElement("form");
      (window as any).__outer = 0;
      outer.addEventListener("submit", (e) => { (window as any).__outer++; e.preventDefault(); });
      root.before(outer);
      outer.append(root);
      root.addEventListener("at:submit", (e) => e.preventDefault());
    });
    const root = page.locator(".at-inline-edit").first();
    await root.locator(".at-inline-edit__edit").click();
    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => (window as any).__outer)).toBe(0);
  });
  test("without JS the pencil is a link and the form is hidden", async ({ page }) => {
    await load(page, "inline-edit", false);
    const root = page.locator(".at-inline-edit").first();
    await expect(root.locator("a.at-inline-edit__edit[href]")).toBeVisible();
    await expect(root.locator(".at-inline-edit__form")).toBeHidden();
  });
});

test.describe("transfer", () => {
  const formData = (page: Page) =>
    page.evaluate(() => {
      const fs = document.querySelector(".at-transfer")!;
      let form = fs.closest("form");
      if (!form) {
        form = document.createElement("form");
        fs.before(form);
        form.append(fs);
      }
      return new FormData(form).getAll("screens[]");
    });
  test("moving by keyboard keeps focus in the transfer, never on the button it just disabled (review 2026-12-21)", async ({ page }) => {
    await load(page, "transfer");
    const source = page.locator('.at-transfer__pane[data-pane="source"] .at-transfer__list .at-checkbox__input');
    await source.first().check({ force: true });
    await page.locator('[data-move="add"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.locator('[data-move="add"]')).toBeDisabled();
    const active = await page.evaluate(() => {
      const a = document.activeElement as HTMLInputElement;
      return { inside: !!a.closest(".at-transfer"), disabled: !!a.disabled, list: !!a.closest('.at-transfer__pane[data-pane="source"] .at-transfer__list') };
    });
    expect(active).toEqual({ inside: true, disabled: false, list: true });
  });
  test("form.reset() drops the picks kept from replaced items (review 2026-12-21)", async ({ page }) => {
    await load(page, "transfer");
    await page.evaluate(() => {
      const fs = document.querySelector(".at-transfer")!;
      const form = document.createElement("form");
      fs.before(form);
      form.append(fs);
      fs.setAttribute("data-at-remote", "");
      fs.querySelector(":scope > .at-transfer__list")!.innerHTML = '<li><label class="at-checkbox"><input class="at-checkbox__input" type="checkbox" name="screens[]" value="lcd-hn-004"><span class="at-checkbox__box"></span><span class="at-checkbox__label">Royal City · LCD 04</span></label></li>';
    });
    const target = page.locator('.at-transfer__pane[data-pane="target"]');
    await expect(target.locator(".at-transfer__title")).toContainText("(3)");
    await page.evaluate(() => document.querySelector("form")!.reset());
    // The form returns to what its markup says: nothing in it is checked by default.
    await expect(target.locator(".at-transfer__title")).toContainText("(0)");
    expect(await formData(page)).toEqual([]);
  });
  test("data-at-remote: the app replaces the items with search results; the picked items stay picked (review focus 5)", async ({ page }) => {
    await load(page, "transfer");
    await page.evaluate(() => {
      const fs = document.querySelector(".at-transfer")!;
      fs.setAttribute("data-at-remote", "");
      const list = fs.querySelector(":scope > .at-transfer__list")!;
      list.innerHTML = '<li><label class="at-checkbox"><input class="at-checkbox__input" type="checkbox" name="screens[]" value="lcd-hn-004"><span class="at-checkbox__box"></span><span class="at-checkbox__label">Royal City · LCD 04</span></label></li><li><label class="at-checkbox"><input class="at-checkbox__input" type="checkbox" name="screens[]" value="led-hn-001"><span class="at-checkbox__box"></span><span class="at-checkbox__label">Vincom Bà Triệu · LED 01</span></label></li>';
    });
    const target = page.locator('.at-transfer__pane[data-pane="target"]');
    await expect(target.locator(".at-transfer__title")).toContainText("(3)");
    expect((await formData(page)).sort()).toEqual(["kiosk-hn-012", "led-dn-001", "led-hn-001"]);
    await page.locator('.at-transfer__pane[data-pane="source"] .at-transfer__list .at-checkbox__input').first().check({ force: true });
    await page.locator('[data-move="add"]').click();
    expect((await formData(page)).sort()).toEqual(["kiosk-hn-012", "lcd-hn-004", "led-dn-001", "led-hn-001"]);
    await target.locator(".at-transfer__item", { hasText: "Aeon Long Biên" }).locator("input").check({ force: true });
    await page.locator('[data-move="remove"]').click();
    expect((await formData(page)).sort()).toEqual(["lcd-hn-004", "led-dn-001", "led-hn-001"]);
    await expect(target.locator(".at-transfer__title")).toContainText("(3)");
  });
  test("marking 3 on the left enables Thêm (3); moving updates counts, the live region and the form", async ({ page }) => {
    await load(page, "transfer");
    const t = page.locator(".at-transfer").first();
    const src = t.locator('.at-transfer__pane[data-pane="source"]');
    const dst = t.locator('.at-transfer__pane[data-pane="target"]');
    const before = (await formData(page)).length;
    const add = t.locator('[data-move="add"]');
    await expect(add).toBeDisabled();
    const boxes = src.locator(".at-transfer__list .at-checkbox__input:not(:disabled)");
    for (let i = 0; i < 3; i++) await boxes.nth(i).check({ force: true });
    await expect(add).toBeEnabled();
    await expect(add).toContainText("Thêm (3)");
    await add.click();
    await expect(dst.locator(".at-transfer__title")).toContainText(`(${before + 3})`);
    await expect(t.locator("[aria-live]")).toContainText("Đã thêm 3");
    expect((await formData(page)).length).toBe(before + 3);
    // and back (review focus 2)
    const back = dst.locator(".at-transfer__list .at-checkbox__input:not(:disabled)");
    await back.nth(0).check({ force: true });
    await back.nth(1).check({ force: true });
    await t.locator('[data-move="remove"]').click();
    await expect(t.locator("[aria-live]")).toContainText("Đã bỏ 2");
    expect((await formData(page)).length).toBe(before + 1);
  });
  test("a disabled item cannot move and keeps its state", async ({ page }) => {
    await load(page, "transfer");
    const t = page.locator(".at-transfer").first();
    const before = await formData(page);
    await t.locator('.at-transfer__pane[data-pane="source"] .at-transfer__all input').check({ force: true });
    await t.locator('[data-move="add"]').click();
    const after = await formData(page);
    const disabledValues = await page.evaluate(() => [...document.querySelectorAll<HTMLInputElement>('.at-transfer input[name="screens[]"]:disabled')].map((i) => i.value));
    expect(disabledValues.length).toBeGreaterThan(0);
    for (const v of disabledValues) expect(after.includes(v)).toBe(before.includes(v));
  });
  test("Chọn tất cả marks only the items left visible by the search", async ({ page }) => {
    await load(page, "transfer");
    const src = page.locator('.at-transfer__pane[data-pane="source"]').first();
    await src.locator(".at-transfer__search").fill("vincom");
    const visible = await src.locator(".at-transfer__item:visible").count();
    expect(visible).toBeGreaterThan(0);
    await src.locator(".at-transfer__all input").check({ force: true });
    await expect(page.locator('[data-move="add"]').first()).toContainText(`Thêm (${visible})`);
    await src.locator(".at-transfer__search").fill("khong co gi");
    await expect(src.locator(".at-transfer__empty")).toBeVisible();
  });
  test("ArrowDown / ArrowUp move between the checkboxes of a list", async ({ page }) => {
    await load(page, "transfer");
    const boxes = page.locator('.at-transfer__pane[data-pane="source"] .at-transfer__list .at-checkbox__input');
    await boxes.first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(boxes.nth(1)).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(boxes.first()).toBeFocused();
  });
  test("under 640px the panes stack", async ({ page }) => {
    await page.setViewportSize({ width: 480, height: 900 });
    await load(page, "transfer");
    const a = await page.locator('.at-transfer__pane[data-pane="source"]').first().boundingBox();
    const b = await page.locator('.at-transfer__pane[data-pane="target"]').first().boundingBox();
    expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1);
  });
  test("data-at-remote: typing emits at:search and does not filter", async ({ page }) => {
    await load(page, "transfer");
    await page.evaluate(() => {
      const t = document.querySelector(".at-transfer")!;
      t.setAttribute("data-at-remote", "");
      t.addEventListener("at:search", (e) => ((window as any).__q = (e as CustomEvent).detail));
    });
    const src = page.locator('.at-transfer__pane[data-pane="source"]').first();
    const n = await src.locator(".at-transfer__item:visible").count();
    await src.locator(".at-transfer__search").fill("vincom");
    await expect.poll(() => page.evaluate(() => (window as any).__q)).toEqual({ query: "vincom", pane: "source" });
    expect(await src.locator(".at-transfer__item:visible").count()).toBe(n);
  });
  test("without JS it is one checkbox list that submits", async ({ page }) => {
    await load(page, "transfer", false);
    await expect(page.locator(".at-transfer__pane")).toHaveCount(0);
    const checked = await page.locator('.at-transfer input[name="screens[]"]:checked').count();
    expect((await formData(page)).length).toBe(checked);
  });
});

test.describe("tree-select", () => {
  const leaf = (page: Page, text: string) => page.locator(".at-tree-select .at-tree__leaf", { hasText: text }).first();
  const open = async (page: Page) => {
    await page.locator(".at-tree-select__trigger").first().click();
    await expect(page.locator(".at-tree-select__content").first()).toBeVisible();
  };
  test("trigger is a combobox; Enter opens into the search, ArrowDown into the tree, Space ticks, Esc closes", async ({ page }) => {
    await load(page, "tree-select");
    const trigger = page.locator(".at-tree-select__trigger").first();
    await expect(trigger).toHaveAttribute("role", "combobox");
    await expect(trigger).toHaveAttribute("aria-haspopup", "tree");
    await expect(page.locator(".at-tree-select__content").first()).toBeHidden();
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".at-tree-select__search").first()).toBeFocused();
    await page.keyboard.press("ArrowDown");
    const first = page.locator('.at-tree-select [role="treeitem"]').first();
    await expect(first).toBeFocused();
    await page.keyboard.press("Space");
    await expect(page.locator(".at-tree-select .at-tag").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".at-tree-select__content").first()).toBeHidden();
    await expect(trigger).toBeFocused();
  });
  test("read-only without JS: the tree's boxes cannot change and the picks still submit (review 2026-12-21)", async ({ page }) => {
    await load(page, "tree-select", false, "states.html");
    const ro = page.locator(".at-tree-select").filter({ has: page.locator('[aria-readonly="true"]') });
    const boxes = ro.locator(".at-tree__check");
    expect(await boxes.count()).toBeGreaterThan(0);
    expect(await boxes.evaluateAll((bs) => bs.every((b) => (b as HTMLInputElement).disabled))).toBe(true);
    const sent = await ro.evaluate((el) => {
      const form = document.createElement("form");
      el.before(form);
      form.append(el);
      return new FormData(form).getAll("screens[]");
    });
    expect(sent).toEqual(["royal"]);
  });
  test("Tab out of the popup closes it (review 2026-12-18)", async ({ page }) => {
    await load(page, "tree-select");
    await open(page);
    // Opening moves focus to the search: wait for it, or the first Tab can start from the trigger.
    await expect(page.locator(".at-tree-select__search").first()).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.locator(".at-tree-select__content").first()).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.locator(".at-tree-select__content").first()).toBeHidden();
    await expect(page.locator(".at-tree-select__trigger").first()).toHaveAttribute("aria-expanded", "false");
  });
  test("a press on a blank part of the popup keeps it open", async ({ page }) => {
    await load(page, "tree-select");
    await open(page);
    const box = (await page.locator(".at-tree-select__content").first().boundingBox())!;
    // Inside the popup's bottom padding, below the last row.
    await page.mouse.click(box.x + 2, box.y + box.height - 2);
    await expect(page.locator(".at-tree-select__content").first()).toBeVisible();
  });
  test("the trigger's name carries the picked value for screen readers (review 2026-12-18)", async ({ page }) => {
    await load(page, "tree-select");
    const trigger = page.locator(".at-tree-select__trigger").first();
    await expect(trigger).toHaveAccessibleName("Màn hình");
    await open(page);
    const tick = async (t: string) => {
      await page.locator(".at-tree-select__search").first().fill(t);
      await leaf(page, t).click();
    };
    await tick("Vincom Bà Triệu");
    await expect(trigger).toHaveAccessibleName("Màn hình Vincom Bà Triệu · LED 01");
    for (const t of ["Royal City", "Times City", "Landmark 81", "Aeon Tân Phú"]) await tick(t);
    // Hà Nội is fully ticked (one tag), then Landmark 81, Aeon Tân Phú.
    await expect(trigger).toHaveAccessibleName("Màn hình Hà Nội (3), Landmark 81 · LED 02, Aeon Tân Phú · Kiosk 03");
  });
  test("a fully ticked branch shows one tag; more than 3 tags fold into +N; Backspace drops the last", async ({ page }) => {
    await load(page, "tree-select");
    await open(page);
    await page.locator(".at-tree-select .at-tree__item:has(> .at-tree__group) > .at-tree__check").first().check({ force: true });
    await expect(page.locator(".at-tree-select .at-tag")).toHaveCount(1);
    await expect(page.locator(".at-tree-select .at-tag").first()).toContainText("Hà Nội (3)");
    await page.locator(".at-tree-select .at-tag .at-tag__remove").first().click();
    await expect(page.locator(".at-tree-select .at-tag")).toHaveCount(0);
    await open(page);
    for (const t of ["Vincom Bà Triệu", "Landmark 81", "Vincom Đồng Khởi", "Vincom Đà Nẵng", "Aeon Hải Phòng"]) {
      await page.locator(".at-tree-select__search").first().fill(t);
      await leaf(page, t).click();
    }
    await page.locator(".at-tree-select__search").first().fill("");
    await expect(page.locator(".at-tree-select .at-tag")).toHaveCount(3);
    await expect(page.locator(".at-tree-select__more").first()).toHaveText("+2");
    await page.locator(".at-tree-select__search").first().focus();
    await page.keyboard.press("Backspace");
    await expect(page.locator(".at-tree-select__more").first()).toHaveText("+1");
  });
  test("search keeps the matches with their branches open, and restores the branches when cleared (review focus 1)", async ({ page }) => {
    await load(page, "tree-select");
    await open(page);
    const openStates = () => page.locator(".at-tree-select details.at-tree__group").evaluateAll((ds) => ds.map((d) => (d as HTMLDetailsElement).open));
    const before = await openStates();
    await page.locator(".at-tree-select__search").first().fill("royal");
    await expect(leaf(page, "Royal City")).toBeVisible();
    await expect(leaf(page, "Aeon Tân Phú")).toBeHidden();
    expect(await page.locator(".at-tree-select details.at-tree__group").first().evaluate((d) => (d as HTMLDetailsElement).open)).toBe(true);
    await page.locator(".at-tree-select__search").first().fill("khong co gi");
    await expect(page.locator(".at-tree-select__empty").first()).toBeVisible();
    await page.locator(".at-tree-select__search").first().fill("");
    expect(await openStates()).toEqual(before);
    await expect(leaf(page, "Aeon Tân Phú")).toBeAttached();
  });
  test("data-at-remote: emits at:search, keeps the selection when the tree is replaced (review focus 5)", async ({ page }) => {
    await load(page, "tree-select");
    await page.evaluate(() => {
      const ts = document.querySelector(".at-tree-select")!;
      ts.setAttribute("data-at-remote", "");
      ts.addEventListener("at:search", (e) => ((window as any).__q = (e as CustomEvent).detail));
    });
    await open(page);
    await page.locator(".at-tree-select details.at-tree__group").first().evaluate((d) => ((d as HTMLDetailsElement).open = true));
    await leaf(page, "Royal City").click();
    await page.locator(".at-tree-select__search").first().fill("vincom");
    await expect.poll(() => page.evaluate(() => (window as any).__q)).toEqual({ query: "vincom" });
    await page.evaluate(() => {
      const tree = document.querySelector(".at-tree-select .at-tree")!;
      tree.innerHTML = '<li class="at-tree__item"><input class="at-tree__check" type="checkbox" aria-label="Hà Nội"><details class="at-tree__group" open><summary class="at-tree__label">Hà Nội</summary><ul class="at-tree__children"><li class="at-tree__item"><label class="at-tree__leaf"><input class="at-tree__check" type="checkbox" name="screens[]" value="vincom-bt">Vincom Bà Triệu · LED 01</label></li></ul></details></li>';
    });
    await expect(page.locator(".at-tree-select .at-tag")).toContainText(["Royal City · LCD 04"]);
    const values = await page.evaluate(() => {
      const ts = document.querySelector(".at-tree-select")!;
      const form = document.createElement("form");
      ts.before(form);
      form.append(ts);
      return new FormData(form).getAll("screens[]");
    });
    expect(values).toEqual(["royal"]);
    await expect(page.locator('.at-tree-select [role="treeitem"]').first()).toHaveAttribute("aria-level", "1");
  });
  test("popup: at least 280px wide, at most 360px tall", async ({ page }) => {
    await load(page, "tree-select");
    await open(page);
    await page.locator(".at-tree-select details.at-tree__group").evaluateAll((ds) => ds.forEach((d) => ((d as HTMLDetailsElement).open = true)));
    const box = (await page.locator(".at-tree-select__content").first().boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(280);
    expect(box.height).toBeLessThanOrEqual(360);
  });
  test("without JS the tree of checkboxes is on the page and submits the ticked leaves", async ({ page }) => {
    await load(page, "tree-select", false);
    await expect(page.locator(".at-tree-select__control").first()).toBeHidden();
    await expect(page.locator(".at-tree-select .at-tree").first()).toBeVisible();
    await page.locator(".at-tree-select details.at-tree__group").first().evaluate((d) => ((d as HTMLDetailsElement).open = true));
    await leaf(page, "Royal City").click();
    const values = await page.evaluate(() => {
      const ts = document.querySelector(".at-tree-select")!;
      const form = document.createElement("form");
      ts.before(form);
      form.append(ts);
      return new FormData(form).getAll("screens[]");
    });
    expect(values).toEqual(["royal"]);
  });
});

test.describe("cascader", () => {
  const selects = (page: Page, nth = 0) => page.locator(".at-cascader").nth(nth).locator("select");
  const values = (page: Page, nth = 0) => selects(page, nth).evaluateAll((ss) => ss.map((s) => (s as HTMLSelectElement).value));
  const control = (page: Page, nth = 0) => page.locator(".at-cascader").nth(nth).locator(".at-cascader__control");
  const option = (page: Page, text: string) => page.locator('.at-cascader__content:visible [role="option"]', { hasText: text }).first();
  test("with JS the selects and Nạp tầng tiếp hide; the control is a combobox showing the picked path", async ({ page }) => {
    await load(page, "cascader", true, "states.html");
    await expect(selects(page).first()).toBeHidden();
    await expect(page.locator(".at-cascader__next").first()).toBeHidden();
    await expect(control(page)).toHaveAttribute("role", "combobox");
    await expect(control(page)).toHaveAttribute("aria-haspopup", "listbox");
    await expect(control(page)).toContainText("Bán lẻ / Siêu thị / Tiện lợi");
  });
  test("the same value under two parents: picking one keeps its own option and label (review 2026-12-21)", async ({ page }) => {
    await load(page, "cascader");
    await page.evaluate(() => {
      const s = document.querySelectorAll<HTMLSelectElement>(".at-cascader select")[1];
      s.insertAdjacentHTML("beforeend", '<option value="other" data-parent="retail">Khác (bán lẻ)</option><option value="other" data-parent="fnb">Khác (ăn uống)</option>');
    });
    await control(page).click();
    await option(page, "Ăn uống").click();
    await option(page, "Khác (ăn uống)").click();
    await expect(control(page)).toContainText("Ăn uống / Khác (ăn uống)");
    const chosen = await selects(page).nth(1).evaluate((s: HTMLSelectElement) => s.selectedOptions[0].getAttribute("data-parent"));
    expect(chosen).toBe("fnb");
    // Open again: the highlighted path is the picked one.
    await control(page).click();
    await expect(page.locator('.at-cascader__content:visible [role="option"][aria-selected="true"]')).toHaveText(["Ăn uống, có mục con", "Khác (ăn uống)"]);
  });
  test("Space on an option with children opens its column, like Enter; it never picks half a path (review 2026-12-18)", async ({ page }) => {
    await load(page, "cascader");
    const before = await values(page);
    await control(page).focus();
    await page.keyboard.press("Enter");
    await expect(option(page, "Bán lẻ")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(control(page)).toHaveAttribute("aria-expanded", "true");
    expect(await values(page)).toEqual(before);
    // Focus moved into Bán lẻ's column (level 1), as Enter and → do.
    expect(await page.evaluate(() => document.activeElement?.closest<HTMLElement>(".at-cascader__column")?.dataset.level)).toBe("1");
  });
  test("keys: Enter opens, ↓ moves in the column, → opens the child column, ← goes back, Enter on a leaf picks and closes", async ({ page }) => {
    await load(page, "cascader");
    await control(page).focus();
    await page.keyboard.press("Enter");
    await expect(control(page)).toHaveAttribute("aria-expanded", "true");
    await expect(option(page, "Bán lẻ")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(option(page, "Ăn uống")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(option(page, "Cà phê")).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(option(page, "Ăn uống")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(option(page, "Chuỗi cà phê")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator(".at-cascader__content").first()).toBeHidden();
    await expect(control(page)).toBeFocused();
    expect(await values(page)).toEqual(["fnb", "coffee", "coffee-chain"]);
    await expect(control(page)).toContainText("Ăn uống / Cà phê / Chuỗi cà phê");
  });
  test("a new parent clears the levels below it (review focus 4); Esc keeps the old value", async ({ page }) => {
    await load(page, "cascader", true, "states.html");
    expect(await values(page)).toEqual(["retail", "supermarket", "convenience"]);
    await control(page).click();
    await option(page, "Ăn uống").click();
    await page.keyboard.press("Escape");
    expect(await values(page)).toEqual(["retail", "supermarket", "convenience"]);
    await control(page).click();
    await option(page, "Khác").click();
    expect(await values(page)).toEqual(["other", "", ""]);
    await control(page).click();
    await option(page, "Tài chính").click();
    await option(page, "Ngân hàng").click();
    expect(await values(page)).toEqual(["finance", "bank", ""]);
  });
  test("typeahead: si jumps to Siêu thị", async ({ page }) => {
    await load(page, "cascader");
    await control(page).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowRight");
    await expect(option(page, "Thời trang")).toBeFocused();
    await page.keyboard.type("si");
    await expect(option(page, "Siêu thị")).toBeFocused();
  });
  test("a long path is cut at its start so the last item stays visible", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await load(page, "cascader", true, "longtext.html");
    const path = page.locator(".at-cascader__path").first();
    expect(await path.evaluate((p) => p.scrollWidth > p.clientWidth)).toBe(true);
    expect(await path.evaluate((p) => getComputedStyle(p).direction)).toBe("rtl");
    await expect(path.locator("bdi")).toContainText("Cửa hàng tiện lợi mở cửa 24 giờ");
  });
  test("readonly and disabled do not open", async ({ page }) => {
    await load(page, "cascader", true, "states.html");
    for (const i of [2, 3]) {
      await control(page, i).click({ force: true });
      await expect(control(page, i)).toHaveAttribute("aria-expanded", "false");
    }
  });
  test("without JS the three selects and Nạp tầng tiếp show", async ({ page }) => {
    await load(page, "cascader", false);
    await expect(selects(page)).toHaveCount(3);
    for (const s of await selects(page).all()) await expect(s).toBeVisible();
    await expect(page.locator(".at-cascader__next").first()).toBeVisible();
    await expect(page.locator(".at-cascader__control")).toHaveCount(0);
  });
});
