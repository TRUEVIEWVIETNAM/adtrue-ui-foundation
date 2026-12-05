// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { destroy, init } from "../src/lib";

beforeEach(() => {
  document.body.innerHTML = "";
});
const mount = (html: string) => {
  document.body.innerHTML = html;
  init(document);
  return document.body.firstElementChild as HTMLElement;
};
const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const type = (input: HTMLInputElement, v: string) => {
  input.value = v;
  input.dispatchEvent(new Event("input", { bubbles: true }));
};

describe("number-input", () => {
  it("number-input step buttons clamp to min/max", () => {
    const root = mount('<div class="at-number-input" data-at-number-input><input class="at-input at-number-input__control" type="number" min="1" max="3" step="1" value="2" aria-label="n"></div>');
    const input = root.querySelector("input")!;
    const up = root.querySelector<HTMLButtonElement>(".at-number-input__step--up")!;
    const down = root.querySelector<HTMLButtonElement>(".at-number-input__step--down")!;
    expect(up.getAttribute("aria-label")).toBeTruthy();
    up.click();
    up.click();
    expect(input.value).toBe("3");
    down.click();
    down.click();
    down.click();
    expect(input.value).toBe("1");
    destroy(document);
    expect(root.querySelector(".at-number-input__step--up")).toBeNull();
  });
});

describe("password-input", () => {
  it("password toggle switches type and aria-pressed", () => {
    const root = mount('<div class="at-password-input" data-at-password-input><input class="at-input at-password-input__control" type="password" aria-label="p"></div>');
    const input = root.querySelector("input")!;
    const toggle = root.querySelector<HTMLButtonElement>(".at-password-input__toggle")!;
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    toggle.click();
    expect(input.type).toBe("text");
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    toggle.click();
    expect(input.type).toBe("password");
  });
});

describe("pin-input", () => {
  it("pin-input: typing fills cells and the hidden input; paste of 6 digits fills all", () => {
    const root = mount('<div class="at-pin-input" data-at-pin-input data-length="6"><input class="at-input at-pin-input__single" name="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Mã OTP"></div>');
    const single = root.querySelector<HTMLInputElement>(".at-pin-input__single")!;
    const cells = [...root.querySelectorAll<HTMLInputElement>(".at-pin-input__cell")];
    expect(cells).toHaveLength(6);
    expect(single.hidden).toBe(true);
    type(cells[0], "1");
    type(cells[1], "2");
    expect(single.value).toBe("12");
    expect(cells[1].getAttribute("aria-label")).toContain("2");
    const paste = new Event("paste", { bubbles: true, cancelable: true }) as Event & { clipboardData: { getData: () => string } };
    Object.defineProperty(paste, "clipboardData", { value: { getData: () => "987654" } });
    cells[0].dispatchEvent(paste);
    expect(cells.map((c) => c.value).join("")).toBe("987654");
    expect(single.value).toBe("987654");
  });
});

describe("tags-input", () => {
  it("tags-input: Enter and comma add a tag; remove button removes; hidden value stays comma-joined", () => {
    const root = mount('<div class="at-tags-input" data-at-tags-input><input class="at-input at-tags-input__source" name="regions" value="Hà Nội" aria-label="Khu vực"></div>');
    const source = root.querySelector<HTMLInputElement>(".at-tags-input__source")!;
    const entry = root.querySelector<HTMLInputElement>(".at-tags-input__entry")!;
    expect(root.querySelectorAll(".at-tag")).toHaveLength(1);
    type(entry, "Đà Nẵng");
    key(entry, "Enter");
    type(entry, "Huế,");
    expect(source.value).toBe("Hà Nội, Đà Nẵng, Huế");
    root.querySelector<HTMLButtonElement>(".at-tag__remove")!.click();
    expect(source.value).toBe("Đà Nẵng, Huế");
  });
});

describe("range-slider", () => {
  it("range-slider keeps min ≤ max when thumbs cross", () => {
    const root = mount('<fieldset class="at-range-slider" data-at-range-slider><legend class="at-range-slider__legend">Giá</legend><input class="at-range-slider__input" type="range" name="min" min="0" max="100" value="20" aria-label="Từ"><input class="at-range-slider__input" type="range" name="max" min="0" max="100" value="60" aria-label="Đến"></fieldset>');
    const [from, to] = root.querySelectorAll<HTMLInputElement>(".at-range-slider__input");
    expect(root.getAttribute("data-state")).toBe("ready");
    type(from, "80");
    expect(from.value).toBe("60");
    type(to, "10");
    expect(to.value).toBe("60");
    expect(root.style.getPropertyValue("--at-range-from")).toBe("60%");
  });
});

