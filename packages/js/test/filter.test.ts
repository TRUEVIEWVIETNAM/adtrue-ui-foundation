// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { emptyNote, filterItems } from "../src/filter";

// Spec 2026-12-17-components-3b-design.md §1, §3: the shared diacritic-insensitive filter.
const items = (...t: string[]) => t.map((x) => Object.assign(document.createElement("li"), { textContent: x }));

describe("filterItems", () => {
  it("matches without Vietnamese diacritics and returns the visible count", () => {
    const li = items("Hà Nội · LED 01", "TP.HCM · Kiosk 03", "Hải Phòng");
    expect(filterItems(li, "ha noi")).toBe(1);
    expect(li.map((x) => x.hidden)).toEqual([false, true, true]);
  });
  it("a blank query shows everything", () => {
    const li = items("A", "B");
    filterItems(li, "a");
    expect(filterItems(li, "   ")).toBe(2);
    expect(li.every((x) => !x.hidden)).toBe(true);
  });
  it("uses the text function when given", () => {
    const li = items("x", "y");
    li[1].dataset.k = "Đà Nẵng";
    expect(filterItems(li, "da nang", (el) => el.dataset.k ?? "")).toBe(1);
    expect(li[1].hidden).toBe(false);
  });
});

describe("emptyNote", () => {
  it("adds one role=status line, shown only when the count is 0", () => {
    const box = document.createElement("div");
    const update = emptyNote(box, "Không tìm thấy");
    const note = box.querySelector('[role="status"]') as HTMLElement;
    expect(note.textContent).toBe("Không tìm thấy");
    update(0);
    expect(note.hidden).toBe(false);
    update(3);
    expect(note.hidden).toBe(true);
  });
});
