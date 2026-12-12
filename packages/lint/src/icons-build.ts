import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { buildSprite } from "../../icons/scripts/sprite";
import { filesUnder } from "./files";
import { legacyFindings } from "./migrate";

export const ICONS_USAGE = "usage: adtrue-ui icons build (--names a,b,c | --scan <path...>) --out <file.svg>\n";

/** The Tabler Icons outline folder installed in the project (node_modules/@tabler/icons, looked up from cwd). */
export function tablerOutlineDir(cwd: string): string | undefined {
  for (let dir = resolve(cwd); ; dir = dirname(dir)) {
    const outline = join(dir, "node_modules", "@tabler", "icons", "icons", "outline");
    if (existsSync(outline)) return outline;
    if (dirname(dir) === dir) return undefined;
  }
}

const SCANNED = /\.(?:html?|php|inc|module|theme|tmpl|gohtml|jsx|tsx|js|mjs|cjs|ts|vue|svelte|twig)$/i;

/** Icon names a project uses: sprite references (#at-icon-<name>) and the Tabler names AT-MIGRATE-01 gives for legacy icons. */
export function scanIconNames(paths: string[]): string[] {
  const names = new Set<string>();
  for (const file of filesUnder(paths, (p) => SCANNED.test(p))) {
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(/#at-icon-([a-z0-9]+(?:-[a-z0-9]+)*)/g)) names.add(m[1]);
    for (const f of legacyFindings(file, text)) {
      const m = /Use the at-icon "([a-z0-9-]+)"/.exec(f.fix);
      if (m) names.add(m[1]);
    }
  }
  return [...names].sort();
}

/** `adtrue-ui icons build`: a project sprite from the Tabler Icons the project installed. */
export function runIconsBuild(args: string[], cwd: string): number {
  const [sub, ...rest] = args;
  let names: string[] | undefined;
  const scan: string[] = [];
  let out: string | undefined;
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--names") names = (rest[++i] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    else if (rest[i] === "--out") out = rest[++i];
    else if (rest[i] === "--scan") {
      while (rest[i + 1] && !rest[i + 1].startsWith("--")) scan.push(rest[++i]);
    } else {
      process.stderr.write(`adtrue-ui icons: unknown argument ${rest[i]}\n${ICONS_USAGE}`);
      return 2;
    }
  }
  if (sub !== "build" || !out || (!names && !scan.length)) {
    process.stderr.write(ICONS_USAGE);
    return 2;
  }
  if (/(?:^|[\\/])sprite\.svg$/i.test(out)) {
    process.stderr.write("adtrue-ui icons build: sprite.svg is the AdTRUE sprite's name; give the project sprite another name (e.g. project-icons.svg)\n");
    return 2;
  }
  const source = tablerOutlineDir(cwd);
  if (!source) {
    process.stderr.write("adtrue-ui icons build: Tabler Icons is not installed in this project. Install it first: npm i -D @tabler/icons (or pnpm add -D @tabler/icons)\n");
    return 1;
  }
  const missingPaths = scan.filter((p) => !existsSync(resolve(cwd, p)));
  if (missingPaths.length) {
    process.stderr.write(`adtrue-ui icons build: path not found: ${missingPaths.join(", ")}\n`);
    return 2;
  }
  const known = (n: string) => existsSync(join(source, `${n}.svg`));
  // A name given with --names must exist. A name found by --scan may be a typo or a project's own icon:
  // it is reported and the sprite is built from the rest.
  const unknown = (names ?? []).filter((n) => !known(n));
  if (unknown.length) {
    process.stderr.write(`adtrue-ui icons build: not a Tabler Icons outline name: ${unknown.join(", ")}\n`);
    return 1;
  }
  const scanned = scanIconNames(scan.map((p) => resolve(cwd, p)));
  const skipped = [...new Set(scanned.filter((n) => !known(n)))].sort();
  if (skipped.length) process.stderr.write(`adtrue-ui icons build: warning: not a Tabler Icons outline name, left out: ${skipped.join(", ")}\n`);
  const all = [...new Set([...(names ?? []), ...scanned.filter(known)])].sort();
  const file = resolve(cwd, out);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, buildSprite(all, source));
  process.stdout.write(`adtrue-ui icons build: ${all.length} icon(s) -> ${out}\n`);
  return 0;
}