describe("date-time-picker", () => {
  it("date-time-picker: server render (native + nameless twin) upgrades like DatePicker", () => {
    const root = mount('<div class="at-datetimepicker" data-at-datetimepicker lang="vi"><input class="at-input at-datetimepicker__input" id="dt" type="datetime-local" name="at" value="2026-12-01T09:30"><input type="hidden" data-at-iso="dt" value="2026-12-01T09:30"></div>');
    const input = root.querySelector<HTMLInputElement>(".at-datetimepicker__input")!;
    const hidden = root.querySelector<HTMLInputElement>('input[type="hidden"]')!;
    expect(input.type).toBe("text");
    expect(input.value).toBe("01/12/2026 09:30");
    expect(input.hasAttribute("name")).toBe(false);
    expect(hidden.name).toBe("at");
    expect(root.querySelectorAll('input[type="hidden"]')).toHaveLength(1);
    input.value = "02/12/2026 14:05";
    input.dispatchEvent(new Event("change", { bubbles: true }));
    expect(hidden.value).toBe("2026-12-02T14:05");
    destroy(document);
    expect(input.type).toBe("datetime-local");
    expect(input.getAttribute("name")).toBe("at");
  });
});

describe("month-picker", () => {
  it("month-picker formats mm/yyyy and submits yyyy-mm", () => {
    const root = mount('<div class="at-monthpicker" data-at-monthpicker lang="vi"><input class="at-input at-monthpicker__input" id="mp" type="month" name="month" value="2026-12"></div>');
    const input = root.querySelector<HTMLInputElement>(".at-monthpicker__input")!;
    const hidden = root.querySelector<HTMLInputElement>('input[type="hidden"]')!;
    expect(input.value).toBe("12/2026");
    expect(hidden.name).toBe("month");
    expect(hidden.value).toBe("2026-12");
    root.querySelector<HTMLButtonElement>(".at-monthpicker__toggle")!.click();
    const months = root.querySelectorAll<HTMLButtonElement>(".at-monthpicker__month");
    expect(months).toHaveLength(12);
    expect(months[11].getAttribute("aria-pressed")).toBe("true");
    months[2].click();
    expect(hidden.value).toBe("2026-03");
    expect(input.value).toBe("03/2026");
  });
});

describe("final review: hidden source fields", () => {
  it("pin-input moves required to the first cell and shares hint, error and label", () => {
    document.body.innerHTML = '<div class="at-field"><label for="otp" id="otp-l">Mã</label><div class="at-pin-input" data-at-pin-input data-length="4"><input class="at-input at-pin-input__single" id="otp" name="otp" required aria-invalid="true" aria-describedby="otp-e" maxlength="4"></div><p id="otp-e">Sai mã</p></div>';
    init(document);
    const root = document.querySelector<HTMLElement>(".at-pin-input")!;
    const single = root.querySelector<HTMLInputElement>(".at-pin-input__single")!;
    const cells = [...root.querySelectorAll<HTMLInputElement>(".at-pin-input__cell")];
    expect(single.required).toBe(false);
    expect(cells[0].required).toBe(true);
    expect(cells.every((c) => c.getAttribute("aria-describedby") === "otp-e" && c.getAttribute("aria-invalid") === "true")).toBe(true);
    expect(root.getAttribute("role")).toBe("group");
    expect(root.getAttribute("aria-labelledby")).toBe("otp-l");
    destroy(document);
    expect(single.required).toBe(true);
    expect(root.hasAttribute("role")).toBe(false);
  });
  it("tags-input moves required and aria-invalid to the entry field", () => {
    const root = mount('<div class="at-tags-input" data-at-tags-input><input class="at-input at-tags-input__source" required aria-invalid="true" aria-label="Khu vực"></div>');
    const source = root.querySelector<HTMLInputElement>(".at-tags-input__source")!;
    const entry = root.querySelector<HTMLInputElement>(".at-tags-input__entry")!;
    expect(source.required).toBe(false);
    expect(entry.required).toBe(true);
    expect(entry.getAttribute("aria-invalid")).toBe("true");
    entry.value = "Huế";
    entry.dispatchEvent(new Event("input", { bubbles: true }));
    expect(entry.required).toBe(false);
  });
  it("tags-input ignores Enter and Backspace while an IME is composing", () => {
    const root = mount('<div class="at-tags-input" data-at-tags-input><input class="at-input at-tags-input__source" value="Hà Nội" aria-label="Khu vực"></div>');
    const source = root.querySelector<HTMLInputElement>(".at-tags-input__source")!;
    const entry = root.querySelector<HTMLInputElement>(".at-tags-input__entry")!;
    entry.value = "Hu";
    entry.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true }));
    expect(source.value).toBe("Hà Nội");
    entry.value = "";
    entry.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", isComposing: true, bubbles: true, cancelable: true }));
    expect(source.value).toBe("Hà Nội");
  });
});

