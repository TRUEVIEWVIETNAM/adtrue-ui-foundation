// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { destroy, init, setValue } from "../src/lib";

function renderShell(attrs = "", withToggle = true) {
  document.body.innerHTML = `
    <div class="at-shell" data-at-shell ${attrs}>
      <div class="at-shell__sidebar">
        <aside class="at-sidebar" id="at-nav" aria-label="Điều hướng chính">
          <nav class="at-sidebar__nav" aria-label="Menu">
            <a class="at-sidebar__item" href="#"><span class="at-sidebar__label">Tổng quan</span></a>
            <a class="at-sidebar__item" href="#"><span class="at-sidebar__label">Màn hình</span></a>
          </nav>
          <div class="at-sidebar__footer">
            <a class="at-sidebar__item" href="#"><span class="at-sidebar__label">Cài đặt</span></a>
            ${withToggle ? `<button class="at-sidebar__toggle" type="button" aria-controls="at-nav" aria-expanded="true" aria-label="Thu gọn menu" data-at-label-collapse="Thu gọn menu" data-at-label-expand="Mở rộng menu" data-at-js-only hidden><span class="at-sidebar__label">Thu gọn</span></button>` : ""}
          </div>
          <a class="at-sidebar__close" href="#">Đóng menu</a>
        </aside>
      </div>
      <div class="at-shell__topbar">
        <header class="at-topbar">
          <a class="at-topbar__menu" href="#at-nav" aria-label="Mở menu">M</a>
          <span class="at-topbar__title">ATT</span>
        </header>
      </div>
      <main class="at-shell__main" id="content"></main>
    </div>`;
  return document.querySelector<HTMLElement>("[data-at-shell]")!;
}

beforeEach(() => {
  destroy(document);
  document.body.innerHTML = "";
  localStorage.clear();
  vi.useRealTimers();
});

describe("shell collapse, persistence & rail tooltip", () => {
  it("reveals js-only toggle button and toggles data-collapsed, ARIA, localStorage and at:change", () => {
    const shell = renderShell();
    const toggle = shell.querySelector<HTMLButtonElement>(".at-sidebar__toggle")!;
    expect(toggle.hidden).toBe(true);

    const events: boolean[] = [];
    shell.addEventListener("at:change", (e) => events.push((e as CustomEvent<{ value: boolean }>).detail.value));

    init(document);
    expect(toggle.hidden).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-label")).toBe("Thu gọn menu");

    toggle.click();
    expect(shell.getAttribute("data-collapsed")).toBe("true");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-label")).toBe("Mở rộng menu");
    expect(localStorage.getItem("at-sidebar-collapsed")).toBe("1");
    expect(events).toEqual([true]);

    toggle.click();
    expect(shell.getAttribute("data-collapsed")).toBe("false");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-label")).toBe("Thu gọn menu");
    expect(localStorage.getItem("at-sidebar-collapsed")).toBe("0");
    expect(events).toEqual([true, false]);
  });

  it("restores collapsed state from localStorage when data-collapsed is omitted", () => {
    localStorage.setItem("at-sidebar-collapsed", "1");
    const shell = renderShell();
    const toggle = shell.querySelector<HTMLButtonElement>(".at-sidebar__toggle")!;
    init(document);
    expect(shell.getAttribute("data-collapsed")).toBe("true");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-label")).toBe("Mở rộng menu");
  });

  it("SSR data-collapsed=\"false\" wins over localStorage=\"1\"", () => {
    localStorage.setItem("at-sidebar-collapsed", "1");
    const shell = renderShell('data-collapsed="false"');
    const toggle = shell.querySelector<HTMLButtonElement>(".at-sidebar__toggle")!;
    init(document);
    expect(shell.getAttribute("data-collapsed")).toBe("false");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("supports data-at-persist=\"false\" and custom persistence keys", () => {
    localStorage.setItem("at-sidebar-collapsed", "1");
    const s1 = renderShell('data-at-persist="false"');
    init(document);
    expect(s1.getAttribute("data-collapsed")).toBeNull();
    s1.querySelector<HTMLButtonElement>(".at-sidebar__toggle")!.click();
    expect(s1.getAttribute("data-collapsed")).toBe("true");
    expect(localStorage.getItem("at-sidebar-collapsed")).toBe("1");

    destroy(document);
    localStorage.clear();
    localStorage.setItem("custom-nav", "1");
    const s2 = renderShell('data-at-persist="custom-nav"');
    init(document);
    expect(s2.getAttribute("data-collapsed")).toBe("true");
    s2.querySelector<HTMLButtonElement>(".at-sidebar__toggle")!.click();
    expect(localStorage.getItem("custom-nav")).toBe("0");
  });

  it("setValue updates collapsed state quietly without emitting at:change", () => {
    const shell = renderShell();
    const toggle = shell.querySelector<HTMLButtonElement>(".at-sidebar__toggle")!;
    const events: boolean[] = [];
    shell.addEventListener("at:change", (e) => events.push((e as CustomEvent<{ value: boolean }>).detail.value));
    init(document);

    setValue(shell, true);
    expect(shell.getAttribute("data-collapsed")).toBe("true");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(events).toEqual([]);
  });

  it("uses custom collapse/expand labels from data attributes", () => {
    const shell = renderShell();
    const toggle = shell.querySelector<HTMLButtonElement>(".at-sidebar__toggle")!;
    toggle.setAttribute("data-at-label-collapse", "Collapse");
    toggle.setAttribute("data-at-label-expand", "Expand");
    init(document);
    expect(toggle.getAttribute("aria-label")).toBe("Collapse");
    toggle.click();
    expect(toggle.getAttribute("aria-label")).toBe("Expand");
  });

  it("cleans up generated tooltip and listeners on destroy", () => {
    const shell = renderShell();
    init(document);
    expect(shell.querySelector(".at-sidebar__tooltip")).not.toBeNull();
    destroy(shell);
    expect(shell.querySelector(".at-sidebar__tooltip")).toBeNull();
  });

  it("shows floating rail tooltip on focus when sidebar width <= 80, hides on Escape/focusout, and ignores wide sidebar", () => {
    const shell = renderShell();
    const sidebar = shell.querySelector<HTMLElement>(".at-sidebar")!;
    let width = 64;
    vi.spyOn(sidebar, "getBoundingClientRect").mockImplementation(() => ({
      width, height: 800, top: 0, left: 0, bottom: 800, right: width, x: 0, y: 0, toJSON: () => ({}),
    }));

    init(document);
    const tip = shell.querySelector<HTMLElement>(".at-sidebar__tooltip")!;
    const item = shell.querySelector<HTMLElement>(".at-sidebar__item")!;
    const toggle = shell.querySelector<HTMLButtonElement>(".at-sidebar__toggle")!;

    item.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(tip.hidden).toBe(false);
    expect(tip.textContent).toBe("Tổng quan");

    // Mouseout from another sidebar button (e.g. after scroll on focus) must not close active item tooltip.
    toggle.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, relatedTarget: document.body }));
    expect(tip.hidden).toBe(false);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(tip.hidden).toBe(true);

    toggle.click(); // collapsed -> aria-label = "Mở rộng menu"
    toggle.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(tip.hidden).toBe(false);
    expect(tip.textContent).toBe("Mở rộng menu");

    toggle.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    expect(tip.hidden).toBe(true);

    width = 240;
    item.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(tip.hidden).toBe(true);
  });
});
