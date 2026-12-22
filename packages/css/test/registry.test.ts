import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseHTML } from "linkedom";
import postcss from "postcss";
import { describe, expect, it } from "vitest";
import { scanFile } from "../../lint/src/scan";
import { components } from "../src/components";
import { allClasses, cssClassNames, satisfies, validateRegistry } from "../src/registry";

const src = join(__dirname, "..", "src", "components");
const dist = join(__dirname, "..", "dist");
const css = readFileSync(join(dist, "adtrue.css"), "utf8");
const readExample = (name: string, file: string) => readFileSync(join(src, name, "examples", file), "utf8");

describe("component registry", () => {
  it("names are unique kebab-case and match folders", () => {
    const names = components.map((c) => c.name);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) {
      expect(n).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(existsSync(join(src, n, "meta.ts")), n).toBe(true);
    }
    const folders = readdirSync(src, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    expect(folders.sort()).toEqual([...names].sort());
  });

  it("validateRegistry needs both languages in deprecatedComponent (spec 2026-12-18-own-components-review §3.2)", () => {
    const c = { ...components.find((x) => x.name === "result")!, deprecatedComponent: { since: "1.19.0", use: { vi: "dùng x", en: "" }, map: {} } };
    expect(validateRegistry([c], css, readExample).join("\n")).toContain("deprecatedComponent");
  });

  it("validateRegistry reports no errors", () => {
    expect(validateRegistry(components, css, readExample)).toEqual([]);
  });

  it("every root, modifier and element class exists in adtrue.css", () => {
    const defined = cssClassNames(css);
    for (const cls of allClasses(components)) expect(defined.has(cls), cls).toBe(true);
  });

  it("every at-* class used in examples is declared in meta", () => {
    const known = allClasses(components);
    for (const c of components) {
      for (const ex of c.examples) {
        for (const m of readExample(c.name, ex.file).matchAll(/class="([^"]*)"/g)) {
          for (const cls of m[1].split(/\s+/).filter((x) => x.startsWith("at-"))) {
            expect(known.has(cls), `${c.name}/${ex.file}: ${cls}`).toBe(true);
          }
        }
      }
    }
  });

  it("every example file exists and passes adtrue-ui check", () => {
    for (const c of components) {
      const cssFile = join(src, c.name, `${c.name}.css`);
      expect(scanFile(cssFile, readFileSync(cssFile, "utf8")), cssFile).toEqual([]);
      for (const ex of c.examples) {
        const file = join(src, c.name, "examples", ex.file);
        expect(existsSync(file), file).toBe(true);
        // A deprecated component's own examples keep their old markup (spec 2026-12-18-own-components-review §3.2).
        const found = scanFile(file, readFileSync(file, "utf8")).filter((x) => !(c.deprecatedComponent && x.ruleId === "AT-DEPRECATED-01"));
        expect(found, file).toEqual([]);
      }
    }
  });

  it("satisfies() fails when a forbidden attribute is present (state-debt §5)", () => {
    const { document } = parseHTML('<a class="x" href="/x" aria-disabled="true">X</a><a class="y" aria-disabled="true">Y</a>');
    expect(satisfies(document.querySelector(".x")!, [], ["href"])).toBe(false);
    expect(satisfies(document.querySelector(".y")!, [], ["href"])).toBe(true);
    expect(satisfies(document.querySelector(".x")!, ["href"])).toBe(true);
  });

  it("disabled navigation links have no href (state-debt §5)", () => {
    const want = ["sidebar__item", "sidebar__subitem", "quick-filter__item", "section-nav__link", "tabs__tab", "bottom-nav__item", "pagination__prev", "pagination__next", "pagination__page", "menu__item"];
    const rules = components.flatMap((c) => c.aria.filter((r) => r.forbids?.includes("href")).map((r) => r.selector));
    for (const w of want) expect(rules.some((s) => s.includes(`.at-${w}[aria-disabled="true"]`)), w).toBe(true);
  });

  it("aria-readonly goes on the radio group, not on a radio (state-debt §6)", () => {
    const rules = components.flatMap((c) => c.aria);
    const { document } = parseHTML('<fieldset class="at-radio__group"><input class="at-radio__input" type="radio" aria-readonly="true"></fieldset><fieldset class="at-radio__group" aria-readonly="true"></fieldset>');
    const bad = (el: Element) => rules.some((r) => el.matches(r.selector) && !satisfies(el, r.requires, r.forbids));
    expect(bad(document.querySelector(".at-radio__input")!)).toBe(true);
    expect(bad(document.querySelector('.at-radio__group[aria-readonly]')!)).toBe(true);
  });

  it("every example satisfies its aria requirements", () => {
    for (const c of components) {
      for (const ex of c.examples) {
        const { document } = parseHTML(`<!doctype html><html><body>${readExample(c.name, ex.file)}</body></html>`);
        for (const req of c.aria) {
          for (const el of document.querySelectorAll(req.selector)) {
            expect(satisfies(el, req.requires, req.forbids), `${c.name}/${ex.file}: ${req.message}`).toBe(true);
          }
        }
      }
    }
  });

  it("component css uses only single-class, unlayered selectors", () => {
    for (const c of components) {
      const root = postcss.parse(readFileSync(join(src, c.name, `${c.name}.css`), "utf8"));
      root.walkRules((rule) => {
        let p = rule.parent;
        while (p && p.type !== "root") {
          expect((p as postcss.AtRule).name, `${c.name}: ${rule.selector} inside @layer`).not.toBe("layer");
          p = p.parent;
        }
        if ((rule.parent as postcss.AtRule)?.name === "keyframes") return;
        for (const sel of rule.selectors) {
          expect(sel.trim(), `${c.name}: bare element selector`).toMatch(/^[.:]/);
          // the first compound must start with one of this component's own classes; a whole selector wrapped in
          // :where(…) (specificity 0, so a project's own class always wins) counts by its first compound too, and so does
          // :root:has(…): the page's variables while it holds one of this component's elements
          const first = /^(?::where\(|:root:has\()?\.([\w-]+)/.exec(sel.trim())?.[1] ?? "";
          expect(first.startsWith(c.root) || (c.extraClasses ?? []).some((x) => first.startsWith(x)), `${c.name}: ${sel}`).toBe(true);
        }
      });
    }
  });

  it("vi and en text present", () => {
    for (const c of components) {
      for (const lang of ["vi", "en"] as const) {
        expect(c.title[lang], c.name).toBeTruthy();
        expect(c.summary[lang], c.name).toBeTruthy();
        expect(c.use[lang].length, c.name).toBeGreaterThan(0);
        expect(c.avoid[lang].length, c.name).toBeGreaterThan(0);
        for (const ex of c.examples) expect(ex.title[lang], `${c.name}/${ex.id}`).toBeTruthy();
      }
    }
  });

  it("preset hints write a range with an en dash, never an arrow (screen readers say \"right arrow\")", () => {
    const dir = join(__dirname, "..", "src", "components", "preset", "examples");
    expect(existsSync(dir)).toBe(true);
    for (const f of readdirSync(dir)) expect(readFileSync(join(dir, f), "utf8"), f).not.toContain("→");
  });

  it("every component has basic, states and longtext examples", () => {
    for (const c of components) {
      const files = c.examples.map((e) => e.file);
      for (const f of ["basic.html", "states.html", "longtext.html"]) expect(files, c.name).toContain(f);
      expect(c.examples.find((e) => e.file === "longtext.html")?.longText, c.name).toBe(true);
    }
  });
});

describe("bilingual meta", () => {
  it("use / avoid have one English line per Vietnamese line", () => {
    for (const c of components) {
      for (const k of ["use", "avoid"] as const) {
        const list = (c as unknown as Record<string, { vi?: string[]; en?: string[] } | undefined>)[k];
        if (!list) continue;
        expect(list.en?.length ?? 0, `${c.name}.${k}`).toBe(list.vi?.length ?? 0);
      }
    }
  });
});
