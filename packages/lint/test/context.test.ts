import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { projectContext } from "../src/context";

const project = (files: Record<string, string>) => {
  const dir = mkdtempSync(join(tmpdir(), "at-ctx-"));
  for (const [p, body] of Object.entries(files)) {
    mkdirSync(join(dir, p, ".."), { recursive: true });
    writeFileSync(join(dir, p), body);
  }
  return dir;
};

describe("projectContext", () => {
  it("a Tailwind v4 project with its own @utility classes (like the Hub)", () => {
    const ctx = projectContext(project({ "web/input.css": '@import "tailwindcss";\n@utility card { border-radius: 8px; }\n@utility card-title {\n  font-weight: 600;\n}\n' }));
    expect(ctx).toEqual({ tailwind: true, adtrueTailwind: false, projectUtilities: ["card", "card-title"], classHelpers: [] });
  });
  it("a project on the AdTRUE Tailwind theme", () => {
    const ctx = projectContext(project({ "app/globals.css": "@import 'tailwindcss';\n@import \"@adtrue/tokens/tailwind.css\";\n" }));
    expect(ctx.tailwind).toBe(true);
    expect(ctx.adtrueTailwind).toBe(true);
  });
  it("Tailwind v3 (@tailwind directives) or a tailwind.config file", () => {
    expect(projectContext(project({ "src/main.css": "@tailwind base;\n@tailwind utilities;\n" })).tailwind).toBe(true);
    expect(projectContext(project({ "tailwind.config.js": "module.exports = {};\n" })).tailwind).toBe(true);
  });
  it("a Drupal theme with plain CSS is not Tailwind; node_modules and vendored dists are ignored", () => {
    const ctx = projectContext(project({ "theme/css/style.css": ".region { margin: 0; }\n", "node_modules/x/tw.css": '@import "tailwindcss";\n', "vendor/adtrue-ui-1.5.1/tailwind.css": '@import "./tokens.css";\n' }));
    expect(ctx).toEqual({ tailwind: false, adtrueTailwind: false, projectUtilities: [], classHelpers: [] });
  });
});
