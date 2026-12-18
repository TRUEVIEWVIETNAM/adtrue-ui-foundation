import { describe, expect, it } from "vitest";
import type { CatalogRow } from "../src/registry";
import { CATALOG, STEP3_COMPONENTS, components, validateCatalog } from "../src/registry";

describe("catalog (spec 2026-12-17-missing-components-design.md §1.2)", () => {
  it("the real catalog matches the registry", () => expect(validateCatalog(components, CATALOG)).toEqual([]));
  it("every step-3 component has refs with carbon and ant", () => {
    for (const n of STEP3_COMPONENTS) {
      const c = components.find((x) => x.name === n);
      expect(c, n).toBeTruthy();
      expect(c!.refs?.carbon && c!.refs?.ant, n).toBeTruthy();
    }
  });
  it("covers both sources and the planned batches", () => {
    expect(CATALOG.filter((r) => r.source === "ant").length).toBeGreaterThan(40);
    expect(CATALOG.filter((r) => r.source === "carbon").length).toBeGreaterThan(30);
    // Batches 3b, 3c and 3d are done (no row left in them); 3e is still planned.
    for (const s of ["3e", "dropped"]) expect(CATALOG.some((r) => r.status === s), s).toBe(true);
    for (const s of ["3b", "3c", "3d"]) expect(CATALOG.some((r) => r.status === s), s).toBe(false);
  });
  it("batch 3d cleanup (spec 2026-12-18-components-3d §Mục tiêu 3): three rows moved to 3e, Carousel and FloatButton dropped", () => {
    expect(CATALOG.filter((r) => r.status === "3e").map((r) => `${r.source}:${r.name}`).sort()).toEqual(["ant:ColorPicker", "ant:Mentions", "ant:Tour"]);
    for (const name of ["Carousel", "FloatButton"]) {
      const r = CATALOG.find((x) => x.source === "ant" && x.name === name)!;
      expect(r.status, name).toBe("dropped");
      expect(r.reason?.vi && r.reason?.en, name).toBeTruthy();
    }
    expect(CATALOG.find((x) => x.name === "FloatButton")!.reason!.vi).toContain("Back to top");
  });
  it("one row per source and name", () => {
    const keys = CATALOG.map((r) => `${r.source}:${r.name}`);
    expect(keys.length).toBe(new Set(keys).size);
  });
  describe("validateCatalog catches", () => {
    const fake = (refs: object) => [{ ...components[0], name: "popconfirm", refs }] as typeof components;
    const rows = (r: CatalogRow) => [r];
    it("have → unknown component", () => expect(validateCatalog(components, rows({ source: "ant", name: "X", status: "have", adtrue: "nope" }))).toHaveLength(1));
    it("dropped without reason", () => expect(validateCatalog(components, rows({ source: "ant", name: "Rate", status: "dropped" }))).toHaveLength(1));
    it("a batch row whose component now exists", () =>
      expect(validateCatalog(fake({ ant: "Popconfirm" }), rows({ source: "ant", name: "Popconfirm", status: "3a" }))).toHaveLength(1));
    it("have row pointing at a component whose refs disagree", () =>
      expect(validateCatalog(fake({ ant: "Popover" }), rows({ source: "ant", name: "Popconfirm", status: "have", adtrue: "popconfirm" }))).toHaveLength(1));
  });
});
