// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { isLocked } from "../src/core";
import { init } from "../src/lib";

// Spec 2026-12-16-state-debt-design.md §4: behaviors respect readonly / disabled at the moment people act.
beforeEach(() => {
  document.body.innerHTML = "";
});
const mount = (html: string) => {
  document.body.innerHTML = html;
  init(document);
  return document.body.firstElementChild as HTMLElement;
};
const key = (el: Element, k: string) => {
  const e = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true });
  el.dispatchEvent(e);
  return e;
};

describe("isLocked", () => {
  it("is true for disabled, readonly and aria-readonly=true", () => {
    const make = (attrs: string) => {
      document.body.innerHTML = `<input ${attrs}>`;
      return document.querySelector("input")!;
    };
    expect(isLocked(make("disabled"))).toBe(true);
    expect(isLocked(make("readonly"))).toBe(true);
    expect(isLocked(make('aria-readonly="true"'))).toBe(true);
    expect(isLocked(make('aria-readonly="false"'))).toBe(false);
    expect(isLocked(make(""))).toBe(false);
    expect(isLocked(null)).toBe(false);
  });
});

describe("pickers do not open while locked", () => {
  const cases = [
    ["datepicker", '<div class="at-datepicker" data-at-datepicker><input class="at-input at-datepicker__input" type="date" aria-label="d" value="2026-12-24" readonly></div>', ".at-datepicker__toggle"],
    ["datetimepicker", '<div class="at-datetimepicker" data-at-datetimepicker><input class="at-input at-datetimepicker__input" type="datetime-local" aria-label="d" value="2026-12-24T20:00" readonly></div>', ".at-datetimepicker__toggle"],
    ["monthpicker", '<div class="at-monthpicker" data-at-monthpicker><input class="at-input at-monthpicker__input" type="month" aria-label="m" value="2026-11" readonly></div>', ".at-monthpicker__toggle"],
  ] as const;
  for (const [name, html, toggleSel] of cases) {
    it(`${name}: field click, toggle click and ArrowDown do nothing when readonly; work again once readonly is removed`, () => {
      const root = mount(html);
      const input = root.querySelector("input")!;
      const toggle = root.querySelector<HTMLButtonElement>(toggleSel)!;
      input.click();
      toggle.click();
      key(input, "ArrowDown");
      expect(toggle.getAttribute("aria-expanded")).not.toBe("true");
      input.removeAttribute("readonly");
      toggle.click();
      expect(toggle.getAttribute("aria-expanded")).toBe("true");
    });
  }

  it("datepicker: disabled also blocks opening", () => {
    const root = mount('<div class="at-datepicker" data-at-datepicker><input class="at-input at-datepicker__input" type="date" aria-label="d" disabled></div>');
    const toggle = root.querySelector<HTMLButtonElement>(".at-datepicker__toggle")!;
    toggle.click();
    expect(toggle.getAttribute("aria-expanded")).not.toBe("true");
  });

  it("daterange: readonly fields do not open the calendars", () => {
    const root = mount('<fieldset class="at-daterange" data-at-daterange><legend class="at-daterange__legend">K</legend><input class="at-input at-daterange__from" type="date" aria-label="f" value="2026-12-01" readonly><input class="at-input at-daterange__to" type="date" aria-label="t" value="2026-12-31" readonly></fieldset>');
    const toggle = root.querySelector<HTMLButtonElement>(".at-daterange__toggle")!;
    toggle.click();
    root.querySelector<HTMLInputElement>(".at-daterange__from")!.click();
    expect(toggle.getAttribute("aria-expanded")).not.toBe("true");
  });

  it("timepicker: readonly field does not open its listbox", () => {
    const root = mount('<div class="at-timepicker" data-at-timepicker data-step="15"><input class="at-input at-timepicker__input" type="time" aria-label="t" value="08:00" readonly></div>');
    const input = root.querySelector("input")!;
    input.click();
    key(input, "ArrowDown");
    const listbox = root.querySelector<HTMLElement>(".at-timepicker__listbox");
    expect(!listbox || listbox.hidden).toBe(true);
  });
});

