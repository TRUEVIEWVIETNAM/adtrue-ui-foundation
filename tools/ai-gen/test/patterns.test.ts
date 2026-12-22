import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { screens } from "../../../apps/demo-html/screens";
import { scanFile } from "../../../packages/lint/src/scan";
import { generateAi, loadInputs } from "../src/generate";

const repo = join(__dirname, "..", "..", "..");
const files = generateAi(loadInputs(repo));
const json = JSON.parse(files["components.json"]);
const patternIds = [...new Set(screens.map((s) => s.pattern))];
const frontMatter = (md: string) => /^---\ncomponents: \[([^\]]*)\]\n---/.exec(md);
const fences = (md: string) => [...md.matchAll(/```(html|tsx)\n([\s\S]*?)```/g)].map((m) => ({ lang: m[1], code: m[2] }));
const section = (md: string, title: string) => md.split(/\n## /).find((s) => s.startsWith(title)) ?? "";

describe("ai/patterns", () => {
  it("every screen pattern has a pattern file and every pattern links an existing example", () => {
    for (const id of patternIds) {
      const md = files[`patterns/${id}.md`];
      expect(md, id).toBeTruthy();
      const links = [...md.matchAll(/\]\(\.\.\/(examples\/[^)]+)\)/g)].map((m) => m[1]);
      expect(links.length, id).toBeGreaterThan(0);
      for (const l of links) expect(Object.keys(files), `${id} -> ${l}`).toContain(l);
    }
  });

  it("pattern front-matter components all exist in components.json", () => {
    for (const id of patternIds) {
      const fm = frontMatter(files[`patterns/${id}.md`]);
      expect(fm, id).toBeTruthy();
      for (const name of fm![1].split(",").map((x) => x.trim()).filter(Boolean)) expect(json.components[name], `${id}: ${name}`).toBeTruthy();
    }
  });

  it("pattern skeletons are clean of adtrue-ui check", () => {
    for (const id of patternIds) {
      for (const f of fences(files[`patterns/${id}.md`])) expect(scanFile(`${id}.${f.lang}`, f.code), `${id} ${f.lang}`).toEqual([]);
    }
  });

  it("patterns state spacing with --at-space tokens only", () => {
    for (const id of patternIds) {
      const structure = section(files[`patterns/${id}.md`], "Structure");
      expect(structure, id).toContain("--at-space-");
      expect(structure, id).not.toMatch(/\d+px/);
    }
  });

  it("operations dashboard (D3): front matter, clean skeleton, tokens for spacing; dashboard points to it", () => {
    const md = files["patterns/operations-dashboard.md"];
    expect(md).toBeTruthy();
    const fm = frontMatter(md);
    expect(fm).toBeTruthy();
    for (const name of fm![1].split(",").map((x) => x.trim()).filter(Boolean)) expect(json.components[name], name).toBeTruthy();
    for (const n of ["schedule", "chart", "stat-strip"]) expect(fm![1]).toContain(n);
    for (const f of fences(md)) expect(scanFile(`ops.${f.lang}`, f.code), f.lang).toEqual([]);
    for (const w of ["at-chart--heatmap", "at-chart--tiles", "at-schedule"]) expect(md).toContain(w);
    expect(section(md, "Structure")).toContain("--at-space-");
    expect(section(md, "Structure")).not.toMatch(/\d+px/);
    expect(files["patterns/dashboard.md"]).toContain("operations-dashboard.md");
  });

  it("ai/examples mirror apps/demo-html and demo-next screens byte for byte", () => {
    const html = join(repo, "apps", "demo-html", "screens");
    for (const f of readdirSync(html).filter((x) => x.endsWith(".html"))) expect(files[`examples/html/${f}`], f).toBe(readFileSync(join(html, f), "utf8"));
    const next = join(repo, "apps", "demo-next", "app", "screens");
    for (const p of screens.flatMap((s) => s.pages)) {
      expect(files[`examples/next/${p.id}/page.tsx`], p.id).toBe(readFileSync(join(next, p.id, "page.tsx"), "utf8"));
    }
    for (const f of readdirSync(join(next, "_ui"))) expect(files[`examples/next/_ui/${f}`], f).toBe(readFileSync(join(next, "_ui", f), "utf8"));
    expect(files["examples/README.md"]).toContain("../adtrue-ui/");
  });

  it("the settings pattern keeps destructive actions in a danger zone", () => {
    const md = files["patterns/settings.md"];
    expect(section(md, "Structure")).toContain("at-card--danger");
    expect(md).toContain("MUST NOT put a destructive action inside the settings form or next to its save button");
    expect(md).toContain("MUST NOT run a destructive action without Confirm");
  });
  it("the launcher is the only floating button, and the assistant pattern says when to use it or the right panel", () => {
    expect(files["patterns/assistant.md"]).toContain("at-shell__panel");
    expect(files["patterns/assistant.md"]).toContain("at-chat__launcher");
    expect(files["components/back-to-top.md"]).toContain("at-chat__launcher");
  });
  it("assistant pattern covers streaming, tool calls, file output, proposals and the reader-position rule", () => {
    const md = files["patterns/assistant.md"];
    for (const w of ["data-state=\"streaming\"", "at-tool-call", "at-file-card", "at-proposal", "role=\"log\"", "bottom"]) expect(md, w).toContain(w);
  });

  it("charts in patterns teach percentage units instead of a scaled viewBox", () => {
    expect(files["patterns/dashboard.md"]).toMatch(/viewBox/);
    expect(files["patterns/dashboard.md"]).toMatch(/percent/i);
  });

  it("decision tree routes agent UI needs to the Agent kit and sign-in to auth-layout", () => {
    for (const w of ["chat", "composer", "tool-call", "file-card", "proposal", "auth-layout"]) expect(files["decision-tree.md"], w).toContain(w);
  });

  it("llms.txt lists patterns and examples and no longer promises them for later", () => {
    expect(files["llms.txt"]).not.toContain("later milestone");
    expect(files["llms.txt"]).toContain("patterns/");
    expect(files["llms.txt"]).toContain("examples/");
  });
});
