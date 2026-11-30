// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";

describe("two copies of @adtrue/js on one page", () => {
  it("share the attached registry, so an element is attached once", async () => {
    let attaches = 0;
    const b = { name: "probe", selector: "[data-probe]", attach: () => void attaches++ };
    const el = document.createElement("div");
    el.setAttribute("data-probe", "");
    document.body.append(el);
    const a = await import("../src/core");
    a.define(b);
    a.init(document);
    vi.resetModules();
    const second = await import("../src/core");
    expect(second).not.toBe(a);
    second.define(b);
    second.init(document);
    expect(attaches).toBe(1);
  });
});
