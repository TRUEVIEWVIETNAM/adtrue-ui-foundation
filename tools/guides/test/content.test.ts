import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { components } from "@adtrue/css/registry";
import { GUIDES_ROOT, KIND_DIR, lintGuideExamples, loadAllGuides, validateGuides, type GuideKind } from "../src/index";
import { GUIDE_ORDER } from "../../../guides/order";

const guides = loadAllGuides();
const text = (kind: GuideKind, id: string, lang: "vi" | "en") => readFileSync(join(GUIDES_ROOT, KIND_DIR[kind], id, `${lang}.md`), "utf8");

/** Values the spec fixes: each must appear verbatim in both locales (spec §5.4). */
const MUST: [GuideKind, string, string[]][] = [
  ["foundation", "principles", ["#5b3cc4", "Inter", "#6941d9", "Montserrat"]],
  ["foundation", "responsive", ["600", "768", "1024", "1280", "1440", "--at-breakpoint-md", "1200px"]],
  ["foundation", "content", ["1.234.567", "dd/mm/yyyy", "1.234.567 ₫", "14:30", 'day: "2-digit", month: "2-digit", year: "numeric"']],
  ["ui-pattern", "navigation", ["at-bottom-nav", 'aria-current="page"']],
  ["ui-pattern", "forms", ["aria-invalid", "aria-describedby"]],
  ["ui-pattern", "data-tables", ["data-label"]],
  ["ui-pattern", "loading", ["at-skeleton"]],
  ["ui-pattern", "empty-states", ["at-empty"]],
  ["ui-pattern", "notification-messaging", ["at-alert"]],
  ["ui-pattern", "degraded-experiences", ["data-at-js-only"]],
  ["ui-pattern", "data-visualization", ["at-chart"]],
  ["scenario", "delete", ["at-confirm"]],
  ["scenario", "sign-in", ["at-pin-input", "at-auth"]],
];
/** Minimum related links of each scenario (plan Task 9). */
const RELATED: Record<string, string[]> = {
  create: ["ui-pattern/forms", "ui-pattern/saving"],
  edit: ["ui-pattern/forms", "ui-pattern/saving"],
  delete: ["ui-pattern/notification-messaging"],
  filter: ["ui-pattern/data-tables", "ui-pattern/empty-states"],
  search: ["ui-pattern/empty-states"],
  view: ["ui-pattern/data-visualization"],
  "sign-in": ["ui-pattern/forms"],
};

describe("guides/ content", () => {
  it("every guide in GUIDE_ORDER is written and nothing else", () => {
    for (const kind of Object.keys(GUIDE_ORDER) as GuideKind[]) expect(guides.filter((g) => g.meta.kind === kind).map((g) => g.meta.id), kind).toEqual(GUIDE_ORDER[kind]);
  });
  it("structure is valid", () => expect(validateGuides(guides, components.map((c) => c.name))).toEqual([]));
  it("examples pass adtrue-ui check (don'ts break exactly their declared rules)", () => expect(lintGuideExamples(guides)).toEqual([]));
  it("ui patterns and scenarios have at least two do / don't pairs", () => {
    for (const g of guides.filter((x) => x.meta.kind !== "foundation")) {
      expect(g.meta.examples.filter((e) => e.kind === "do").length, `${g.meta.id} do`).toBeGreaterThanOrEqual(2);
      expect(g.meta.examples.filter((e) => e.kind === "dont").length, `${g.meta.id} dont`).toBeGreaterThanOrEqual(2);
    }
  });
  it("every rule says why (a bold imperative followed by a reason)", () => {
    for (const g of guides) {
      for (const lang of ["vi", "en"] as const) {
        const rules = g[lang].find((s) => s.key === "rules")!.body;
        const items = rules.split("\n").filter((l) => /^- /.test(l));
        expect(items.length, `${g.meta.id} ${lang}`).toBeGreaterThanOrEqual(3);
        for (const l of items) expect(l, `${g.meta.id} ${lang}`).toMatch(/^- \*\*.+?\*\*\s+\S/);
      }
    }
  });
  it.each(MUST)("%s/%s states its fixed values in both locales", (kind, id, values) => {
    for (const lang of ["vi", "en"] as const) for (const v of values) expect(text(kind, id, lang), `${id} ${lang}: ${v}`).toContain(v);
  });
  it("scenarios link the UI patterns they use", () => {
    for (const [id, rel] of Object.entries(RELATED)) {
      const g = guides.find((x) => x.meta.kind === "scenario" && x.meta.id === id)!;
      for (const r of rel) expect(g.meta.related, `${id}`).toContain(r);
    }
  });
  it("no MDX-breaking characters outside code in guide text", () => {
    for (const g of guides) {
      for (const lang of ["vi", "en"] as const) {
        const prose = text(g.meta.kind, g.meta.id, lang).replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "").replace(/<!--\s*example:[^>]*-->/g, "");
        expect(prose, `${g.meta.id} ${lang}`).not.toMatch(/[{}<>]/);
      }
    }
  });
  it("class names in guide text exist (a prose name is not linted, so it is checked here)", () => {
    const json = JSON.parse(readFileSync(join(GUIDES_ROOT, "..", "ai", "components.json"), "utf8"));
    const known = new Set<string>(["at-root", "at-icon", "at-sr-only"]);
    for (const c of Object.values<any>(json.components)) {
      known.add(c.root);
      for (const m of c.modifiers ?? []) known.add(`${c.root}--${m}`);
      for (const e of c.elements ?? []) known.add(`${c.root}__${e}`);
      for (const x of c.extraClasses ?? []) known.add(x);
    }
    const unknown: string[] = [];
    for (const g of guides) for (const lang of ["vi", "en"] as const) {
      for (const m of text(g.meta.kind, g.meta.id, lang).matchAll(/`([^`]+)`/g)) {
        for (const name of m[1].match(/(?<![-\w#])at-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?/g) ?? []) if (!known.has(name)) unknown.push(`${g.meta.id} ${lang}: ${name}`);
      }
    }
    expect(unknown).toEqual([]);
  });
  it("ids are unique across the examples of one page", () => {
    for (const g of guides) {
      const ids = Object.values(g.html).flatMap((h) => [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
      expect(ids.filter((x, i) => ids.indexOf(x) !== i), g.meta.id).toEqual([]);
    }
  });
});
