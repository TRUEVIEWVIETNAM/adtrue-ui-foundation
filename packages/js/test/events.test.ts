// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import { init, setOpen, setValue } from "../src/lib";

describe("events and imperative API", () => {
  it("setValue does not emit at:change (tabs)", () => {
    document.body.innerHTML = `<div class="at-tabs" data-at-tabs><nav class="at-tabs__list" aria-label="x"><a class="at-tabs__tab" href="?tab=0" data-at-tab="p0" aria-current="page">A</a><a class="at-tabs__tab" href="?tab=1" data-at-tab="p1">B</a></nav><section class="at-tabs__panel" id="p0" aria-label="A"></section><section class="at-tabs__panel" id="p1" aria-label="B" hidden></section></div>`;
    const root = document.querySelector<HTMLElement>("[data-at-tabs]")!;
    init(document);
    const spy = vi.fn();
    root.addEventListener("at:change", spy);
    setValue(root, "p1");
    expect(document.getElementById("p1")!.hidden).toBe(false);
    expect(spy).not.toHaveBeenCalled();
    (root.querySelectorAll(".at-tabs__tab")[0] as HTMLElement).click();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].detail).toEqual({ value: "p0" });
  });

  it("setOpen on details toggles open without at:openchange", async () => {
    document.body.innerHTML = `<details class="at-menu" data-at-menu><summary class="at-menu__trigger" aria-haspopup="menu">M</summary><div class="at-menu__content" role="menu" aria-label="M"><a class="at-menu__item" role="menuitem" href="#">A</a></div></details>`;
    const root = document.querySelector<HTMLDetailsElement>("details")!;
    init(document);
    const spy = vi.fn();
    root.addEventListener("at:openchange", spy);
    setOpen(root, true);
    await new Promise((r) => setTimeout(r, 0));
    expect(root.open).toBe(true);
    expect(spy).not.toHaveBeenCalled();
  });

  it("unknown elements are a no-op", () => {
    const div = document.createElement("div");
    expect(() => setValue(div, 1)).not.toThrow();
    expect(() => setOpen(div, true)).not.toThrow();
  });
});