it("pin-input cells take the single field's size modifier", () => {
  const root = mount('<div class="at-pin-input at-pin-input--lg" data-at-pin-input data-length="2"><input class="at-input at-input--lg at-pin-input__single" aria-label="Mã" maxlength="2"></div>');
  expect(root.querySelector(".at-pin-input__cell")!.className).toBe("at-input at-input--lg at-pin-input__cell");
});

it("range-slider shows the chosen range as text", () => {
  const root = mount('<fieldset class="at-range-slider" data-at-range-slider data-unit=" h"><legend class="at-range-slider__legend">Giờ</legend><input class="at-range-slider__input" type="range" min="0" max="24" value="8" aria-label="Từ"><input class="at-range-slider__input" type="range" min="0" max="24" value="22" aria-label="Đến"></fieldset>');
  const out = root.querySelector("output.at-range-slider__value")!;
  expect(out.textContent).toBe("8 h – 22 h");
  const from = root.querySelector<HTMLInputElement>(".at-range-slider__input")!;
  type(from, "10");
  expect(out.textContent).toBe("10 h – 22 h");
  expect(from.getAttribute("aria-valuetext")).toBe("10 h");
  destroy(document);
  expect(root.querySelector("output")).toBeNull();
});

it("month-picker upgrades a server render where the browser has no month input (Firefox, Safari)", () => {
  document.body.innerHTML = '<div class="at-monthpicker" data-at-monthpicker lang="vi"><input class="at-input at-monthpicker__input" id="mq" type="month" name="month" value="2026-12"><input type="hidden" data-at-iso="mq" value="2026-12"></div>';
  const input = document.querySelector<HTMLInputElement>(".at-monthpicker__input")!;
  // Browsers without the month type report .type "text" while the attribute stays "month".
  Object.defineProperty(input, "type", { get: () => input.getAttribute("type"), set: (v: string) => input.setAttribute("type", v), configurable: true });
  input.setAttribute("type", "month");
  Object.defineProperty(input, "type", { get: () => (input.getAttribute("type") === "month" ? "text" : input.getAttribute("type")), set: (v: string) => input.setAttribute("type", v), configurable: true });
  init(document);
  const hidden = document.querySelector<HTMLInputElement>('input[type="hidden"]')!;
  expect(input.value).toBe("12/2026");
  expect(input.hasAttribute("name")).toBe(false);
  expect(hidden.name).toBe("month");
});

it("month-picker drops the no-JS pattern while upgraded and restores it", () => {
  const root = mount('<div class="at-monthpicker" data-at-monthpicker lang="vi"><input class="at-input at-monthpicker__input" id="mr" type="month" pattern="[0-9]{4}-[0-9]{2}" value="2026-12"></div>');
  const input = root.querySelector<HTMLInputElement>(".at-monthpicker__input")!;
  expect(input.hasAttribute("pattern")).toBe(false);
  destroy(document);
  expect(input.getAttribute("pattern")).toBe("[0-9]{4}-[0-9]{2}");
});

describe("user feedback: clicking a date-like field opens its picker", () => {
  const cases = [
    ["datepicker", '<div class="at-datepicker" data-at-datepicker><input class="at-input at-datepicker__input" id="d1" type="date" value="2026-12-01" aria-label="Ngày"></div>', ".at-datepicker__input", ".at-datepicker__popover"],
    ["datetimepicker", '<div class="at-datetimepicker" data-at-datetimepicker><input class="at-input at-datetimepicker__input" id="d2" type="datetime-local" value="2026-12-01T09:30" aria-label="Lúc"></div>', ".at-datetimepicker__input", ".at-datetimepicker__popover"],
    ["monthpicker", '<div class="at-monthpicker" data-at-monthpicker><input class="at-input at-monthpicker__input" id="d3" type="month" value="2026-12" aria-label="Tháng"></div>', ".at-monthpicker__input", ".at-monthpicker__popover"],
  ] as const;
  for (const [name, html, inputSel, popSel] of cases) {
    it(`${name}: click opens the popover and keeps focus in the field; ArrowDown moves into it`, () => {
      const root = mount(html);
      const input = root.querySelector<HTMLInputElement>(inputSel)!;
      const pop = root.querySelector<HTMLElement>(popSel)!;
      input.focus();
      input.click();
      expect(pop.hidden).toBe(false);
      expect(document.activeElement).toBe(input);
      key(input, "ArrowDown");
      expect(pop.contains(document.activeElement)).toBe(true);
    });
  }
  it("date-range: clicking either field opens the popover", () => {
    const root = mount('<fieldset class="at-daterange" data-at-daterange><legend class="at-daterange__legend">K</legend><label class="at-daterange__label" for="r-f">Từ</label><input class="at-input at-daterange__from" id="r-f" type="date" value="2026-12-01"><label class="at-daterange__label" for="r-t">Đến</label><input class="at-input at-daterange__to" id="r-t" type="date" value="2026-12-31"></fieldset>');
    root.querySelector<HTMLInputElement>(".at-daterange__to")!.click();
    expect(root.querySelector<HTMLElement>(".at-daterange__popover")!.hidden).toBe(false);
  });
});

