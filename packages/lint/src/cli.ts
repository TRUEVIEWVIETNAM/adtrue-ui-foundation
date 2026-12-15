import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { hasLegacyMark, loadForeign, loadIgnore, loadLegacy } from "./ignore";
import { init, type InitTarget } from "./init";
import { legacyFindings } from "./migrate";
import { applyIgnoreComments, legacyBlocks, splitLegacyBlocks } from "./ignore-comments";
import { scopeAt } from "./scope";
import { isLibraryName } from "./vendor";
import { tailwindFindings } from "./tailwind";
import { markupOf } from "./template-literal";
import { projectContext } from "./context";
import { scanFile, type Finding } from "./scan";
import { runOutdated, runUpgrade } from "./upgrade-cli";
import { runIconsBuild } from "./icons-build";
import { runFix } from "./fix-tokens";

// .ts / .js / .mjs / .cjs / .mts / .cts: only HTML in template literals is checked (see template-literal.ts).
const EXTENSIONS = [".css", ".scss", ".html", ".htm", ".tpl.php", ".php", ".inc", ".module", ".install", ".theme", ".blade.php", ".tmpl", ".gohtml", ".jsx", ".tsx", ".ts", ".js", ".mjs", ".cjs", ".mts", ".cts"];
const SKIP_DIRS = new Set(["node_modules", "vendor", "dist", ".git"]);

/** A vendored AdTRUE UI dist folder (not the project's own code). */
const isVendoredDist = (dir: string) =>
  existsSync(join(dir, "adtrue.css")) && existsSync(join(dir, "fonts")) && existsSync(join(dir, "icons", "sprite.svg"));

/** A vendored library: a stylesheet or script whose first 1 KB holds a license header (`/*!`, `@license`, `@preserve`). */
function hasLicenseHeader(path: string): boolean {
  if (!/\.(?:css|js|mjs|cjs)$/i.test(path)) return false;
  const fd = openSync(path, "r");
  try {
    const buf = Buffer.alloc(1024);
    const n = readSync(fd, buf, 0, 1024, 0);
    return /\/\*!|@license|@preserve/.test(buf.subarray(0, n).toString("utf8"));
  } finally {
    closeSync(fd);
  }
}

/** Vendor files skipped by their license header in this run (printed at the end). */
let vendorSkipped = 0;

function* walk(path: string, ignored: (relPath: string, isDir: boolean) => boolean, isRoot = true): Generator<string> {
  const st = statSync(path);
  // A path named on the command line is always checked; patterns only prune what the walk finds.
  if (!isRoot && ignored(relative(process.cwd(), path), st.isDirectory())) return;
  if (st.isFile()) {
    if (!EXTENSIONS.some((e) => path.toLowerCase().endsWith(e))) return;
    if (!isRoot && (hasLicenseHeader(path) || isLibraryName(path))) {
      vendorSkipped++;
      return;
    }
    yield path;
    return;
  }
  if (!isRoot && isVendoredDist(path)) {
    process.stderr.write(`adtrue-ui check: skipping vendored dist ${relative(process.cwd(), path) || path}\n`);
    return;
  }
  for (const entry of readdirSync(path)) {
    if (SKIP_DIRS.has(entry)) continue;
    yield* walk(join(path, entry), ignored, false);
  }
}

const USAGE =
  "usage: adtrue-ui check <path...> [--format text|json] [--migrate] [--ignore <glob>]\n       adtrue-ui init [--ai-dir <path>] [--only agents,claude,cursor]\n       adtrue-ui outdated [--format text|json]\n       adtrue-ui upgrade [--to <version>] [--no-install]\n       adtrue-ui icons build (--names a,b,c | --scan <path...>) --out <file.svg>\n       adtrue-ui fix --tokens <path...> [--write]\n";

/** ai/ shipped next to this CLI: release zip (bin/../ai), package (dist/../ai), or the repo while developing. */
function shippedAiDir(): string | undefined {
  const here = dirname(fileURLToPath(import.meta.url));
  return [join(here, "..", "ai"), join(here, "..", "..", "..", "ai")].find((d) => existsSync(join(d, "consumer", "AGENTS.md")));
}

/** How a project runs a package binary, by its lockfile (pnpm when there is none, as upgrade does). */
function execCommand(cwd: string): string {
  if (existsSync(join(cwd, "package-lock.json"))) return "npm exec --no -- adtrue-ui";
  if (existsSync(join(cwd, "yarn.lock"))) return "yarn adtrue-ui";
  return "pnpm exec adtrue-ui";
}