describe("fields do not change while locked", () => {
  it("number-input: step buttons do not change a readonly value", () => {
    const root = mount('<div class="at-number-input" data-at-number-input><input class="at-input at-number-input__control" type="number" value="2" aria-label="n" readonly></div>');
    root.querySelector<HTMLButtonElement>(".at-number-input__step--up")!.click();
    expect(root.querySelector("input")!.value).toBe("2");
  });

  it("combobox: a readonly field does not open the listbox", () => {
    const root = mount('<div class="at-combobox" data-at-combobox><input class="at-input at-combobox__input" list="cl" aria-label="c" value="Aeon" readonly><datalist id="cl"><option value="Aeon"></option><option value="Royal"></option></datalist></div>');
    const input = root.querySelector<HTMLInputElement>(".at-combobox__input")!;
    input.click();
    key(input, "ArrowDown");
    const listbox = root.querySelector<HTMLElement>(".at-combobox__listbox");
    expect(!listbox || listbox.hidden).toBe(true);
  });

  it("tags-input: readonly mirrors to the entry and Enter adds no tag", () => {
    const root = mount('<div class="at-tags-input" data-at-tags-input><input class="at-input at-tags-input__source" aria-label="k" value="LED" readonly></div>');
    const entry = root.querySelector<HTMLInputElement>(".at-tags-input__entry")!;
    expect(entry.readOnly).toBe(true);
    const before = root.querySelectorAll(".at-tag, [class*='at-tags-input__tag']").length;
    entry.value = "Mới";
    key(entry, "Enter");
    expect(root.querySelectorAll(".at-tag, [class*='at-tags-input__tag']").length).toBe(before);
  });

  it("pin-input: readonly copies to every cell", () => {
    const root = mount('<div class="at-pin-input" data-at-pin-input data-length="4"><input class="at-input at-pin-input__single" aria-label="p" maxlength="4" value="2026" readonly></div>');
    const cells = [...root.querySelectorAll<HTMLInputElement>(".at-pin-input__cell")];
    expect(cells.length).toBe(4);
    for (const c of cells) expect(c.readOnly).toBe(true);
  });

  it("select with aria-readonly: arrow keys and typing are blocked", () => {
    mount('<div class="at-select"><select class="at-select__control" aria-label="s" aria-readonly="true"><option>A</option><option>B</option></select></div>');
    const select = document.querySelector("select")!;
    expect(key(select, "ArrowDown").defaultPrevented).toBe(true);
    expect(key(select, "b").defaultPrevented).toBe(true);
    expect(key(select, "Tab").defaultPrevented).toBe(false);
    const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    select.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
  });
});

