// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { colorSchemeScript, destroy, getColorScheme, init, setColorScheme } from "../src/lib";

const html = document.documentElement;

function renderToggle(id = "s1") {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <details class="at-menu at-menu--end at-scheme" id="${id}" data-at-menu data-at-scheme data-at-js-only hidden>
      <summary class="at-menu__trigger at-topbar__action" aria-haspopup="menu" aria-label="Giao diện">i</summary>
      <div class="at-menu__content" role="menu" aria-label="Giao diện">
        <button class="at-menu__item" type="button" role="menuitemradio" aria-checked="false" data-at-scheme-value="light">Sáng</button>
        <button class="at-menu__item" type="button" role="menuitemradio" aria-checked="false" data-at-scheme-value="dark">Tối</button>
        <button class="at-menu__item" type="button" role="menuitemradio" aria-checked="false" data-at-scheme-value="system">Theo hệ thống</button>
      </div>
    </details>`;
  document.body.append(wrap);
  return document.getElementById(id) as HTMLDetailsElement;
}
const item = (root: Element, v: string) => root.querySelector<HTMLButtonElement>(`[data-at-scheme-value="${v}"]`)!;
const checked = (root: Element) => [...root.querySelectorAll('[aria-checked="true"]')].map((b) => b.getAttribute("data-at-scheme-value"));

beforeEach(() => {
  vi.restoreAllMocks();
  destroy(document);
  document.body.innerHTML = "";
  localStorage.clear();
  document.cookie = "at-color-scheme=; Path=/; Max-Age=0";
  html.removeAttribute("data-theme");
  html.removeAttribute("data-at-scheme-manual");
});

describe("color scheme API", () => {
  it("defaults to system and leaves data-theme alone", () => {
    expect(getColorScheme()).toBe("system");
    expect(html.hasAttribute("data-theme")).toBe(false);
  });

  it("setColorScheme applies data-theme, stores it in localStorage and a cookie", () => {
    setColorScheme("dark");
    expect(html.getAttribute("data-theme")).toBe("dark");
    expect(localStorage.getItem("at-color-scheme")).toBe("dark");
    expect(document.cookie).toContain("at-color-scheme=dark");
    expect(getColorScheme()).toBe("dark");

    setColorScheme("system");
    expect(html.hasAttribute("data-theme")).toBe(false);
    expect(localStorage.getItem("at-color-scheme")).toBe("system");
    expect(getColorScheme()).toBe("system");
  });

  it("reads the cookie when localStorage is empty (server-chosen scheme)", () => {
    document.cookie = "at-color-scheme=light; Path=/";
    expect(getColorScheme()).toBe("light");
  });

  it("ignores unknown stored values", () => {
    localStorage.setItem("at-color-scheme", "sepia");
    expect(getColorScheme()).toBe("system");
    // @ts-expect-error runtime guard
    setColorScheme("sepia");
    expect(html.hasAttribute("data-theme")).toBe(false);
  });

  it("emits at:schemechange on document", () => {
    const seen: string[] = [];
    const on = (e: Event) => seen.push((e as CustomEvent<{ value: string }>).detail.value);
    document.addEventListener("at:schemechange", on);
    setColorScheme("light");
    setColorScheme("light");
    document.removeEventListener("at:schemechange", on);
    expect(seen).toEqual(["light"]);
  });

  it("colorSchemeScript applies the stored scheme before paint", () => {
    localStorage.setItem("at-color-scheme", "dark");
    new Function(colorSchemeScript)();
    expect(html.getAttribute("data-theme")).toBe("dark");

    html.removeAttribute("data-theme");
    localStorage.clear();
    document.cookie = "at-color-scheme=light; Path=/";
    new Function(colorSchemeScript)();
    expect(html.getAttribute("data-theme")).toBe("light");

    html.setAttribute("data-theme", "dark");
    document.cookie = "at-color-scheme=; Path=/; Max-Age=0";
    new Function(colorSchemeScript)();
    expect(html.getAttribute("data-theme"), "system keeps what the server rendered").toBe("dark");

    localStorage.setItem("at-color-scheme", "system");
    new Function(colorSchemeScript)();
    expect(html.getAttribute("data-theme"), "stored system keeps what the server rendered").toBe("dark");
  });

  it("still sets the cookie when localStorage throws", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    setColorScheme("dark");
    expect(html.getAttribute("data-theme")).toBe("dark");
    expect(document.cookie).toContain("at-color-scheme=dark");
  });

  it("follows another tab on a page without a toggle and fires at:schemechange once", () => {
    renderToggle("a");
    renderToggle("b");
    init(document);
    const seen: string[] = [];
    const on = (e: Event) => seen.push((e as CustomEvent<{ value: string }>).detail.value);
    document.addEventListener("at:schemechange", on);
    localStorage.setItem("at-color-scheme", "dark");
    window.dispatchEvent(new StorageEvent("storage", { key: "at-color-scheme", newValue: "dark" }));
    expect(html.getAttribute("data-theme")).toBe("dark");
    expect(seen).toEqual(["dark"]);

    destroy(document);
    document.body.innerHTML = "";
    localStorage.clear();
    window.dispatchEvent(new StorageEvent("storage", { key: null }));
    document.removeEventListener("at:schemechange", on);
    expect(html.hasAttribute("data-theme"), "storage cleared: back to system").toBe(false);
    expect(seen).toEqual(["dark", "system"]);
  });
});

describe("scheme behavior", () => {
  it("reveals the toggle and marks the current scheme", () => {
    localStorage.setItem("at-color-scheme", "dark");
    const root = renderToggle();
    init(document);
    expect(root.hidden).toBe(false);
    expect(root.getAttribute("data-scheme")).toBe("dark");
    expect(checked(root)).toEqual(["dark"]);
  });

  it("picking an item applies the scheme, emits at:change and syncs other toggles", () => {
    const a = renderToggle("a");
    const b = renderToggle("b");
    init(document);
    expect(checked(a)).toEqual(["system"]);

    const events: string[] = [];
    a.addEventListener("at:change", (e) => events.push((e as CustomEvent<{ value: string }>).detail.value));
    a.open = true;
    item(a, "light").click();

    expect(html.getAttribute("data-theme")).toBe("light");
    expect(a.getAttribute("data-scheme")).toBe("light");
    expect(checked(a)).toEqual(["light"]);
    expect(checked(b)).toEqual(["light"]);
    expect(events).toEqual(["light"]);
    expect(a.open).toBe(false);
  });

  it("follows changes made in another tab", () => {
    const root = renderToggle();
    init(document);
    localStorage.setItem("at-color-scheme", "dark");
    window.dispatchEvent(new StorageEvent("storage", { key: "at-color-scheme", newValue: "dark" }));
    expect(html.getAttribute("data-theme")).toBe("dark");
    expect(checked(root)).toEqual(["dark"]);
  });

  it("applies the stored choice when the head script was left out", () => {
    localStorage.setItem("at-color-scheme", "dark");
    const root = renderToggle();
    init(document);
    expect(html.getAttribute("data-theme")).toBe("dark");
    expect(root.getAttribute("data-scheme")).toBe("dark");
  });

  it("keeps a server-rendered data-theme when the choice is system", () => {
    html.setAttribute("data-theme", "dark");
    renderToggle();
    init(document);
    expect(html.getAttribute("data-theme")).toBe("dark");
  });

  it("renews the cookie from localStorage so the server keeps rendering the choice", () => {
    localStorage.setItem("at-color-scheme", "light");
    renderToggle();
    init(document);
    expect(document.cookie).toContain("at-color-scheme=light");
  });

  it("destroy then init again does not double the listeners", () => {
    const root = renderToggle();
    init(document);
    destroy(document);
    init(document);
    const events: string[] = [];
    root.addEventListener("at:change", (e) => events.push((e as CustomEvent<{ value: string }>).detail.value));
    item(root, "dark").click();
    expect(events).toEqual(["dark"]);
    expect(checked(root)).toEqual(["dark"]);
  });

  it("data-at-scheme-manual on <html>: the page keeps its own data-theme (docs sites)", () => {
    html.setAttribute("data-at-scheme-manual", "");
    html.setAttribute("data-theme", "light");
    localStorage.setItem("at-color-scheme", "dark");
    const root = renderToggle();
    init(document);
    expect(html.getAttribute("data-theme"), "attach").toBe("light");
    expect(root.getAttribute("data-scheme")).toBe("dark");
    window.dispatchEvent(new StorageEvent("storage", { key: "at-color-scheme", newValue: "dark" }));
    expect(html.getAttribute("data-theme"), "other tab").toBe("light");
  });

  it("names the trigger with the current choice for screen readers, and restores it on destroy", () => {
    const root = renderToggle();
    const summary = root.querySelector("summary")!;
    init(document);
    expect(summary.getAttribute("aria-label")).toBe("Giao diện: Theo hệ thống");
    item(root, "dark").click();
    expect(summary.getAttribute("aria-label")).toBe("Giao diện: Tối");
    destroy(document);
    expect(summary.getAttribute("aria-label")).toBe("Giao diện");
  });

  it("hides the toggle again on destroy", () => {
    const root = renderToggle();
    init(document);
    destroy(document);
    expect(root.hidden).toBe(true);
    expect(root.hasAttribute("data-scheme")).toBe(false);
  });
});
