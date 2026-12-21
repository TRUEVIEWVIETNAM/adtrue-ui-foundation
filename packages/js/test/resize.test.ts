// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { stepKeys } from "../src/resize";

// Spec 2026-12-17-components-3c-design.md §1, §3.3: shared keys of the splitter handle and the column resize handle.
const key = (k: string) => new KeyboardEvent("keydown", { key: k });

describe("stepKeys", () => {
  it("arrows along the axis step by one", () => {
    expect(stepKeys(key("ArrowRight"), "x")).toBe(1);
    expect(stepKeys(key("ArrowLeft"), "x")).toBe(-1);
    expect(stepKeys(key("ArrowDown"), "y")).toBe(1);
    expect(stepKeys(key("ArrowUp"), "y")).toBe(-1);
  });
  it("arrows across the axis do nothing", () => {
    expect(stepKeys(key("ArrowDown"), "x")).toBeNull();
    expect(stepKeys(key("ArrowLeft"), "y")).toBeNull();
  });
  it("Home and End go to the ends", () => {
    expect(stepKeys(key("Home"), "x")).toBe("min");
    expect(stepKeys(key("End"), "y")).toBe("max");
  });
});