describe("arrow keys skip disabled items (state-debt §5)", () => {
  it("menu: ArrowDown from item 1 goes straight to item 3; ArrowUp back to item 1", () => {
    const root = mount('<details class="at-menu" data-at-menu><summary class="at-menu__trigger">Menu</summary><div class="at-menu__content" role="menu"><button class="at-menu__item" role="menuitem" type="button">A</button><button class="at-menu__item" role="menuitem" type="button" aria-disabled="true">B</button><button class="at-menu__item" role="menuitem" type="button">C</button></div></details>');
    const [a, , c] = [...root.querySelectorAll<HTMLButtonElement>(".at-menu__item")];
    (root as HTMLDetailsElement).open = true;
    a.focus();
    key(a, "ArrowDown");
    expect(document.activeElement).toBe(c);
    key(c, "ArrowUp");
    expect(document.activeElement).toBe(a);
  });

  it("command palette: disabled items render aria-disabled and are skipped", () => {
    document.body.innerHTML = '<button type="button" data-at-command-open="cmd">Mở</button><dialog class="at-command" id="cmd" aria-label="Tìm" data-at-command><div class="at-command__search"><input class="at-command__input" type="text" role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-label="Tìm"></div><ul class="at-command__list" id="cmd-list" role="listbox" aria-label="Kết quả"></ul><script type="application/json" data-at-command-items>[{"label":"A","href":"#a"},{"label":"B","href":"#b","disabled":true},{"label":"C","href":"#c"}]</script></dialog>';
    const dlg = document.querySelector<HTMLDialogElement>("dialog")!;
    dlg.showModal ??= function (this: HTMLDialogElement) { this.open = true; };
    init(document);
    document.querySelector<HTMLButtonElement>("[data-at-command-open]")!.click();
    const input = document.querySelector<HTMLInputElement>(".at-command__input")!;
    const opts = [...document.querySelectorAll<HTMLElement>(".at-command__option")];
    expect(opts[1].getAttribute("aria-disabled")).toBe("true");
    expect(opts[0].getAttribute("aria-selected")).toBe("true");
    key(input, "ArrowDown");
    expect(opts[2].getAttribute("aria-selected")).toBe("true");
    key(input, "ArrowUp");
    expect(opts[0].getAttribute("aria-selected")).toBe("true");
  });
});

describe("tabs with a disabled tab (state-debt §5)", () => {
  it("the disabled tab becomes role=tab, stays out of the tab order and ignores clicks", () => {
    const root = mount('<div class="at-tabs" data-at-tabs><nav class="at-tabs__list" aria-label="T"><a class="at-tabs__tab" href="?t=0" data-at-tab="p0" aria-current="page">A</a><a class="at-tabs__tab" href="?t=1" data-at-tab="p1">B</a><a class="at-tabs__tab" role="link" aria-disabled="true">C</a></nav><section class="at-tabs__panel" id="p0" aria-label="A"></section><section class="at-tabs__panel" id="p1" aria-label="B" hidden></section></div>');
    const [a, , c] = [...root.querySelectorAll<HTMLElement>(".at-tabs__tab")];
    expect(c.getAttribute("role")).toBe("tab");
    expect(c.getAttribute("aria-disabled")).toBe("true");
    expect(c.tabIndex).toBe(-1);
    c.click();
    expect(a.getAttribute("aria-selected")).toBe("true");
  });
});

describe("self-review fixes (state-debt batch 1)", () => {
  it("pin-input: paste and Backspace do not change readonly cells", () => {
    const root = mount('<div class="at-pin-input" data-at-pin-input data-length="4"><input class="at-input at-pin-input__single" aria-label="p" maxlength="4" value="2026" readonly></div>');
    const single = root.querySelector<HTMLInputElement>(".at-pin-input__single")!;
    const cells = [...root.querySelectorAll<HTMLInputElement>(".at-pin-input__cell")];
    const paste = new Event("paste", { bubbles: true, cancelable: true }) as Event & { clipboardData: unknown };
    Object.defineProperty(paste, "clipboardData", { value: { getData: () => "9999" } });
    cells[0].dispatchEvent(paste);
    cells[3].value = "";
    key(cells[3], "Backspace");
    expect(single.value).toBe("2026");
    expect(cells[2].value).toBe("2");
  });

  it("combobox from a select with aria-readonly: the text field is readonly and the listbox stays shut", () => {
    const root = mount('<div class="at-combobox" data-at-combobox><select class="at-combobox__native" aria-label="Màn hình" aria-readonly="true"><option value="a" selected>Aeon</option><option value="b">Royal</option></select></div>');
    const input = root.querySelector<HTMLInputElement>("input")!;
    expect(input.readOnly).toBe(true);
    input.click();
    key(input, "ArrowDown");
    const listbox = root.querySelector<HTMLElement>(".at-combobox__listbox");
    expect(!listbox || listbox.hidden).toBe(true);
  });
});