function runInit(rest: string[]): number {
  let aiDir: string | undefined;
  let targets: InitTarget[] = ["agents", "claude", "cursor"];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--ai-dir") aiDir = rest[++i];
    else if (rest[i] === "--only") targets = (rest[++i] ?? "").split(",").filter(Boolean) as InitTarget[];
    else {
      process.stderr.write(`adtrue-ui init: unknown argument ${rest[i]}\n${USAGE}`);
      return 2;
    }
  }
  const bad = targets.filter((t) => !["agents", "claude", "cursor"].includes(t));
  const shipped = shippedAiDir();
  if (bad.length || !shipped) {
    process.stderr.write(bad.length ? `adtrue-ui init: unknown target ${bad.join(", ")}\n${USAGE}` : "adtrue-ui init: the ai/ folder is missing next to this CLI\n");
    return 2;
  }
  const cwd = process.cwd();
  // Installed as a package (@adtrue/lint, or the all-in-one @adtrue/ui): point at the stable
  // node_modules/@adtrue/<pkg> path, not pnpm's versioned real path.
  const lint = existsSync(join(cwd, "node_modules", "@adtrue", "lint", "ai", "consumer"));
  const ui = !lint && existsSync(join(cwd, "node_modules", "@adtrue", "ui", "ai", "consumer"));
  const defaultAi = lint ? "node_modules/@adtrue/lint/ai" : ui ? "node_modules/@adtrue/ui/ai" : relative(cwd, resolve(shipped)) || ".";
  const cli = relative(cwd, fileURLToPath(import.meta.url)).split("\\").join("/");
  const cliCmd = lint ? "pnpm exec adtrue-ui" : ui ? execCommand(cwd) : `node ${cli}`;
  const r = init({ cwd, aiDir: aiDir ?? defaultAi, kitDir: join(shipped, "consumer"), cliCmd, targets });
  for (const f of r.written) process.stdout.write(`written  ${f}\n`);
  for (const f of r.updated) process.stdout.write(`updated  ${f}\n`);
  return 0;
}

