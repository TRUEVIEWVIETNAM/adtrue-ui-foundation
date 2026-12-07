// Which Tabler icons the AdTRUE UI system itself uses: the sprite must hold exactly these (spec 2026-12-03 icons).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

/** Folders whose files may reference #at-icon-<name> (markup, CSS, docs, guides, templates). */
const MARKUP_DIRS = ["packages/css/src", "packages/js/src", "packages/react/src", "packages/react/examples", "apps/demo-html", "apps/demo-next/app", "apps/docs/src", "guides", "tools/ai-gen/templates"];
/** Code folders where an icon may be passed as a plain string ("eye", status -> "info-circle"). */
const CODE_DIRS = ["packages/js/src", "packages/react/src", "packages/react/examples", "apps/demo-next/app"];
const SKIP = new Set(["node_modules", "dist", ".astro", ".next"]);
/** Generated docs pages copy guide/component content; reading the sources is enough. */
const SKIP_PATHS = ["apps/docs/src/content/docs/components", "apps/docs/src/content/docs/vi/components", "apps/docs/src/content/docs/screens", "apps/docs/src/content/docs/vi/screens", "apps/docs/src/content/docs/ui-patterns", "apps/docs/src/content/docs/vi/ui-patterns", "apps/docs/src/content/docs/scenarios", "apps/docs/src/content/docs/vi/scenarios"];
const TEXT = /\.(html|css|ts|tsx|astro|mdx?|php|gohtml|json|svg|js)$/;

function files(repo: string, dir: string): string[] {
  const abs = join(repo, dir);
  const out: string[] = [];
  const walk = (d: string) => {
    for (const e of readdirSync(d)) {
      if (SKIP.has(e)) continue;
      const p = join(d, e);
      if (SKIP_PATHS.some((s) => relative(repo, p).startsWith(s))) continue;
      if (statSync(p).isDirectory()) walk(p);
      else if (TEXT.test(e)) out.push(p);
    }
  };
  try {
    walk(abs);
  } catch {
    // folder absent in this checkout
  }
  return out;
}

/**
 * Sorted Tabler icon names the system uses:
 * - #at-icon-<name> anywhere in MARKUP_DIRS, or <Icon name="…"> / icon="…" / icon: "…" in code: any Tabler name;
 * - a plain string literal in CODE_DIRS equal to a name already in the sprite (icons passed through variables,
 *   e.g. status -> "info-circle"). Restricted to the sprite because ordinary words ("label", "click") are Tabler names too;
 *   comments, generated *.gen.ts files and name = "…" / name: "…" (form fields, component names) are skipped.
 */
export function systemIconNames(repo: string, tabler: ReadonlySet<string>, sprite: ReadonlySet<string>): string[] {
  const used = new Set<string>();
  for (const dir of MARKUP_DIRS) for (const f of files(repo, dir)) for (const m of readFileSync(f, "utf8").matchAll(/#at-icon-([a-z0-9-]+)/g)) if (tabler.has(m[1])) used.add(m[1]);
  for (const dir of CODE_DIRS) {
    for (const f of files(repo, dir).filter((x) => /\.tsx?$/.test(x) && !/\.gen\.ts$/.test(x))) {
      // Comments are words, not icons.
      const src = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
      for (const m of src.matchAll(/<Icon\b[^>]*?\bname=\{?\s*["'`]([a-z0-9-]+)["'`]/g)) if (tabler.has(m[1])) used.add(m[1]);
      for (const m of src.matchAll(/\bicon\s*[=:]\s*\{?\s*["'`]([a-z0-9]+(?:-[a-z0-9]+)*)["'`]/g)) if (tabler.has(m[1])) used.add(m[1]);
      // Plain literals, minus form field / component names (name = "message", name: "tag").
      const plain = src.replace(/<Icon\b[^>]*>/g, "").replace(/\bname\s*[=:]\s*["'`][^"'`]*["'`]/g, "");
      for (const m of plain.matchAll(/["'`]([a-z0-9]+(?:-[a-z0-9]+)*)["'`]/g)) if (sprite.has(m[1])) used.add(m[1]);
    }
  }
  return [...used].sort();
}
