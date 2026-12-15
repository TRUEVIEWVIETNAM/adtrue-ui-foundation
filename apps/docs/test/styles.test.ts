import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { components } from "@adtrue/css/registry";

const src = join(__dirname, "..", "src");
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(join(dir, d.name)) : [join(dir, d.name)]));

describe("docs styles never reuse a component's class names", () => {
  it("no class of the docs' own CSS is a component root or its BEM child (the docs' .at-swatch hid the swatch picker)", () => {
    const roots = components.map((c) => c.root.replace(/^\./, ""));
    const css = files(src).filter((f) => /\.(css|astro)$/.test(f));
    const clashes: string[] = [];
    for (const f of css) {
      const text = readFileSync(f, "utf8");
      const styles = f.endsWith(".css") ? text : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
      // Each selector of each rule; a component class scoped inside a docs wrapper (.at-doc-demo .at-auth) is a
      // deliberate override of the demo, not a clash.
      const selectors = [...styles.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{/g)].flatMap((m) => m[1].split(","));
      for (const sel of selectors) {
        if (/^\s*\.at-doc[a-z-]*\s/.test(sel) || sel.trim().startsWith("@")) continue;
        for (const m of sel.matchAll(/\.(at-[a-z0-9_-]+)/g)) {
          const cls = m[1];
          if (cls.startsWith("at-doc")) continue;
          if (roots.some((r) => cls === r || cls.startsWith(`${r}__`) || cls.startsWith(`${r}--`))) clashes.push(`${f.slice(src.length + 1)}: .${cls}`);
        }
      }
    }
    expect([...new Set(clashes)]).toEqual([]);
  });
});
