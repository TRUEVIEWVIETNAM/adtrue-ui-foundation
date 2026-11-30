// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import { onOutside } from "../src/overlay";

describe("onOutside", () => {
  it("uses one document listener for many registrations and prunes disconnected ones", () => {
    const spy = vi.spyOn(document, "addEventListener");
    const els = Array.from({ length: 50 }, () => document.body.appendChild(document.createElement("div")));
    const cbs = els.map(() => vi.fn());
    els.forEach((el, i) => onOutside([el], cbs[i]));
    expect(spy.mock.calls.filter(([t]) => t === "pointerdown").length).toBeLessThanOrEqual(1);
    els[0].remove();
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    expect(cbs[0]).not.toHaveBeenCalled();
    expect(cbs[1]).toHaveBeenCalledTimes(1);
  });
});