function main(argv: string[]): number {
  const [cmd, ...rest] = argv;
  if (cmd === "init") return runInit(rest);
  if (cmd === "icons") return runIconsBuild(rest, process.cwd());
  if (cmd === "fix") return runFix(rest, process.cwd());
  if (cmd !== "check" || rest.length === 0) {
    process.stderr.write(USAGE);
    return 2;
  }
  let format = "text";
  let migrate = false;
  const paths: string[] = [];
  const ignore: string[] = [];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--migrate") migrate = true;
    else if (rest[i] === "--ignore") ignore.push(rest[++i] ?? "");
    else if (rest[i].startsWith("--ignore=")) ignore.push(rest[i].slice("--ignore=".length));
    else if (rest[i] === "--format") format = rest[++i] ?? "text";
    else if (rest[i].startsWith("--format=")) format = rest[i].slice("--format=".length);
    else paths.push(rest[i]);
  }
  const missing = paths.filter((p) => !existsSync(p));
  if (missing.length) {
    process.stderr.write(`adtrue-ui check: path not found: ${missing.join(", ")}\nusage: adtrue-ui check <path...> [--format text|json] [--migrate] [--ignore <glob>]\n`);
    return 2;
  }
  const findings: Finding[] = [];
  // --migrate: what kind of project this is (Tailwind? on the AdTRUE theme?) decides labels and advice.
  const ctx = migrate ? projectContext(process.cwd()) : undefined;
  const ignored = loadIgnore(process.cwd(), ignore);
  const legacyGlob = loadLegacy(process.cwd());
  const foreignGlob = loadForeign(process.cwd());
  const foreign = { files: 0, findings: 0 };
  let files = 0;
  let clean = 0;
  // Legacy-theme files (marked in the file or under [legacy] in .adtrue-uiignore): counted apart, never errors.
  const legacyTheme = { files: 0, blocks: 0, findings: 0 };
  const perFile = new Map<string, number>();
  for (const p of paths) {
    for (const file of walk(p, ignored)) {
      const name = relative(process.cwd(), file) || file;
      const text = readFileSync(file, "utf8");
      if (foreignGlob(name)) {
        if (migrate) {
          foreign.files++;
          foreign.findings += scanFile(name, text).length + legacyFindings(name, /\.(?:js|mjs|cjs|ts)$/i.test(name) ? text : markupOf(name, text), ctx).length;
        }
        continue;
      }
            if (legacyGlob(name) || hasLegacyMark(text)) {
        if (migrate) {
          const markup = markupOf(name, text);
          const legacySource = /\.(?:js|mjs|cjs|ts)$/i.test(name) ? text : markup;
          legacyTheme.files++;
          legacyTheme.findings += scanFile(name, text).length + applyIgnoreComments(text, [...legacyFindings(name, legacySource, ctx), ...tailwindFindings(name, markup, ctx)]).length;
        }
        continue;
      }
      const scanned = scanFile(name, text);
      if (!migrate) findings.push(...scanned);
      if (migrate) {
        const markup = markupOf(name, text);
        // Scripts: legacy classes hide in jQuery HTML strings and addClass / classList calls, not only template literals.
        const legacySource = /\.(?:js|mjs|cjs|ts)$/i.test(name) ? text : markup;
        // Code between adtrue-ui: legacy-start / legacy-end serves the old theme only: counted apart, like [legacy] files.
        const split = splitLegacyBlocks(text, [...scanned, ...applyIgnoreComments(text, [...legacyFindings(name, legacySource, ctx), ...tailwindFindings(name, markup, ctx)])]);
        legacyTheme.blocks += legacyBlocks(text).length;
        legacyTheme.findings += split.legacy.length;
        // The function each finding sits in: old branches and unrouted forms show up by name.
        if (!/\.(?:css|scss|html?)$/i.test(name)) for (const f of split.kept) f.scope = scopeAt(text, f.line);
        findings.push(...split.kept.filter((f) => scanned.includes(f)));
        const legacy = split.kept.filter((f) => !scanned.includes(f));
        findings.push(...legacy);
        if (split.kept.length) perFile.set(name, split.kept.length);
        files++;
        // AT-MIGRATE-03 warnings (classes the check cannot read) are listed, but the file counts as migrated.
        if (!legacy.some((f) => f.level === "error")) clean++;
      }
    }
  }
  const errors = findings.filter((f) => f.level === "error").length;
  const progress = () =>
    `adtrue-ui check --migrate: ${clean}/${files} files clean (${files ? Math.round((clean / files) * 100) : 100}%)\n` +
    (foreign.files ? `adtrue-ui check --migrate: foreign design system: ${foreign.files} files, ${foreign.findings} findings (not counted)\n` : "") +
        (legacyTheme.files || legacyTheme.blocks ? `adtrue-ui check --migrate: legacy theme: ${legacyTheme.files} files, ${legacyTheme.blocks ? `${legacyTheme.blocks} blocks, ` : ""}${legacyTheme.findings} findings (not counted)\n` : "");
  if (format === "json") {
    process.stdout.write(JSON.stringify(migrate ? { findings, progress: { files, clean, ...(legacyTheme.files || legacyTheme.blocks ? { legacyTheme } : {}), ...(foreign.files ? { foreign } : {}) } } : findings, null, 2) + "\n");
    if (migrate) process.stderr.write(progress());
    if (vendorSkipped) process.stderr.write(`adtrue-ui check: skipped ${vendorSkipped} vendor file(s) (license header or library name)\n`);
  } else {
    for (const f of findings) {
      process.stdout.write(`${f.file}:${f.line}:${f.column}  ${f.level}  ${f.ruleId}  ${f.message}\n    fix: ${f.fix}\n`);
    }
    process.stderr.write(`adtrue-ui check: ${errors} error(s), ${findings.length - errors} warning(s)\n`);
    if (vendorSkipped) process.stderr.write(`adtrue-ui check: skipped ${vendorSkipped} vendor file(s) (license header or library name)\n`);
    if (migrate) process.stderr.write(progress() + heavyFiles(perFile));
  }
  return errors > 0 ? 1 : 0;
}

const [command, ...args] = process.argv.slice(2);
if (command === "outdated") runOutdated(args, process.cwd()).then((c) => (process.exitCode = c));
else if (command === "upgrade") runUpgrade(args, process.cwd()).then((c) => (process.exitCode = c));
else process.exitCode = main(process.argv.slice(2));

/** The files holding most findings (at most 5); a file with 100 or more is often a library nobody loads. */
function heavyFiles(perFile: Map<string, number>): string {
  if (perFile.size < 2) return "";
  const top = [...perFile].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const width = String(top[0][1]).length;
  return (
    "adtrue-ui check --migrate: most findings:\n" +
    top.map(([file, n]) => `  ${String(n).padStart(width)}  ${file}${n >= 100 ? "  (if this is a library or no longer loaded, add it to .adtrue-uiignore or delete it)" : ""}\n`).join("")
  );
}
