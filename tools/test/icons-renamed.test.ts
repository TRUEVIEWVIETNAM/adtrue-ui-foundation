import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RENAMED_ICONS } from "../../packages/lint/src/icons";

const repo = join(__dirname, "..", "..");
const SKIP = new Set(["node_modules", "dist", "public", ".next", ".next-ui", ".serve", ".work", "test-results", "__screenshots__"]);
const ROOTS = ["packages/css/src", "packages/react/src", "packages/react/examples", "packages/js/src", "apps/demo-html/screens", "apps/demo-next/app", "tools/ai-gen/templates", "apps/docs/src", "evals"];

function* files(dir: string): Generator<string> {
  for (const f of readdirSync(dir)) {
    if (SKIP.has(f)) continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(html|tsx?|php|md|mdx|astro|css|json)$/.test(f)) yield p;
  }
}

describe("Tabler icon names everywhere", () => {
  it("no Material name is left in the repo", () => {
    const old = Object.keys(RENAMED_ICONS).filter((n) => n !== RENAMED_ICONS[n]);
    const alt = old.join("|");
    // Icon contexts only; a name ends at a quote or a non-name character (at-icon-menu-2 is the new name, not "menu").
    const re = new RegExp(`(?:at-icon-(?:${alt})(?![\\w-])|<Icon\\b[^>]*?\\bname=["'](?:${alt})["']|\\b(?:icon|kind)=\\{?["'](?:${alt})["']|\\bicon:\\s*["'](?:${alt})["']|'data-icon'\\s*=>\\s*'(?:${alt})'|data-icon="(?:${alt})")`);
    const hits: string[] = [];
    for (const r of ROOTS) for (const f of files(join(repo, r))) {
      const m = re.exec(readFileSync(f, "utf8"));
      if (m) hits.push(`${f.slice(repo.length + 1)}: ${m[0]}`);
    }
    expect(hits).toEqual([]);
  });

  it("migrate map points Font Awesome at Tabler names", () => {
    const map = JSON.parse(readFileSync(join(repo, "packages", "lint", "src", "migrate-map.json"), "utf8"));
    const names: string[] = JSON.parse(readFileSync(join(repo, "packages", "icons", "icons.json"), "utf8"));
    // A target outside the sprite is a Tabler name the project installs itself: its note must say so.
    for (const e of map.entries.filter((x: { kind: string; to: string | null }) => x.kind === "icon" && x.to)) {
      if (!names.includes(e.to)) expect(e.note, e.from).toMatch(/Tabler/);
    }
  });

  it("icons drawn by @adtrue/js exist in the sprite", () => {
    const names = new Set<string>(JSON.parse(readFileSync(join(repo, "packages", "icons", "icons.json"), "utf8")));
    const bad: string[] = [];
    for (const f of files(join(repo, "packages", "js", "src"))) {
      const text = readFileSync(f, "utf8");
      const used = [
        ...[...text.matchAll(/#at-icon-([\w-]+)/g)].map((m) => m[1]),
        ...[...text.matchAll(/\b(?:icon|iconButton)\([^)]*?["']([\w-]+)["']\)/g)].map((m) => m[1]),
      ];
      for (const n of used) if (!names.has(n)) bad.push(`${f.slice(repo.length + 1)}: ${n}`);
    }
    expect(bad).toEqual([]);
  });
});

