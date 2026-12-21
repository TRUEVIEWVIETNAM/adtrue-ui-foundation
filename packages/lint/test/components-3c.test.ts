import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";

// Spec 2026-12-17-components-3c-design.md: lint for the batch 3c markup (meta aria rules, reported as AT-ARIA-01).
const find = (src: string, id: string) => scanFile("a.html", src).filter((f) => f.ruleId === id);
const sp = (handleAttrs: string) =>
  `<div class="at-splitter" data-at-splitter><section class="at-splitter__pane" id="p1" aria-label="Danh sách">A</section><div class="at-splitter__handle" role="separator" tabindex="0"${handleAttrs}></div><section class="at-splitter__pane" aria-label="Nội dung">B</section></div>`;

describe("splitter (§1)", () => {
  it("the handle needs a name and aria-controls", () => {
    expect(find(sp(' aria-controls="p1"'), "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find(sp(' aria-label="Đổi độ rộng danh sách"'), "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find(sp(' aria-label="Đổi độ rộng danh sách" aria-controls="p1"'), "AT-ARIA-01")).toEqual([]);
  });
});

describe("table expand (§3.1)", () => {
  const t = (attrs: string) =>
    `<div class="at-table-wrap" data-at-table><table class="at-table"><caption>C</caption><thead><tr><th scope="col"><span class="at-sr-only">Chi tiết</span></th><th scope="col">Tên</th></tr></thead><tbody><tr id="r1"><td data-label="Chi tiết"><button class="at-table__expand" type="button"${attrs} data-at-js-only hidden>+</button></td><td data-label="Tên">A</td></tr><tr class="at-table__detail" id="r1-d" data-detail-for="r1"><td colspan="2">D</td></tr></tbody></table></div>`;
  it("the expand button needs aria-expanded, aria-controls and a name", () => {
    expect(find(t(' aria-expanded="false" aria-label="Chi tiết A"'), "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find(t(' aria-expanded="false" aria-controls="r1-d"'), "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find(t(' aria-expanded="false" aria-controls="r1-d" aria-label="Chi tiết A"'), "AT-ARIA-01")).toEqual([]);
  });
});
