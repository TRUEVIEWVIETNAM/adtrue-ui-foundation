import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { components } from "../../packages/css/src/registry";

// Spec 2026-12-18-own-components-review-design.md §3.3: nothing in the repo still builds with a deprecated component.
const repo = join(__dirname, "..", "..");
const roots = ["apps/demo-html/screens", "apps/demo-next/app", "guides", "packages/css/src/components", "tools/ai-gen/templates"];
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (n === "node_modules" || n === ".next") return [];
    return statSync(p).isDirectory() ? files(p) : /\.(html|tsx?|md)$/.test(n) ? [p] : [];
  });
const reactName = (name: string) => name.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");

describe("deprecated components are not used", () => {
  for (const c of components.filter((x) => x.deprecatedComponent)) {
    it(c.name, () => {
      const own = join(repo, "packages", "css", "src", "components", c.name);
      const used = roots
        .flatMap((r) => files(join(repo, r)))
        .filter((f) => !f.startsWith(own + "/") && !f.endsWith(".gen.ts")) // generated copies of every component example
        .filter((f) => {
          const s = readFileSync(f, "utf8");
          return new RegExp(`\\b${c.root}\\b`).test(s) || new RegExp(`\\b${reactName(c.name)}\\b`).test(s);
        })
        .map((f) => relative(repo, f));
      expect(used).toEqual([]);
    });
  }
});
