import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";

// Spec 2026-12-18-components-3e-design.md: lint for the batch 3e markup.
const find = (src: string, id = "AT-ARIA-01") => scanFile("a.html", src).filter((f) => f.ruleId === id && /color-picker|mentions/.test(f.message));

describe("color picker (§1)", () => {
  const cp = (native: string, rest = "", attrs = "") =>
    `<div class="at-field"><label class="at-field__label" for="cp">Màu</label><div class="at-color-picker" data-at-color-picker${attrs}>${native}${rest}</div></div>`;
  it("the native colour input needs a label[for] or aria-label", () => {
    expect(find(cp('<input class="at-color-picker__native" type="color" id="other" value="#5b3cc4">')).length).toBeGreaterThan(0);
    expect(find(cp('<input class="at-color-picker__native" type="color" id="cp" value="#5b3cc4">'))).toEqual([]);
    expect(find(cp('<input class="at-color-picker__native" type="color" aria-label="Màu" value="#5b3cc4">'))).toEqual([]);
  });
  it("a preset needs aria-label", () => {
    const n = '<input class="at-color-picker__native" type="color" id="cp" value="#5b3cc4">';
    expect(find(cp(n, '<div class="at-color-picker__presets"><button type="button" class="at-color-picker__preset" style="--at-swatch: #5b3cc4"></button></div>')).length).toBeGreaterThan(0);
    expect(find(cp(n, '<div class="at-color-picker__presets"><button type="button" class="at-color-picker__preset" style="--at-swatch: #5b3cc4" aria-label="#5B3CC4 · Tím AdTRUE"></button></div>'))).toEqual([]);
  });
  it("data-at-contrast-with needs an at-color-picker__contrast line", () => {
    const n = '<input class="at-color-picker__native" type="color" id="cp" value="#5b3cc4">';
    expect(find(cp(n, "", ' data-at-contrast-with="#ffffff"')).length).toBeGreaterThan(0);
    expect(find(cp(n, '<p class="at-color-picker__contrast" aria-live="polite"></p>', ' data-at-contrast-with="#ffffff"'))).toEqual([]);
  });
});

describe("mentions (§2)", () => {
  const mn = (inner: string) => `<div class="at-field"><label class="at-field__label" for="mn">Bình luận</label><div class="at-mentions" data-at-mentions>${inner}</div></div>`;
  const ta = '<textarea class="at-textarea at-mentions__input" id="mn" name="comment"></textarea>';
  const people = (opt: string) => `<datalist class="at-mentions__people">${opt}</datalist>`;
  it("needs a datalist.at-mentions__people", () => {
    expect(find(mn(ta)).length).toBeGreaterThan(0);
    expect(find(mn(ta + people('<option value="Nguyễn Minh An" data-id="u-12"></option>')))).toEqual([]);
  });
  it("each person needs data-id", () => {
    expect(find(mn(ta + people('<option value="Nguyễn Minh An"></option>'))).length).toBeGreaterThan(0);
  });
  it("the input is a textarea", () => {
    expect(find(mn('<input class="at-input at-mentions__input" id="mn">' + people('<option value="Nguyễn Minh An" data-id="u-12"></option>'))).length).toBeGreaterThan(0);
  });
});
