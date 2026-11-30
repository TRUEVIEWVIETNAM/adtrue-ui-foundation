import { describe, expect, it } from "vitest";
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
