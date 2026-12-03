import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  RELEASES_PAGE,
  compareVersions,
  fetchDistZip,
  fetchReleases,
  findInstalls,
  notesBetween,
  rewritePackageJson,
  upgradeDist,
  type Install,
  type Release,
} from "./upgrade";

const live = (i: Install) => !(i.kind === "dist" && i.superseded);
const NOT_NPM = "AdTRUE UI is not on the npm registry: never use `npm outdated` / `npm view` or install `@adtrue/*` or `adtrue-ui` from npm.";

/** The package manager a project uses (by lockfile; pnpm when there is none). */
function packageManager(cwd: string): "pnpm" | "yarn" | "npm" {
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(cwd, "yarn.lock"))) return "yarn";
  if (existsSync(join(cwd, "package-lock.json"))) return "npm";
  return "pnpm";
}

/** How the project runs this CLI for an install (`--no` keeps npm from downloading anything). */
function cliFor(cwd: string, install: Install, distDir = install.path): string {
  if (install.kind === "dist") return `node ${join(distDir, "bin", "adtrue-ui.mjs")}`;
  return { pnpm: "pnpm exec adtrue-ui", yarn: "yarn adtrue-ui", npm: "npm exec --no -- adtrue-ui" }[packageManager(cwd)];
}

function describe(i: Install): string {
  if (i.kind === "dist" && i.superseded) return `  ${i.path}  ${i.version}  (old copy kept by an upgrade, replaced by ${i.superseded}: delete it once nothing points at it)`;
  if (i.kind === "dist") return `  ${i.path}  ${i.version}  (release zip folder)`;
  const pkgs = Object.entries(i.packages).map(([n, v]) => `${n} ${v}`);
  const mixed = new Set(Object.values(i.packages)).size > 1 ? "  MIXED VERSIONS: upgrade moves them all to one version" : "";
  return `  ${i.path}  ${i.version}  (${pkgs.join(", ")})${mixed}`;
}

function notesText(releases: Release[]): string {
  return releases.map((r) => `### ${r.version}\n\n${r.notes || "(no notes)"}\n\n${RELEASES_PAGE}/tag/v${r.version}`).join("\n\n");
}

/** Installs and the release list, or an exit code with the reason on stderr. */
async function load(cmd: string, cwd: string): Promise<{ installs: Install[]; releases: Release[] } | number> {
  const installs = findInstalls(cwd);
  if (!installs.some(live)) {
    process.stderr.write(
      `adtrue-ui ${cmd}: no AdTRUE UI install found in ${cwd} (no @adtrue/* release tarball URL in package.json, no folder with VERSION, manifest.json and adtrue.css). Run it at the project root; install from ${RELEASES_PAGE}.\n`,
    );
    return 2;
  }
  try {
    const releases = await fetchReleases();
    if (!releases.length) throw new Error("no published release");
    return { installs, releases };
  } catch (e) {
    process.stderr.write(`adtrue-ui ${cmd}: could not read the release list (${(e as Error).message}).\nCheck ${RELEASES_PAGE} by hand. ${NOT_NPM}\n`);
    return 2;
  }
}

/** `adtrue-ui outdated`: exit 0 up to date, 1 a newer release exists, 2 error. */
export async function runOutdated(args: string[], cwd: string): Promise<number> {
  let format = "text";
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--format") format = args[++i] ?? "text";
    else if (args[i].startsWith("--format=")) format = args[i].slice("--format=".length);
    else {
      process.stderr.write(`adtrue-ui outdated: unknown argument ${args[i]}\n`);
      return 2;
    }
  }
  const loaded = await load("outdated", cwd);
  if (typeof loaded === "number") return loaded;
  const { installs, releases } = loaded;
  const latest = releases[0].version;
  const oldest = installs.filter(live).map((i) => i.version).sort(compareVersions)[0];
  const outdated = compareVersions(oldest, latest) < 0;
  const between = notesBetween(releases, oldest, latest);
  if (format === "json") {
    process.stdout.write(JSON.stringify({ installs, latest, outdated, releases: between }, null, 2) + "\n");
    return outdated ? 1 : 0;
  }
  const out = ["AdTRUE UI installed:", ...installs.map(describe), "", `Latest release: ${latest}`];
  if (!outdated) {
    out.push("", `AdTRUE UI is up to date (${latest}).`);
  } else {
    out.push(
      "",
      `Release notes from ${oldest} to ${latest} (read them for breaking changes before upgrading):`,
      "",
      notesText(between),
      "",
      `Upgrade: run \`${cliFor(cwd, installs.find(live)!)} upgrade\` at the project root (\`--to <version>\` for another release).`,
    );
  }
  process.stdout.write(out.join("\n") + "\n");
  return outdated ? 1 : 0;
}

