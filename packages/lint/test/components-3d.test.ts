import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";

// Spec 2026-12-18-components-3d-design.md: lint for the batch 3d markup.
const find = (src: string, id: string) => scanFile("a.html", src).filter((f) => f.ruleId === id);

describe("back to top (§6)", () => {
  it("the button needs aria-label", () => {
    expect(find('<a class="at-back-to-top" href="#top">↑</a>', "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find('<a class="at-back-to-top" href="#top" aria-label="Lên đầu trang">↑</a>', "AT-ARIA-01")).toEqual([]);
  });
});

describe("ai label (§5)", () => {
  const ai = (label: string | null, body: string) =>
    `<details class="at-toggletip at-ai-label" data-at-toggletip><summary class="at-toggletip__trigger at-ai-label__trigger"${label === null ? "" : ` aria-label="${label}"`}>AI</summary><div class="at-toggletip__content" role="note">${body}</div></details>`;
  it("AT-AI-01: the explanation must not be empty", () => {
    expect(find(ai("Nội dung do AI tạo: xem giải thích", "  "), "AT-AI-01").length).toBeGreaterThan(0);
  });
  it("AT-AI-01: the trigger names it as AI content", () => {
    expect(find(ai(null, "<p>Tóm tắt từ số liệu 7 ngày.</p>"), "AT-AI-01").length).toBeGreaterThan(0);
    expect(find(ai("Giải thích", "<p>Tóm tắt từ số liệu 7 ngày.</p>"), "AT-AI-01").length).toBeGreaterThan(0);
  });
  it("AT-AI-01: complete markup is quiet (vi and en names)", () => {
    expect(find(ai("Nội dung do AI tạo: xem giải thích", "<p>Tóm tắt từ số liệu 7 ngày.</p>"), "AT-AI-01")).toEqual([]);
    expect(find(ai("AI-generated content: see why", "<p>Summary of 7 days.</p>"), "AT-AI-01")).toEqual([]);
  });
});

describe("image preview (§2)", () => {
  it("data-at-preview only on a link to the original (a[href])", () => {
    expect(find('<div class="at-media__frame" data-at-preview="library"><img class="at-media__image" src="a.png" alt="Ảnh"></div>', "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find('<a class="at-media__frame" data-at-preview="library"><img class="at-media__image" src="a.png" alt="Ảnh"></a>', "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find('<a class="at-media__frame" href="a.png" data-at-preview="library"><img class="at-media__image" src="a.png" alt="Ảnh"></a>', "AT-ARIA-01")).toEqual([]);
  });
});

describe("event calendar (§1)", () => {
  const head = (scope: string) => `<thead><tr>${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => `<th${scope}>${d}</th>`).join("")}</tr></thead>`;
  const grid = (scope: string, day: string) => `<table class="at-event-calendar__grid">${head(scope)}<tbody><tr>${`<td>${day}</td>`.repeat(7)}</tr></tbody></table>`;
  const time = '<time class="at-event-calendar__date" datetime="2027-01-04">4</time>';
  it("the weekday headers need th scope=col", () => {
    expect(find(grid("", time), "AT-ARIA-01").length).toBeGreaterThan(0);
  });
  it("each day cell needs time[datetime]", () => {
    expect(find(grid(' scope="col"', "4"), "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find(grid(' scope="col"', '<time class="at-event-calendar__date">4</time>'), "AT-ARIA-01").length).toBeGreaterThan(0);
  });
  it("complete markup is quiet", () => {
    expect(find(grid(' scope="col"', time), "AT-ARIA-01")).toEqual([]);
  });
});
