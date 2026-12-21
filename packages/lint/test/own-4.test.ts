import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";

// Spec 2026-12-18-own-components-review-design.md §3.2: a whole deprecated component warns through AT-DEPRECATED-01.
const page = (root: string) =>
  `<section class="${root}" aria-labelledby="e"><p class="${root}__code">404</p><h1 class="${root}__title" id="e">Không tìm thấy trang</h1><p class="${root}__text">Đường dẫn có thể đã thay đổi.</p><div class="${root}__actions"><a class="at-btn at-btn--filled" href="/">Về trang tổng quan</a></div></section>`;

describe("deprecated error-page (review focus 2)", () => {
  it("old markup gets one AT-DEPRECATED-01 warning naming result, and no AT-CLASS-01", () => {
    const f = scanFile("a.html", page("at-error-page"));
    const dep = f.filter((x) => x.ruleId === "AT-DEPRECATED-01");
    expect(dep).toHaveLength(1);
    expect(dep[0].message).toBe("at-error-page is deprecated since 1.19.0: use at-result with at-result__code.");
    expect(f.filter((x) => x.ruleId === "AT-CLASS-01")).toEqual([]);
  });
  it("its fix names the class map, not the at-media modifier fix (review 2026-12-21)", () => {
    const dep = scanFile("a.html", page("at-error-page")).filter((x) => x.ruleId === "AT-DEPRECATED-01");
    expect(dep[0].fix).toBe(
      "Rename the classes: at-error-page → at-result, at-error-page__code → at-result__code, at-error-page__title → at-result__title, at-error-page__text → at-result__text, at-error-page__actions → at-result__actions.",
    );
  });
  it("a deprecated modifier's fix still names its replacement", () => {
    const dep = scanFile("a.html", '<figure class="at-media at-media--error"><div class="at-media__frame"></div></figure>').filter((x) => x.ruleId === "AT-DEPRECATED-01");
    expect(dep.map((d) => d.fix)).toEqual(["Replace at-media--error: use data-state=\"error\" on at-media."]);
  });
  it("the replacement is quiet", () => {
    expect(scanFile("a.html", page("at-result"))).toEqual([]);
  });
});
