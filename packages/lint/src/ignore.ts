import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Skipped unless a path names them directly: minified bundles and Drupal's vendored libraries. */
const DEFAULTS = ["*.min.css", "*.min.js", "libraries/"];

/** One glob segment or path to a RegExp: `**` spans folders, `*` stays in one, `?` is one character. */
function toRegExp(glob: string): RegExp {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      i++;
      if (glob[i + 1] === "/") {
        i++;
        re += "(?:.*/)?";
      } else re += ".*";
    } else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}

/** Lines of `<cwd>/.adtrue-uiignore`, split at the `[legacy]` header: before it ignore patterns, after it legacy-theme globs. */
/** The sections of .adtrue-uiignore: patterns before any header, then under [legacy] and [foreign] (in any order). */
function ignoreFile(cwd: string): { ignore: string[]; legacy: string[]; foreign: string[] } {
  const file = join(cwd, ".adtrue-uiignore");
  const lines = existsSync(file) ? readFileSync(file, "utf8").split(/\r?\n/) : [];
  const out = { ignore: [] as string[], legacy: [] as string[], foreign: [] as string[] };
  let section: keyof typeof out = "ignore";
  for (const l of lines) {
    const h = /^\s*\[(\w+)\]\s*$/.exec(l);
    if (h) {
      const name = h[1].toLowerCase();
      section = name === "legacy" || name === "foreign" ? name : "ignore";
      continue;
    }
    out[section].push(l);
  }
  return out;
}

/** A path matcher for .gitignore-style patterns (blank lines and `#` comments dropped). */
function matcher(lines: string[]): (relPath: string, isDir: boolean) => boolean {
  const patterns = lines
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .map((p) => {
      const dirOnly = p.endsWith("/");
      const body = p.replace(/^\/|\/$/g, "");
      return { dirOnly, anchored: p.startsWith("/") || body.includes("/"), re: toRegExp(body) };
    });
  return (relPath, isDir) => {
    const path = relPath.split("\\").join("/").replace(/^\.\//, "");
    return patterns.some((p) => {
      if (p.dirOnly && !isDir) return false;
      if (p.anchored) return p.re.test(path);
      const name = path.slice(path.lastIndexOf("/") + 1);
      return p.re.test(name);
    });
  };
}

/**
 * Which project paths `check` skips: the defaults, the lines of `<cwd>/.adtrue-uiignore` (blank lines and `#` comments
 * ignored) and every `--ignore` value. Like .gitignore, a pattern without `/` matches any one segment; one with `/`
 * (leading or inside, as in `/build` or `src/legacy`) matches the path relative to cwd; a trailing `/` matches folders only.
 * Lines after a `[legacy]` header are not skipped: they mark legacy-theme files (see loadLegacy).
 */
export function loadIgnore(cwd: string, extra: string[]): (relPath: string, isDir: boolean) => boolean {
  return matcher([...DEFAULTS, ...ignoreFile(cwd).ignore, ...extra]);
}

/**
 * Files kept only for the old theme while pages move (Drupal's fallback theme): the globs under `[legacy]` in
 * `.adtrue-uiignore`. `check --migrate` counts their findings apart; `check` skips them.
 */
/** A file matches when its path does, or a folder above it does (so "adminlte/" works as in .gitignore). */
function fileMatcher(lines: string[]): (relPath: string) => boolean {
  const match = matcher(lines);
  return (relPath) => {
    const parts = relPath.split("\\").join("/").replace(/^\.\//, "").split("/");
    if (match(parts.join("/"), false)) return true;
    for (let i = 1; i < parts.length; i++) if (match(parts.slice(0, i).join("/"), true)) return true;
    return false;
  };
}

export function loadLegacy(cwd: string): (relPath: string) => boolean {
  return fileMatcher(ignoreFile(cwd).legacy);
}

/** Files under [foreign]: built on another design system on purpose; skipped by check, counted apart by --migrate. */
export function loadForeign(cwd: string): (relPath: string) => boolean {
  return fileMatcher(ignoreFile(cwd).foreign);
}

/** `adtrue-ui: legacy-theme` in a comment within the first 20 lines marks a legacy-theme file. */
export const LEGACY_MARK = /adtrue-ui:\s*legacy-theme\b/;
export const hasLegacyMark = (text: string) => LEGACY_MARK.test(text.split("\n", 20).join("\n"));