it("date-range marks itself ready (one-field look) and clears it on destroy", () => {
  const root = mount('<fieldset class="at-daterange" data-at-daterange><legend class="at-daterange__legend">K</legend><label class="at-daterange__label" for="q-f">Từ</label><input class="at-input at-daterange__from" id="q-f" type="date"><label class="at-daterange__label" for="q-t">Đến</label><input class="at-input at-daterange__to" id="q-t" type="date"></fieldset>');
  expect(root.getAttribute("data-state")).toBe("ready");
  destroy(document);
  expect(root.hasAttribute("data-state")).toBe(false);
});

describe("calendar outside days", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 2));
  });
  afterEach(() => vi.useRealTimers());
  const dp = (v: string) => mount(`<div class="at-datepicker" data-at-datepicker><input class="at-input at-datepicker__input" id="d9" type="date" value="${v}" aria-label="Ngày"></div>`);
  const dr = (f: string, t: string) => mount(`<fieldset class="at-daterange" data-at-daterange><legend class="at-daterange__legend">K</legend><label class="at-daterange__label" for="x-f">Từ</label><input class="at-input at-daterange__from" id="x-f" type="date" value="${f}"><label class="at-daterange__label" for="x-t">Đến</label><input class="at-input at-daterange__to" id="x-t" type="date" value="${t}"></fieldset>`);
  const openDr = (root: HTMLElement) => {
    root.querySelector<HTMLInputElement>(".at-daterange__to")!.click();
    return root.querySelector<HTMLElement>(".at-daterange__popover")!;
  };

  it("datepicker: outside days carry no today/selected state", () => {
    const root = dp("2026-11-30");
    root.querySelector<HTMLInputElement>(".at-datepicker__input")!.click();
    const pop = root.querySelector<HTMLElement>(".at-datepicker__popover")!;
    const dec2 = pop.querySelector<HTMLElement>('[data-date="2026-12-02"]')!;
    expect(dec2.hasAttribute("data-outside")).toBe(true);
    expect(dec2.hasAttribute("data-today")).toBe(false);
    pop.querySelector<HTMLElement>('[data-nav="1"]')!.click();
    const nov30 = pop.querySelector<HTMLElement>('[data-date="2026-11-30"]')!;
    expect(nov30.hasAttribute("data-outside")).toBe(true);
    expect(nov30.hasAttribute("data-selected")).toBe(false);
    expect(nov30.closest("td")!.getAttribute("aria-selected")).toBe("false");
    expect(pop.querySelectorAll("[data-today]")).toHaveLength(1);
  });

  it("datepicker: clicking an outside day still picks it", () => {
    const root = dp("2026-11-30");
    const input = root.querySelector<HTMLInputElement>(".at-datepicker__input")!;
    input.click();
    root.querySelector<HTMLElement>('.at-datepicker__popover [data-date="2026-12-01"]')!.click();
    expect(input.value).toMatch(/2026-12-01|01\/12\/2026/);
  });

  it("date-range: 24/11–30/11 shows exactly 2 selected and 1 today", () => {
    const pop = openDr(dr("2026-11-24", "2026-11-30"));
    expect(pop.querySelectorAll("[data-selected]")).toHaveLength(2);
    expect(pop.querySelectorAll("[data-today]")).toHaveLength(1);
    expect(pop.querySelectorAll("[data-outside]")).toHaveLength(0);
    expect(pop.querySelectorAll('[data-date="2026-11-30"]')).toHaveLength(1);
  });

  it("date-range: each calendar keeps a 6x7 grid", () => {
    const pop = openDr(dr("2026-11-24", "2026-11-30"));
    for (const g of pop.querySelectorAll(".at-calendar__grid tbody")) expect(g.querySelectorAll("td")).toHaveLength(42);
  });

  it("date-range: range across months marks 9 middle days", () => {
    const pop = openDr(dr("2026-11-25", "2026-12-05"));
    expect(pop.querySelectorAll('[data-range="middle"]')).toHaveLength(9);
  });

  it("date-range: ArrowRight from the last day of a month lands on a real day", () => {
    const pop = openDr(dr("2026-11-30", "2026-12-05"));
    const nov30 = pop.querySelector<HTMLElement>('[data-date="2026-11-30"]')!;
    nov30.focus();
    key(nov30, "ArrowRight");
    expect((document.activeElement as HTMLElement).dataset.date).toBe("2026-12-01");
  });
});

