// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { isVi, langOf } from "../src/lang";

describe("page language", () => {
  it("vi in any case, with or without a region; no other code that starts with vi", () => {
    for (const l of ["vi", "VI", "vi-VN", "VI-VN", "vi_VN"]) expect(isVi(l), l).toBe(true);
    for (const l of ["en", "vic", ""]) expect(isVi(l), l).toBe(false);
  });
  it("the nearest lang wins; none or an empty one reads as Vietnamese", () => {
    document.body.innerHTML = '<div lang="en"><p id="a"></p><div lang=""><p id="b"></p></div></div><p id="c"></p>';
    const of = (id: string) => langOf(document.getElementById(id)!);
    expect([of("a"), of("b"), of("c")]).toEqual(["en", "vi", "vi"]);
  });
});
