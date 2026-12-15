import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generateAi, loadInputs } from "../src/generate";

const repo = join(__dirname, "..", "..", "..");
const input = loadInputs(repo);
const files = generateAi(input);
const HEADINGS = ["## Purpose", "## Use when", "## Do not use when", "## HTML", "## React", "## Variants", "## States", "## Accessibility", "## Without JavaScript", "## Common mistakes"];

describe("AI component files", () => {
  it("one md per component with fixed heading order", () => {
    for (const c of input.components) {
      const md = files[`components/${c.name}.md`];
      expect(md, c.name).toBeTruthy();
      expect(md).toContain(`# ${c.title.en}`);
      const idx = HEADINGS.map((h) => md.indexOf(`\n${h}\n`));
      expect(idx.every((i) => i > 0), `${c.name}: ${idx}`).toBe(true);
      expect([...idx].sort((a, b) => a - b)).toEqual(idx);
    }
  });

  it("md HTML section contains basic.html verbatim", () => {
    for (const c of input.components) {
      expect(files[`components/${c.name}.md`]).toContain(input.examples[c.name]["basic.html"].trim());
    }
  });

  it("components.json lists every component and its root", () => {
    const json = JSON.parse(files["components.json"]);
    expect(Object.keys(json.components).sort()).toEqual(input.components.map((c) => c.name).sort());
    for (const c of input.components) {
      expect(json.components[c.name].root).toBe(c.root);
      expect(json.components[c.name].files.doc).toBe(`components/${c.name}.md`);
    }
  });

  it("decision tree links resolve", () => {
    const tree = files["decision-tree.md"];
    const links = [...tree.matchAll(/\]\(\.\/([^)]+)\)/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(20);
    for (const l of links) expect(Object.keys(files), l).toContain(l);
  });

  it("llms.txt start-here includes components.json", () => {
    expect(files["llms.txt"]).toContain("(./components.json)");
    expect(files["llms.txt"]).toContain("(./decision-tree.md)");
  });

  it("explains how to load and run the JavaScript", () => {
    for (const k of ["adtrue.js", "AdtrueUI.init", "AdtrueUI.destroy", "data-at-manual", "Drupal.behaviors", "detach", "AdtrueUI.toast"]) {
      expect(files["rules.md"], k).toContain(k);
    }
    expect(files["llms.txt"]).toContain("JavaScript");
  });

  it("llms-full includes every component doc", () => {
    for (const c of input.components) expect(files["llms-full.txt"]).toContain(`# ${c.title.en}`);
  });
});

describe("cloud feedback batch 3, group D (54, 59, 69)", () => {
  const meta = (n: string) => input.components.find((c) => c.name === n)!;
  it("tabs meta covers flush for page-navigation tabs", () => {
    expect(meta("tabs").mistakes.some((m) => m.bad.includes("toolbar") && m.good.includes("at-tabs--flush") && m.good.includes("at-stack"))).toBe(true);
  });
  it("search meta says the name goes on the role=search form", () => {
    expect(meta("search").a11y.some((l) => l.includes('role="search"') && l.includes("aria-label"))).toBe(true);
    expect(meta("search").mistakes.some((m) => m.bad.includes("only on the input"))).toBe(true);
  });
  it("button-group has the record pager; pagination points to it", () => {
    expect(meta("button-group").examples.some((e) => e.id === "record-pager" && e.title.en === "Record pager")).toBe(true);
    expect(JSON.stringify(meta("pagination").avoid)).toMatch(/record pager/i);
  });
});

