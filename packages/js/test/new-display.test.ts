// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { init } from "../src/lib";
import { ringPath } from "../src/ring";

beforeEach(() => {
  document.body.innerHTML = "";
});
const mount = (html: string) => {
  document.body.innerHTML = html;
  init(document);
  return document.body.firstElementChild as HTMLElement;
};

describe("accordion", () => {
  it("accordion single closes the others", () => {
    const item = (t: string, open = false) => `<details class="at-accordion__item"${open ? " open" : ""}><summary class="at-accordion__control">${t}</summary><div class="at-accordion__panel">${t} nội dung</div></details>`;
    const root = mount(`<div class="at-accordion" data-at-accordion="single">${item("A", true)}${item("B")}${item("C")}</div>`);
    const [a, b, c] = root.querySelectorAll("details");
    b.open = true;
    b.dispatchEvent(new Event("toggle"));
    expect([a.open, b.open, c.open]).toEqual([false, true, false]);
  });
});

describe("spoiler", () => {
  it("spoiler toggles and keeps aria-expanded in sync", () => {
    const root = mount('<details class="at-spoiler" data-at-spoiler data-max-height="120"><summary class="at-spoiler__control">Xem thêm</summary><div class="at-spoiler__content">Nội dung dài</div></details>');
    const button = root.querySelector<HTMLButtonElement>(".at-spoiler__toggle")!;
    expect(root.getAttribute("data-state")).toBe("ready");
    expect(root.style.getPropertyValue("--at-spoiler-max")).toBe("120px");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    button.click();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(root.hasAttribute("data-expanded")).toBe(true);
    expect(button.textContent).toBe("Thu gọn");
    button.click();
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.textContent).toBe("Xem thêm");
  });
});

describe("ring", () => {
  it("ringPath(72, 120, 12) gives dashoffset for 72%", () => {
    expect(ringPath(72, 120, 12)).toEqual({ r: 54, dasharray: "339.29", dashoffset: "95.00" });
    expect(ringPath(150, 120, 12).dashoffset).toBe("0.00");
    expect(ringPath(-5, 120, 12).dashoffset).toBe("339.29");
  });
});

describe("notification", () => {
  it("notification close button shows with JS and hides the block", () => {
    const root = mount('<div class="at-notification" role="status" data-at-notification><div class="at-notification__body"><p class="at-notification__title">T</p></div><button class="at-notification__close" type="button" aria-label="Đóng" data-at-js-only hidden></button></div>');
    const close = root.querySelector<HTMLButtonElement>(".at-notification__close")!;
    expect(close.hidden).toBe(false);
    close.click();
    expect(root.hidden).toBe(true);
  });
});

describe("final review: hover card", () => {
  it("hover card opened by the mouse closes on Escape anywhere", async () => {
    const root = mount('<span class="at-hover-card" data-at-hover-card data-open-delay="0"><a class="at-hover-card__target" href="#x">X</a><div class="at-hover-card__dropdown" role="dialog" aria-label="X" hidden>d</div></span>');
    const dropdown = root.querySelector<HTMLElement>(".at-hover-card__dropdown")!;
    root.dispatchEvent(new MouseEvent("mouseenter"));
    await new Promise((r) => setTimeout(r, 5));
    expect(dropdown.hidden).toBe(false);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(dropdown.hidden).toBe(true);
  });
});

describe("text (spec 2026-12-17-missing-components §4.2)", () => {
  it("attaches without ResizeObserver and keeps an author title", () => {
    const RO = globalThis.ResizeObserver;
    // @ts-expect-error: simulate an environment without ResizeObserver
    delete globalThis.ResizeObserver;
    try {
      const el = mount('<span class="at-text at-text--truncate" data-at-text title="Tên đầy đủ">Vincom</span>');
      expect(el.getAttribute("title")).toBe("Tên đầy đủ");
    } finally {
      globalThis.ResizeObserver = RO;
    }
  });
});
