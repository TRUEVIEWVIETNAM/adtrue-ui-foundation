import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { scanFile, type Finding } from "./scan";

const EXTENSIONS = [".css", ".scss", ".html", ".htm", ".tpl.php", ".php", ".blade.php", ".tmpl", ".gohtml", ".jsx", ".tsx"];
const SKIP_DIRS = new Set(["node_modules", "vendor", "dist", ".git"]);

/** A vendored AdTRUE UI dist folder (not the project's own code). */
const isVendoredDist = (dir: string) =>
  existsSync(join(dir, "adtrue.css")) && existsSync(join(dir, "fonts")) && existsSync(join(dir, "icons", "sprite.svg"));

function* walk(path: string, isRoot = true): Generator<string> {
  const st = statSync(path);
  if (st.isFile()) {
    if (EXTENSIONS.some((e) => path.toLowerCase().endsWith(e))) yield path;
    return;
  }
  if (!isRoot && isVendoredDist(path)) {
    process.stderr.write(`adtrue-ui check: skipping vendored dist ${relative(process.cwd(), path) || path}\n`);
    return;
  }
  for (const entry of readdirSync(path)) {
    if (SKIP_DIRS.has(entry)) continue;
    yield* walk(join(path, entry), false);
  }
}

function main(argv: string[]): number {
  const [cmd, ...rest] = argv;
  if (cmd !== "check" || rest.length === 0) {
    process.stderr.write("usage: adtrue-ui check <path...> [--format text|json]\n");
    return 2;
  }
  let format = "text";
  const paths: string[] = [];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--format") format = rest[++i] ?? "text";
    else if (rest[i].startsWith("--format=")) format = rest[i].slice("--format=".length);
    else paths.push(rest[i]);
  }
  const missing = paths.filter((p) => !existsSync(p));
  if (missing.length) {
    process.stderr.write(`adtrue-ui check: path not found: ${missing.join(", ")}\nusage: adtrue-ui check <path...> [--format text|json]\n`);
    return 2;
  }
  const findings: Finding[] = [];
  for (const p of paths) {
    for (const file of walk(p)) findings.push(...scanFile(relative(process.cwd(), file) || file, readFileSync(file, "utf8")));
  }
  const errors = findings.filter((f) => f.level === "error").length;
  if (format === "json") {
    process.stdout.write(JSON.stringify(findings, null, 2) + "\n");
  } else {
    for (const f of findings) {
      process.stdout.write(`${f.file}:${f.line}:${f.column}  ${f.level}  ${f.ruleId}  ${f.message}\n    fix: ${f.fix}\n`);
    }
    process.stderr.write(`adtrue-ui check: ${errors} error(s), ${findings.length - errors} warning(s)\n`);
  }
  return errors > 0 ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
