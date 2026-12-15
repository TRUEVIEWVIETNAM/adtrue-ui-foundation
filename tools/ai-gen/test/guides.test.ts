import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { KIND_DIR, SECTIONS, loadAllGuides } from "../../guides/src/index";
import { scanFile } from "../../../packages/lint/src/scan";
import { generateAi, loadInputs } from "../src/generate";

const repo = join(__dirname, "..", "..", "..");
const files = generateAi(loadInputs(repo));
const guides = loadAllGuides();
const fences = (md: string) => [...md.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1]);
const path = (g: (typeof guides)[number]) => `${KIND_DIR[g.meta.kind]}/${g.meta.id}.md`;

describe("ai/ guides", () => {
  it("one ai file per guide, with front matter components and the English title", () => {
    for (const g of guides) {
      const md = files[path(g)];
      expect(md, g.meta.id).toBeTruthy();
      expect(md.startsWith(`---\ncomponents: [${g.meta.components.join(", ")}]\n---\n`), g.meta.id).toBe(true);
      expect(md).toMatch(new RegExp(`^# (Foundation|UI pattern|Scenario): ${g.meta.title}$`, "m"));
      expect(md).toContain(`> ${g.meta.summary.en}`);
    }
  });

  it("sections are the English ones in source order, then Built from and Related", () => {
    for (const g of guides) {
      const heads = [...files[path(g)].matchAll(/^## (.+)$/gm)].map((m) => m[1]);
      const want = [...g.en.map((s) => SECTIONS[s.key].en), ...(g.meta.components.length ? ["Built from"] : []), ...(g.meta.related.length ? ["Related"] : [])];
      expect(heads, g.meta.id).toEqual(want);
    }
  });

  it("examples become html fences; do / example fences are clean, dont fences say why and what they break", () => {
    for (const g of guides) {
      const md = files[path(g)];
      expect(md).not.toContain("<!-- example:");
      for (const ex of g.meta.examples) {
        if (ex.kind === "dont") expect(md, ex.id).toContain(`<!-- DON'T: ${ex.why!.en} Breaks: ${ex.breaks?.length ? ex.breaks.join(", ") : "none"} -->`);
      }
      for (const code of fences(md)) {
        if (code.startsWith("<!-- DON'T")) continue;
        expect(scanFile("x.html", code), `${g.meta.id}`).toEqual([]);
      }
    }
  });

  it("links in guide text point at the ai/ files, not the docs site", () => {
    const withLinks = guides.filter((g) => g.en.some((s) => /\]\(\//.test(s.body)));
    expect(withLinks.length).toBeGreaterThan(0);
    for (const g of withLinks) {
      const md = files[path(g)];
      expect(md, g.meta.id).not.toMatch(/\]\(\/(?!\/)/);
      for (const m of md.matchAll(/\]\(\.\.\/([^)#]+)\)/g)) expect(Object.keys(files), `${g.meta.id} -> ${m[1]}`).toContain(m[1]);
    }
    expect(files["ui-patterns/navigation.md"]).toContain("[Bottom nav](../components/bottom-nav.md)");
  });

  it("llms.txt lists the design language, principles first", () => {
    const t = files["llms.txt"];
    expect(t).toContain("## Design language");
    expect(t.indexOf("./foundations/principles.md")).toBeGreaterThan(-1);
    expect(t.indexOf("./foundations/principles.md")).toBeLessThan(t.indexOf("./ui-patterns/"));
    for (const g of guides) expect(t, g.meta.id).toContain(`./${path(g)}`);
  });

  it("llms-full.txt carries every guide", () => {
    for (const g of guides) expect(files["llms-full.txt"], g.meta.id).toContain(`: ${g.meta.title}\n`);
  });

  it("decision tree and starter kit send uncovered views to principles", () => {
    expect(files["decision-tree.md"]).toContain("foundations/principles.md");
    for (const f of ["consumer/AGENTS.md", "consumer/skills/adtrue-ui/SKILL.md", "consumer/cursor/adtrue-ui.mdc"]) expect(files[f], f).toContain("foundations/principles.md");
  });
});

describe("principles: icon-only toolbars (69)", () => {
  it("en and vi show both examples; the flat one is a dont that breaks no rule", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const dir = join(__dirname, "..", "..", "..", "guides", "foundations", "principles");
    for (const lang of ["en", "vi"]) {
      const md = readFileSync(join(dir, `${lang}.md`), "utf8");
      expect(md, lang).toContain("<!-- example: icon-toolbar -->");
      expect(md, lang).toContain("<!-- example: icon-toolbar-flat -->");
    }
    const meta = (await import("../../../guides/foundations/principles/meta")).default;
    expect(meta.examples.find((e) => e.id === "icon-toolbar")?.kind).toBe("do");
    expect(meta.examples.find((e) => e.id === "icon-toolbar-flat")).toMatchObject({ kind: "dont", breaks: [] });
  });
});
