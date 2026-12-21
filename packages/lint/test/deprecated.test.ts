import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";

// Spec 2026-12-16-state-debt-design.md §9: deprecated modifiers in meta warn through one shared rule.
const find = (src: string, id: string) => scanFile("a.html", src).filter((f) => f.ruleId === id);

describe("AT-DEPRECATED-01", () => {
  it("warns once for at-media--error and at-media--processing, naming data-state", () => {
    for (const m of ["error", "processing"]) {
      const f = find(`<figure class="at-media at-media--${m}"><div class="at-media__frame"></div></figure>`, "AT-DEPRECATED-01");
      expect(f, m).toHaveLength(1);
      expect(f[0].message).toContain("data-state");
    }
  });
  it("is quiet for data-state", () => {
    expect(find('<figure class="at-media" data-state="error"><div class="at-media__frame"></div></figure>', "AT-DEPRECATED-01")).toEqual([]);
  });
  it("leaves at-tabs--pills to AT-TABS-01", () => {
    const src = '<div class="at-tabs at-tabs--pills"><div class="at-tabs__list" role="tablist"><a class="at-tabs__tab" href="?r=1" aria-current="page">Hôm nay</a></div></div>';
    expect(find(src, "AT-DEPRECATED-01")).toEqual([]);
    expect(find(src, "AT-TABS-01").length).toBeGreaterThan(0);
  });
});
