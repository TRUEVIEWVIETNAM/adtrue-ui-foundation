import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";

// AdTRUE Cloud feedback batch 4 (spec 2026-12-21-cloud-feedback-batch4-design.md, items 94 and 95).
const aria = (html: string) => scanFile("a.html", html).filter((f) => f.ruleId === "AT-ARIA-01");
const tree = (attr: string, box: string) =>
  `<ul class="at-tree" data-at-tree data-at-tree-check${attr} aria-label="Vị trí"><li class="at-tree__item">${box}<details class="at-tree__group"><summary class="at-tree__label">Tầng 1</summary><ul class="at-tree__children"></ul></details></li></ul>`;

describe("node trees (94)", () => {
  it("a group's checkbox needs name and value", () => {
    const box = (a: string) => tree('="node"', `<input class="at-tree__check" type="checkbox" aria-label="Tầng 1"${a}>`);
    expect(aria(box(""))).toHaveLength(1);
    expect(aria(box(' name="t[]"'))).toHaveLength(1);
    expect(aria(box(' name="t[]" value="tang-1"'))).toEqual([]);
  });
  it("a leaf-mode tree is quiet", () => {
    expect(aria(tree("", '<input class="at-tree__check" type="checkbox" aria-label="Tầng 1">'))).toEqual([]);
  });
});

describe("single tree select (95)", () => {
  const radios = (...attrs: string[]) =>
    `<ul class="at-tree" data-at-tree data-at-tree-check="single" aria-label="Thư mục">${attrs.map((a, i) => `<li class="at-tree__item"><label class="at-tree__leaf"><input class="at-tree__check" type="radio"${a}>Mục ${i}</label></li>`).join("")}</ul>`;
  it("each radio needs name and value; an empty value is a value", () => {
    expect(aria(radios(' name="f" value=""', ' name="f" value="a"'))).toEqual([]);
    expect(aria(radios(' name="f"', ' name="f" value="a"'))).toHaveLength(1);
    expect(aria(radios(' value="b"', ' name="f" value="a"'))).toHaveLength(1);
  });
  it("two names in one tree are one finding", () => {
    expect(aria(radios(' name="f" value=""', ' name="g" value="a"', ' name="g" value="b"'))).toHaveLength(1);
  });
});
