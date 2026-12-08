import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { generateAi, loadInputs } from "../src/generate";

const repo = join(__dirname, "..", "..", "..");
const input = loadInputs(repo);
const files = generateAi(input);
const json = JSON.parse(files["components.json"]);

describe("React in the AI files", () => {
  it("every component md has React code from basic.tsx", () => {
    for (const c of input.components) {
      const tsx = readFileSync(join(repo, "packages", "react", "examples", c.name, "basic.tsx"), "utf8").trim();
      const md = files[`components/${c.name}.md`];
      expect(md, c.name).toContain("## React");
      expect(md, c.name).toContain("```tsx\n" + tsx + "\n```");
      expect(md, c.name).not.toContain("Available in M3");
    }
  });

  it("components.json react props include Button.variant with its union type", () => {
    const button = json.components.button.react;
    expect(button.import).toBe("@adtrue/react");
    expect(button.components).toContain("Button");
    expect(button.client).toBe(false);
    const variant = button.props.find((p: { name: string }) => p.name === "variant");
    expect(variant.required).toBe(false);
    expect(variant.type).toMatch(/"filled"/);
    expect(variant.type).toMatch(/"subtle"/);
    expect(json.components["date-picker"].react.client).toBe(true);
    expect(json.components["date-picker"].react.props.find((p: { name: string }) => p.name === "id").required).toBe(true);
  });

  it("every component lists its exported React components", () => {
    for (const c of input.components) expect(json.components[c.name].react.components.length, c.name).toBeGreaterThan(0);
  });

  it("generated files never contain machine paths (type names are portable)", () => {
    for (const [name, body] of Object.entries(files)) {
      expect(body, name).not.toContain('import("');
      expect(body, name).not.toMatch(/\/Users\/|\/home\/|node_modules/);
    }
  });

  it("rules.md has React section with sprite/basePath note", () => {
    const rules = files["rules.md"];
    expect(rules).toContain("## React / Next.js");
    expect(rules).toContain("ADTRUE_UI_BASE");
    expect(rules).toContain("data-at-sprite");
    expect(rules).toContain("basePath");
    expect(rules).toContain("optimizePackageImports");
    expect(rules).toMatch(/MUST NOT call `AdtrueUI\.init`/);
  });

  it("client components without a behavior do not mention an unknown behavior", () => {
    for (const [name, body] of Object.entries(files)) if (name.startsWith("components/")) expect(body, name).not.toContain("attaches the `?` behavior");
  });

  it("React examples that use a docs helper ship the helper's source", () => {
    for (const [name, body] of Object.entries(files)) {
      if (!name.startsWith("components/")) continue;
      for (const m of body.matchAll(/import \{([^}]+)\} from "\.\.\/_shared\/[\w-]+"/g)) {
        for (const helper of m[1].split(",").map((x) => x.trim()).filter(Boolean)) {
          expect(body, `${name}: ${helper}`).toMatch(new RegExp(`export (function|const) ${helper}\\b`));
        }
      }
    }
  });

  it("includes client companion components (TopbarAccount under topbar, InputAction under input) while keeping the root server flag", () => {
    expect(json.components.topbar.react.components).toContain("TopbarAccount");
    expect(json.components.topbar.react.client).toBe(false);
    expect(json.components.topbar.react.companions?.[0]).toMatchObject({ name: "TopbarAccount", client: true });
    expect(json.components.topbar.react.companions?.[0].props.map((p: { name: string }) => p.name)).toEqual(
      expect.arrayContaining(["label", "name", "email", "initials", "open", "onOpenChange"]),
    );
    expect(files["components/topbar.md"]).toContain("TopbarAccount");
    expect(files["components/topbar.md"]).toContain("Props of `TopbarAccount`");
    expect(json.components.input.react.components).toContain("InputAction");
    expect(files["components/input.md"]).toContain("Props of `InputAction`");
    expect(files["components/input.md"]).toContain("| `copy` |");
    expect(files["components/input.md"]).toContain("| `reveal` |");
  });
});
