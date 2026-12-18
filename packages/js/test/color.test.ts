import { describe, expect, it } from "vitest";
import { contrastRatio as reference } from "../../tokens/src/contrast";
import { contrastRatio, formatRatio, normalizeHex } from "../src/color";

describe("color helpers (spec 2026-12-18-components-3e §1)", () => {
  it("normalizeHex accepts spaces, no #, upper case and 3 digits (review focus 1)", () => {
    for (const s of ["  #5b3cc4 ", "5B3CC4", "#5B3CC4"]) expect(normalizeHex(s), s).toBe("#5b3cc4");
    for (const s of ["#abc", "abc"]) expect(normalizeHex(s), s).toBe("#aabbcc");
  });
  it("normalizeHex rejects anything else (review focus 1)", () => {
    for (const s of ["#5b3cc", "#ggg", "rgb(0,0,0)", "", "#5b3cc4ff"]) expect(normalizeHex(s), s).toBeNull();
  });
  it("contrastRatio: black and white are 21:1 in either order", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 5);
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });
  it("contrastRatio matches the token package for real colours", () => {
    for (const [a, b] of [["#5b3cc4", "#ffffff"], ["#ffd43b", "#ffffff"], ["#1b1440", "#f3f5f9"], ["#0e7490", "#000000"]])
      expect(Math.abs(contrastRatio(a, b) - reference(a, b)), `${a} on ${b}`).toBeLessThanOrEqual(0.01);
  });
  it("formatRatio: one decimal, comma in Vietnamese, dot in English", () => {
    expect(formatRatio(7.06)).toBe("7,1:1");
    expect(formatRatio(3.2, "en")).toBe("3.2:1");
  });
});
