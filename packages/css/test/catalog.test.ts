import { describe, expect, it } from "vitest";
import type { CatalogRow } from "../src/registry";
import { CATALOG, STEP3_COMPONENTS, components, refNames, validateCatalog } from "../src/registry";

describe("catalog (spec 2026-12-17-missing-components-design.md §1.2)", () => {
  it("the real catalog matches the registry", () => expect(validateCatalog(components, CATALOG)).toEqual([]));
  it("every step-3 component exists", () => {
    for (const n of STEP3_COMPONENTS) expect(components.some((x) => x.name === n), n).toBe(true);
  });
  // Spec 2026-12-18-own-components-review-design.md §2: refs are exactly the catalog's "have" rows, or "—".
  it("every component's refs match the catalog", () => {
    const wrong: string[] = [];
    for (const c of components) {
      for (const source of ["carbon", "ant"] as const) {
        const want = CATALOG.filter((r) => r.status === "have" && r.adtrue === c.name && r.source === source).map((r) => r.name);
        const got = refNames(c.refs?.[source]);
        if (JSON.stringify(got) !== JSON.stringify(want.length ? want : ["—"])) wrong.push(`${c.name}.${source}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want.length ? want : ["—"])}`);
      }
    }
    expect(wrong).toEqual([]);
  });
  it("a component with no equivalent says why (refs.own)", () => {
    const missing = components.filter((c) => refNames(c.refs?.carbon)[0] === "—" && refNames(c.refs?.ant)[0] === "—" && !(c.refs?.own?.vi && c.refs?.own?.en));
    expect(missing.map((c) => c.name)).toEqual([]);
  });
  it("covers both sources and the planned batches", () => {
    expect(CATALOG.filter((r) => r.source === "ant").length).toBeGreaterThan(40);
    expect(CATALOG.filter((r) => r.source === "carbon").length).toBeGreaterThan(30);
    // Step 3 is done (spec 2026-12-18-components-3e §3): no row is left in a batch.
    expect(CATALOG.some((r) => r.status === "dropped")).toBe(true);
    expect(CATALOG.filter((r) => /^3[a-e]$/.test(r.status)).map((r) => r.name)).toEqual([]);
  });
  it("batch 3d cleanup (spec 2026-12-18-components-3d §Mục tiêu 3): three rows moved to 3e, Carousel and FloatButton dropped", () => {
    for (const name of ["Carousel", "FloatButton", "Tour"]) {
      const r = CATALOG.find((x) => x.source === "ant" && x.name === name)!;
      expect(r.status, name).toBe("dropped");
      expect(r.reason?.vi && r.reason?.en, name).toBeTruthy();
    }
    expect(CATALOG.find((x) => x.name === "FloatButton")!.reason!.vi).toContain("Back to top");
  });
  it("batch 3e (spec 2026-12-18-components-3e §3): Tour dropped, pointing at Toggletip", () => {
    expect(CATALOG.find((x) => x.source === "ant" && x.name === "Tour")!.reason!.vi).toContain("Toggletip");
  });
  it("refNames reads one name or a list", () => {
    expect(refNames(undefined)).toEqual([]);
    expect(refNames("A")).toEqual(["A"]);
    expect(refNames(["A", "B"])).toEqual(["A", "B"]);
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
    it("refs may list several names of one source (spec 2026-12-18-own-components-review §2)", () => {
      const two = rows({ source: "ant", name: "Popconfirm", status: "have", adtrue: "popconfirm" }).concat({ source: "ant", name: "Popconfirm (async)", status: "have", adtrue: "popconfirm" });
      expect(validateCatalog(fake({ ant: ["Popconfirm", "Popconfirm (async)"] }), two)).toEqual([]);
      expect(validateCatalog(fake({ ant: "Popconfirm" }), two).join()).toContain("refs.ant");
    });
    it("have row pointing at a component whose refs disagree", () =>
      expect(validateCatalog(fake({ ant: "Popover" }), rows({ source: "ant", name: "Popconfirm", status: "have", adtrue: "popconfirm" }))).toHaveLength(1));
  });
});
