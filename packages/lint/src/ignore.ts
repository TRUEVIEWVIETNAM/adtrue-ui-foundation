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

/**
 * Which project paths `check` skips: the defaults, the lines of `<cwd>/.adtrue-uiignore` (blank lines and `#` comments
 * ignored) and every `--ignore` value. Like .gitignore, a pattern without `/` matches any one segment; one with `/`
 * (leading or inside, as in `/build` or `src/legacy`) matches the path relative to cwd; a trailing `/` matches folders only.
 */
export function loadIgnore(cwd: string, extra: string[]): (relPath: string, isDir: boolean) => boolean {
  const file = join(cwd, ".adtrue-uiignore");
  const lines = existsSync(file) ? readFileSync(file, "utf8").split(/\r?\n/) : [];
  const patterns = [...DEFAULTS, ...lines, ...extra]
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