/** `adtrue-ui upgrade`: moves every install to one release and prints what to do next. */
export async function runUpgrade(args: string[], cwd: string): Promise<number> {
  let to: string | undefined;
  let install = true;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--to") to = (args[++i] ?? "").replace(/^v/, "");
    else if (args[i] === "--no-install") install = false;
    else {
      process.stderr.write(`adtrue-ui upgrade: unknown argument ${args[i]}\n`);
      return 2;
    }
  }
  const loaded = await load("upgrade", cwd);
  if (typeof loaded === "number") return loaded;
  const { installs, releases } = loaded;
  const target = to ?? releases[0].version;
  if (!releases.some((r) => r.version === target)) {
    process.stderr.write(`adtrue-ui upgrade: no published release ${target} (releases: ${releases.map((r) => r.version).join(", ")}). See ${RELEASES_PAGE}.\n`);
    return 2;
  }
  const todo = installs.filter(live).filter((i) => i.version !== target || (i.kind === "package" && new Set(Object.values(i.packages)).size > 1));
  if (!todo.length) {
    process.stdout.write(`AdTRUE UI is already on ${target}.\n`);
    return 0;
  }
  const out: string[] = [];
  const next: string[] = [];
  for (const i of todo) {
    try {
      if (i.kind === "package") {
        const file = join(cwd, i.path);
        const r = rewritePackageJson(readFileSync(file, "utf8"), target);
        writeFileSync(file, r.text);
        out.push(`${i.path}: ${r.changed.join(", ")} ${i.version} -> ${target}`);
        const pm = packageManager(cwd);
        if (install) {
          process.stdout.write(`Running ${pm} install...\n`);
          execFileSync(pm, ["install"], { cwd, stdio: "inherit" });
        } else {
          next.push(`Run \`${pm} install\` to install the new tarballs.`);
        }
        const cli = cliFor(cwd, i);
        next.push(`Run \`${cli} init\` to refresh the AI starter kit (AGENTS.md block, Claude skill, Cursor rule) from ${target}.`);
        next.push(`Run \`${cli} check <your source folders> --migrate\` and fix every finding.`);
      } else if (existsSync(join(cwd, "go.mod"))) {
        // Go services embed a copy of the files (go:embed) that this command cannot see or rebuild.
        process.stderr.write(
          `adtrue-ui upgrade: ${i.path}: this is a Go project. Change V to ${target} in the install script of recipes/go-html-template.md and run it again; it refreshes the embedded files and this folder together.\n`,
        );
        return 2;
      } else {
        const zip = await fetchDistZip(target);
        const r = upgradeDist(cwd, i, zip, target);
        out.push(`${i.path} ${i.version} -> ${r.dir} ${target}`);
        if (r.backup) out.push(`Old files kept in ${r.backup}: delete it once the site works.`);
        else out.push(`Old folder ${i.path} kept: delete it once the site works.`);
        if (r.references.length) out.push(`Repointed to ${r.dir}:`, ...r.references.map((f) => `  ${f}`));
        const cli = cliFor(cwd, i, r.dir);
        next.push(`Run \`${cli} init\` to refresh the AI starter kit (AGENTS.md block, Claude skill, Cursor rule) from ${target}.`);
        next.push(`Run \`${cli} check <your templates and stylesheets> --migrate\` and fix every finding.`);
        next.push("Search the project for other paths to the old folder (build scripts, server config) and update them.");
      }
    } catch (e) {
      process.stderr.write(`adtrue-ui upgrade: ${i.path}: ${(e as Error).message}\n`);
      return 2;
    }
  }
  const lowest = todo.map((i) => i.version).sort(compareVersions)[0];
  const notes = notesBetween(releases, lowest, target);
  process.stdout.write(
    [
      `Upgraded AdTRUE UI to ${target}:`,
      ...out.map((l) => `  ${l}`),
      "",
      ...(notes.length ? [`Release notes (apply every breaking change to the project's code):`, "", notesText(notes), ""] : []),
      "Next steps:",
      ...[...new Set(next)].map((l, n) => `${n + 1}. ${l}`),
      `${new Set(next).size + 1}. Apply the release notes' breaking changes, then run the project's own build and tests.`,
      "",
    ].join("\n"),
  );
  return 0;
}
