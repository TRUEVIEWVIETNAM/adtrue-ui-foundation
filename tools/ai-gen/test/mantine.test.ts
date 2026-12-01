import { describe, expect, it } from "vitest";
import { join } from "node:path";
import { generateAi, loadInputs } from "../src/generate";

const repo = join(__dirname, "..", "..", "..");
const input = loadInputs(repo);
const files = generateAi(input);
/** Components added in the Mantine-style 1.0 (spec 2026-12-01 §3). */
const NEW = ["number-input", "password-input", "pin-input", "tags-input", "chip", "range-slider", "date-time-picker", "month-picker", "fieldset", "accordion", "indicator", "theme-icon", "ring-progress", "kbd", "spoiler", "hover-card", "loading-overlay", "notification"];

describe("Mantine reference in AI docs", () => {
  it("llms.txt and rules.md credit Mantine and say to use only AdTRUE classes", () => {
    for (const f of ["llms.txt", "rules.md"]) {
      expect(files[f], f).toContain("https://mantine.dev");
      expect(files[f], f).toMatch(/never Mantine's/);
    }
  });

  it("decision tree names every new component", () => {
    for (const n of NEW) expect(files["decision-tree.md"], n).toContain(`components/${n}.md`);
  });

  it("component docs link their Mantine reference", () => {
    expect(files["components/button.md"]).toContain("https://mantine.dev/core/button/");
    expect(files["components/combobox.md"]).toContain("https://mantine.dev/core/autocomplete/");
    for (const n of NEW) {
      const meta = input.components.find((c) => c.name === n)!;
      expect(meta.mantine, n).toBeTruthy();
      expect(files[`components/${n}.md`], n).toContain("https://mantine.dev/");
    }
  });
});

describe("final review: JS attribute named in the docs", () => {
  it("every component's data-at-<behavior> appears in its own examples", () => {
    for (const c of input.components.filter((x) => x.behavior)) {
      const all = Object.values(input.examples[c.name]).join("\n");
      expect(all, c.name).toContain(`data-at-${c.behavior}`);
    }
  });
});