describe("ranges and filters are not tabs (AdTRUE Cloud feedback 82)", () => {
  it("the tabs toolbar example shows section tabs, not a range picked with pills", () => {
    const md = files["components/tabs.md"];
    const toolbar = md.slice(md.indexOf("Tabs in a toolbar"));
    expect(toolbar.slice(0, 1500)).not.toContain("7 ngày");
    expect(toolbar.slice(0, 1500)).not.toContain("aria-pressed");
  });

  it("segmented has the range-in-a-toolbar example", () => {
    expect(files["components/segmented.md"]).toContain("7 ngày");
  });

  it("the decision tree says: range or view = segmented, list filter with counts = quick filter, sections = tabs", () => {
    const tree = files["decision-tree.md"];
    expect(tree).toMatch(/range[^\n]*segmented\.md/i);
    expect(tree).toMatch(/count[^\n]*quick-filter\.md/i);
    expect(tree).not.toMatch(/quick filters\) → \[chip\]/);
  });

  it("the tabs mistakes send ranges to segmented and counted filters to quick-filter", () => {
    const m = input.components.find((c) => c.name === "tabs")!.mistakes;
    expect(m.some((x) => x.good.includes("at-segmented") && x.good.includes("at-quick-filter"))).toBe(true);
  });
});

describe("preset: fill a form field with a common value (AdTRUE Cloud, group G)", () => {
  it("the decision tree sends fill buttons to preset and schedule slots to segmented or quick filter", () => {
    const tree = files["decision-tree.md"];
    expect(tree).toMatch(/fill[^\n]*preset\.md/i);
    expect(tree).toMatch(/slot[^\n]*segmented\.md[^\n]*quick-filter\.md/i);
  });

  it("tabs, segmented, quick filter and chip point fill buttons to preset", () => {
    for (const n of ["tabs", "segmented", "quick-filter", "chip"]) {
      const c = input.components.find((x) => x.name === n)!;
      expect(c.avoid.en.some((a) => a.includes("preset")), n).toBe(true);
      expect(c.avoid.vi.some((a) => a.includes("preset")), n).toBe(true);
    }
  });

  it("the forms guide names at-preset in both languages", () => {
    for (const lang of ["en", "vi"]) expect(readFileSync(join(repo, "guides", "ui-patterns", "forms", `${lang}.md`), "utf8"), lang).toContain("at-preset");
  });
});

describe("at-tabs--pills is deprecated (AdTRUE Cloud, group H, 89)", () => {
  it("tabs.md says so and names what to use", () => {
    const md = files["components/tabs.md"];
    expect(md).toMatch(/Deprecated[^\n]*`at-tabs--pills`[^\n]*1\.18[^\n]*segmented[^\n]*quick-filter[^\n]*preset/);
  });
  it("no use / avoid line of tabs or segmented and no decision-tree line suggests pills", () => {
    for (const n of ["tabs", "segmented"]) {
      const c = input.components.find((x) => x.name === n)!;
      for (const l of ["en", "vi"] as const) for (const a of [...c.use[l], ...c.avoid[l]]) expect(a, n).not.toMatch(/pills/i);
    }
    expect(files["decision-tree.md"]).not.toMatch(/pills/i);
  });
  it("no example uses at-tabs--pills", () => {
    for (const c of input.components) for (const e of c.examples) expect(input.examples[c.name]?.[e.file] ?? "", `${c.name}/${e.file}`).not.toContain("at-tabs--pills");
  });
});

describe("list page: how many filters sit in the row (AdTRUE Cloud, group H, 90-91)", () => {
  it("the list pattern keeps the search and at most two filters in the row, the rest behind \"Bộ lọc khác (n)\"", () => {
    const md = files["patterns/list.md"];
    expect(md).toMatch(/at most two/i);
    expect(md).toContain("Bộ lọc khác");
    expect(md).toMatch(/at-drawer[^\n]*footer|footer[^\n]*at-drawer/i);
  });
  it("the filter scenario says the same in both languages", () => {
    for (const lang of ["en", "vi"]) {
      const g = readFileSync(join(repo, "guides", "scenarios", "filter", `${lang}.md`), "utf8");
      expect(g, lang).toContain("Bộ lọc khác");
      expect(g, lang).not.toMatch(/\[Tabs\]\(\/components\/tabs\/\)/);
    }
  });
});
