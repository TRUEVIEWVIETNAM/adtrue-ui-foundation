// What kind of project `adtrue-ui check --migrate` runs in, read from its stylesheets: Tailwind or not, on the
// AdTRUE Tailwind theme or not, and the project's own @utility classes (spec 2026-12-04-migrate-context).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export interface MigrateContext {
  /** The project builds with Tailwind (@import "tailwindcss", @tailwind, @utility or a tailwind.config file). */
  tailwind: boolean;
  /** Its CSS imports the AdTRUE Tailwind theme (@adtrue/tokens/tailwind.css or @adtrue/ui/tailwind.css). */
  adtrueTailwind: boolean;
  /** Names declared with @utility <name> in the project's CSS. */
  projectUtilities: string[];
}

const SKIP = new Set(["node_modules", "dist", "vendor", ".git", ".next", "build", "coverage"]);
const STYLE = /\.(css|scss|pcss)$/i;
const MAX_DEPTH = 6;

export function projectContext(root: string): MigrateContext {
  const ctx: MigrateContext = { tailwind: false, adtrueTailwind: false, projectUtilities: [] };
  const utilities = new Set<string>();
  const walk = (dir: string, depth: number) => {
    if (depth > MAX_DEPTH) return;
    let entries: string[];
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of entries) {
      // Vendored AdTRUE UI dists (adtrue-ui-<version>) carry our own tailwind.css: not the project's.
      if (SKIP.has(name) || name.startsWith("adtrue-ui-") || name.startsWith(".")) continue;
      const p = join(dir, name);
      let isDir: boolean;
      try {
        isDir = statSync(p).isDirectory();
      } catch {
        continue;
      }
      if (isDir) {
        walk(p, depth + 1);
        continue;
      }
      if (/^tailwind\.config\.(js|cjs|mjs|ts)$/.test(name)) ctx.tailwind = true;
      if (!STYLE.test(name)) continue;
      const css = readFileSync(p, "utf8");
      if (/@import\s+["']tailwindcss["']|@tailwind\s+(base|components|utilities)\b|@utility\s/.test(css)) ctx.tailwind = true;
      if (/@import\s+["'][^"']*@adtrue\/(?:tokens|ui)\/tailwind\.css["']/.test(css)) ctx.adtrueTailwind = true;
      for (const m of css.matchAll(/@utility\s+([A-Za-z][\w-]*)/g)) utilities.add(m[1]);
    }
  };
  walk(root, 0);
  ctx.projectUtilities = [...utilities].sort();
  return ctx;
}
