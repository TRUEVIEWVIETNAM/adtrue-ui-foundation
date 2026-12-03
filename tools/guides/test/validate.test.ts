import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadGuides } from "../src/load";
import type { Guide } from "../src/types";
import { validateGuides } from "../src/validate";
import { order, sample } from "./fixtures/meta";

const root = join(__dirname, "fixtures");
const components = ["button", "stack", "alert"];
const base = () => loadGuides(root, [structuredClone(sample)], order)[0];
const errors = (g: Guide) => validateGuides([g], components);

describe("loadGuides", () => {
  it("reads both locales and the example files", () => {
    const g = base();
    expect(g.meta.id).toBe("sample");
    expect(g.vi.map((s) => s.key)).toEqual(["intent", "anatomy", "rules", "do-dont", "a11y", "extend"]);
    expect(g.html["one-primary"]).toContain("at-btn--filled");
  });
  it("fails when a folder is not in the order or a meta is missing", () => {
    expect(() => loadGuides(root, [structuredClone(sample)], { ...order, "ui-pattern": [] })).toThrow('ui-patterns/sample is not in GUIDE_ORDER');
    expect(() => loadGuides(root, [], order)).toThrow("ui-patterns/sample has no meta");
  });
});

describe("validateGuides", () => {
  it("a valid guide has no errors", () => expect(errors(base())).toEqual([]));
  it("vi and en sections differ", () => {
    const g = base();
    g.en = g.en.filter((s) => s.key !== "anatomy");
    expect(errors(g)).toContain("sample: vi and en sections differ (intent,anatomy,rules,do-dont,a11y,extend vs intent,rules,do-dont,a11y,extend)");
  });
  it("vi and en examples differ inside a section", () => {
    const g = base();
    g.en.find((s) => s.key === "rules")!.examples.reverse();
    expect(errors(g)).toContain("sample: section rules: vi and en examples differ");
  });
  it("missing required section for the kind", () => {
    const g = base();
    g.vi = g.vi.filter((s) => s.key !== "a11y");
    g.en = g.en.filter((s) => s.key !== "a11y");
    expect(errors(g)).toContain('sample: missing section "a11y" (ui-pattern)');
  });
  it("unknown component and related", () => {
    const g = base();
    g.meta.components.push("foo");
    g.meta.related.push("ui-pattern/nope");
    expect(errors(g)).toEqual(expect.arrayContaining(['sample: unknown component "foo"', 'sample: unknown related "ui-pattern/nope"']));
  });
  it("example declared but never placed, and placed but not declared", () => {
    const g = base();
    g.meta.examples.push({ id: "lonely", file: "one-primary.html", title: { vi: "x", en: "x" }, kind: "example" });
    for (const s of [...g.vi, ...g.en]) if (s.key === "intent") s.examples.push("ghost");
    expect(errors(g)).toEqual(expect.arrayContaining(['sample: example "lonely" is never placed', 'sample: example "ghost" is placed but not in meta']));
  });
  it("a dont without why", () => {
    const g = base();
    delete g.meta.examples[1].why;
    expect(errors(g)).toContain('sample: example "two-primary" is a dont without why');
  });
  it("meta id or kind does not match the folder", () => {
    const g = base();
    g.meta.id = "other";
    g.meta.kind = "scenario";
    expect(errors(g)).toEqual(expect.arrayContaining(['ui-patterns/sample: meta.id "other" does not match the folder', 'ui-patterns/sample: meta.kind "scenario" does not match the folder']));
  });
});