describe("copy from input", () => {
  const clip = () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    return writeText;
  };
  const tick = () => new Promise((r) => setTimeout(r, 0));

  it("copies the real value of a masked input", async () => {
    const writeText = clip();
    mount('<div><input class="at-input" id="k" type="password" value="sk_live_123" readonly aria-label="k"><button type="button" data-at-copy="k" aria-label="Chép">c</button></div>');
    document.querySelector<HTMLButtonElement>("[data-at-copy]")!.click();
    await tick();
    expect(writeText).toHaveBeenCalledWith("sk_live_123");
  });

  it("copies a textarea value", async () => {
    const writeText = clip();
    mount('<div><textarea id="t" aria-label="t">abc</textarea><button type="button" data-at-copy="t" aria-label="Chép">c</button></div>');
    document.querySelector<HTMLTextAreaElement>("#t")!.value = "abc def";
    document.querySelector<HTMLButtonElement>("[data-at-copy]")!.click();
    await tick();
    expect(writeText).toHaveBeenCalledWith("abc def");
  });

  it("missing source does nothing", async () => {
    const writeText = clip();
    mount('<div><button type="button" data-at-copy="nope" aria-label="Chép">c</button></div>');
    expect(() => document.querySelector<HTMLButtonElement>("[data-at-copy]")!.click()).not.toThrow();
    await tick();
    expect(writeText).not.toHaveBeenCalled();
  });
});

describe("reveal", () => {
  const html = (attrs = "") =>
    `<div class="at-input__wrap"><input class="at-input" id="sk" type="password" value="abc" readonly aria-label="Stream key"${attrs}><div class="at-input__actions"><button class="at-input__action" type="button" data-at-reveal="sk" aria-label="Hiện stream key"></button></div></div>`;
  const use = (b: Element) => b.querySelector("use")?.getAttribute("href") ?? "";

  it("toggles type, aria-pressed and icon; label stays", () => {
    mount(html());
    const input = document.querySelector<HTMLInputElement>("#sk")!;
    const btn = document.querySelector<HTMLButtonElement>("[data-at-reveal]")!;
    expect(btn.getAttribute("aria-pressed")).toBe("false");
    expect(use(btn)).toContain("#at-icon-eye");
    btn.click();
    expect(input.type).toBe("text");
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    expect(use(btn)).toContain("#at-icon-eye-off");
    expect(btn.getAttribute("aria-label")).toBe("Hiện stream key");
  });

  it("destroy masks the value again", () => {
    mount(html());
    document.querySelector<HTMLButtonElement>("[data-at-reveal]")!.click();
    destroy(document);
    expect(document.querySelector<HTMLInputElement>("#sk")!.type).toBe("password");
  });

  it("disabled input disables the button", () => {
    mount(html(" disabled"));
    expect(document.querySelector<HTMLButtonElement>("[data-at-reveal]")!.disabled).toBe(true);
  });

  it("unhides a js-only button and hides it again on destroy", () => {
    mount(html().replace('data-at-reveal="sk"', 'data-at-reveal="sk" data-at-js-only hidden'));
    const btn = document.querySelector<HTMLButtonElement>("[data-at-reveal]")!;
    expect(btn.hidden).toBe(false);
    destroy(document);
    expect(btn.hidden).toBe(true);
  });

  it("destroy restores the original type and the button's own disabled state", () => {
    mount(html().replace('type="password"', 'type="text"').replace('aria-label="Hiện stream key"', 'aria-label="Hiện stream key" disabled'));
    const input = document.querySelector<HTMLInputElement>("#sk")!;
    const btn = document.querySelector<HTMLButtonElement>("[data-at-reveal]")!;
    expect(btn.disabled).toBe(false); // follows the (enabled) input while attached
    destroy(document);
    expect(input.type).toBe("text");
    expect(btn.disabled).toBe(true);
  });

  it("missing target is ignored", () => {
    expect(() => mount('<div><button class="at-input__action" type="button" data-at-reveal="nope" aria-label="x"></button></div>')).not.toThrow();
  });
});
