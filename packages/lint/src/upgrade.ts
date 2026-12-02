import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { unzipSync } from "fflate";

/** Where every release lives (same as tools/release/assets.ts; a test keeps them equal). */
export const REPO = "TRUEVIEWVIETNAM/adtrue-ui-foundation";
export const RELEASES_PAGE = `https://github.com/${REPO}/releases`;
export const API_URL = `https://api.github.com/repos/${REPO}/releases`;
export const DOWNLOAD_URL = `https://github.com/${REPO}/releases/download`;

const VERSION = "\\d+\\.\\d+\\.\\d+(?:-[0-9A-Za-z.-]+)?";
/** A release tarball URL: <anything>/v<version>/adtrue-<pkg>-<version>.tgz. */
const TARBALL = new RegExp(`^(.*/)v(${VERSION})/adtrue-([a-z]+)-\\2\\.tgz$`);
const DEP_FIELDS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"] as const;
const SKIP_DIRS = new Set(["node_modules", ".git"]);

export interface Release {
  version: string;
  notes: string;
}

export type Install =
  /** package.json with @adtrue/* tarball URLs; version is the lowest of them. */
  | { kind: "package"; path: string; version: string; packages: Record<string, string> }
  /** A vendored release zip folder (has VERSION and manifest.json); `superseded` names a newer sibling `adtrue-ui-<version>` folder that replaced it. */
  | { kind: "dist"; path: string; version: string; superseded?: string };

/** Numeric x.y.z comparison (a pre-release sorts before its release). */
export function compareVersions(a: string, b: string): number {
  const [ma, pa = ""] = a.split("-", 2);
  const [mb, pb = ""] = b.split("-", 2);
  const xa = ma.split(".").map(Number);
  const xb = mb.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((xa[i] ?? 0) !== (xb[i] ?? 0)) return (xa[i] ?? 0) - (xb[i] ?? 0);
  if (pa === pb) return 0;
  return !pa ? 1 : !pb ? -1 : pa < pb ? -1 : 1;
}

/** Published, stable releases from the GitHub API, newest first. */
export function parseReleases(json: unknown): Release[] {
  if (!Array.isArray(json)) throw new Error("unexpected answer from the GitHub releases API");
  return json
    .filter((r) => !r.draft && !r.prerelease && typeof r.tag_name === "string" && new RegExp(`^v?\\d+\\.\\d+\\.\\d+$`).test(r.tag_name))
    .map((r) => ({ version: r.tag_name.replace(/^v/, ""), notes: String(r.body ?? "").trim() }))
    .sort((a, b) => compareVersions(b.version, a.version));
}

/** Releases after `from` up to and including `to`, oldest first (what changes when moving from → to). */
export function notesBetween(releases: Release[], from: string, to: string): Release[] {
  return releases.filter((r) => compareVersions(r.version, from) > 0 && compareVersions(r.version, to) <= 0).sort((a, b) => compareVersions(a.version, b.version));
}

/** Points every @adtrue/* release tarball URL in a package.json at `version`; formatting is kept. */
export function rewritePackageJson(text: string, version: string): { text: string; changed: string[] } {
  const json = JSON.parse(text);
  const changed: string[] = [];
  let out = text;
  for (const field of DEP_FIELDS) {
    for (const [name, spec] of Object.entries<string>(json[field] ?? {})) {
      const m = name.startsWith("@adtrue/") && typeof spec === "string" ? TARBALL.exec(spec) : null;
      if (!m) continue;
      const next = `${m[1]}v${version}/adtrue-${m[3]}-${version}.tgz`;
      if (next === spec) continue;
      out = out.split(JSON.stringify(spec)).join(JSON.stringify(next));
      changed.push(name);
    }
  }
  return { text: out, changed: [...new Set(changed)] };
}

/** Folders upgrade leaves behind or stages (lib/adtrue-ui.bak-1.1.0, lib/adtrue-ui.new-1.2.0). */
const isScratch = (name: string) => new RegExp(`\\.(bak|new)-${VERSION}$`).test(name);
const isDist = (dir: string) => ["VERSION", "manifest.json", "adtrue.css"].every((f) => existsSync(join(dir, f)));

/** Every AdTRUE UI install under cwd: its package.json and any vendored dist folder (not in node_modules). */
export function findInstalls(cwd: string): Install[] {
  const found: Install[] = [];
  const pj = join(cwd, "package.json");
  if (existsSync(pj)) {
    const json = JSON.parse(readFileSync(pj, "utf8"));
    const packages: Record<string, string> = {};
    for (const field of DEP_FIELDS) {
      for (const [name, spec] of Object.entries<string>(json[field] ?? {})) {
        const m = name.startsWith("@adtrue/") && typeof spec === "string" ? TARBALL.exec(spec) : null;
        if (m) packages[name] = m[2];
      }
    }
    const versions = Object.values(packages).sort(compareVersions);
    if (versions.length) found.push({ kind: "package", path: "package.json", version: versions[0], packages });
  }
  const walk = (dir: string, depth: number) => {
    if (depth > 8) return;
    for (const entry of readdirSync(dir)) {
      if (SKIP_DIRS.has(entry) || isScratch(entry)) continue;
      const p = join(dir, entry);
      if (!statSync(p).isDirectory()) continue;
      if (isDist(p)) found.push({ kind: "dist", path: relative(cwd, p), version: readFileSync(join(p, "VERSION"), "utf8").trim() });
      else walk(p, depth + 1);
    }
  };
  walk(cwd, 0);
  // vendor/adtrue-ui-1.1.0 next to vendor/adtrue-ui-1.2.0: the old copy an upgrade kept, not a live install.
  const versioned = new RegExp(`^adtrue-ui-(${VERSION})$`);
  for (const d of found) {
    if (d.kind !== "dist" || !versioned.test(basename(d.path))) continue;
    const newer = found
      .filter((o) => o.kind === "dist" && dirname(o.path) === dirname(d.path) && versioned.test(basename(o.path)) && compareVersions(o.version, d.version) > 0)
      .sort((a, b) => compareVersions(b.version, a.version))[0];
    if (newer) (d as Extract<Install, { kind: "dist" }>).superseded = newer.path;
  }
  return found;
}

/** Unzips a release zip into dest after checking every file against its manifest; throws (writing nothing) on a mismatch. */
export function extractDist(zip: Uint8Array, dest: string): void {
  const entries = unzipSync(zip);
  const names = Object.keys(entries).filter((n) => !n.endsWith("/"));
  const root = names[0]?.split("/")[0] + "/";
  if (!names.every((n) => n.startsWith(root))) throw new Error("the release zip has no single root folder");
  const files = Object.fromEntries(names.map((n) => [n.slice(root.length), entries[n]]));
  if (!files["manifest.json"]) throw new Error("the release zip has no manifest.json");
  const manifest = JSON.parse(new TextDecoder().decode(files["manifest.json"])) as { files: Record<string, string> };
  for (const [name, hash] of Object.entries(manifest.files)) {
    const data = files[name];
    if (!data || `sha256-${createHash("sha256").update(data).digest("hex")}` !== hash) throw new Error(`release zip: ${name} does not match manifest.json`);
  }
  for (const [name, data] of Object.entries(files)) {
    if (name.split("/").includes("..")) throw new Error(`release zip: unsafe path ${name}`);
    mkdirSync(dirname(join(dest, name)), { recursive: true });
    writeFileSync(join(dest, name), data);
  }
}

const TEXT_EXT = /\.(html?|php|inc|module|install|info|tpl|twig|tmpl|gohtml|go|css|scss|less|js|mjs|cjs|jsx|ts|tsx|json|ya?ml|ini|toml|md|txt|xml|conf)$/i;

/** Replaces `from` with `to` in the project's text files (vendored dist folders and node_modules skipped); returns the files changed. */
export function rewriteReferences(cwd: string, from: string, to: string): string[] {
  const changed: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      if (SKIP_DIRS.has(entry)) continue;
      const p = join(dir, entry);
      const st = statSync(p);
      if (st.isDirectory()) {
        if (!isDist(p)) walk(p);
      } else if (TEXT_EXT.test(entry) && st.size < 2_000_000) {
        const text = readFileSync(p, "utf8");
        if (text.includes(from)) {
          writeFileSync(p, text.split(from).join(to));
          changed.push(relative(cwd, p));
        }
      }
    }
  };
  walk(cwd);
  return changed;
}

/** Installs a downloaded zip over a dist install; returns the new folder (relative) and the files repointed. */
export function upgradeDist(cwd: string, install: Install, zip: Uint8Array, version: string): { dir: string; references: string[]; backup?: string } {
  const old = join(cwd, install.path);
  const parent = dirname(old);
  const versioned = `adtrue-ui-${install.version}`;
  if (basename(old) === versioned) {
    const next = join(parent, `adtrue-ui-${version}`);
    if (existsSync(next)) throw new Error(`${relative(cwd, next)} already exists`);
    try {
      extractDist(zip, next);
    } catch (e) {
      rmSync(next, { recursive: true, force: true });
      throw e;
    }
    return { dir: relative(cwd, next), references: rewriteReferences(cwd, versioned, `adtrue-ui-${version}`) };
  }
  // Unversioned folder (e.g. libraries/adtrue-ui): templates keep their paths; the old files move to a backup.
  const staging = `${old}.new-${version}`;
  rmSync(staging, { recursive: true, force: true });
  try {
    extractDist(zip, staging);
  } catch (e) {
    rmSync(staging, { recursive: true, force: true });
    throw e;
  }
  const backup = `${old}.bak-${install.version}`;
  if (existsSync(backup)) throw new Error(`${relative(cwd, backup)} already exists`);
  renameSync(old, backup);
  renameSync(staging, old);
  return { dir: install.path, references: [], backup: relative(cwd, backup) };
}

/** Fetches the release list (GitHub API, or ADTRUE_UI_API_URL). */
export async function fetchReleases(env: NodeJS.ProcessEnv = process.env): Promise<Release[]> {
  const url = env.ADTRUE_UI_API_URL ?? API_URL;
  const headers: Record<string, string> = { accept: "application/vnd.github+json", "user-agent": "adtrue-ui-cli" };
  const token = env.GITHUB_TOKEN ?? env.GH_TOKEN;
  if (token && new URL(url).hostname === "api.github.com") headers.authorization = `Bearer ${token}`;
  const res = await fetch(`${url}?per_page=100`, { headers });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return parseReleases(await res.json());
}

/** Downloads the dist zip of a version (GitHub Releases, or ADTRUE_UI_DOWNLOAD_URL). */
export async function fetchDistZip(version: string, env: NodeJS.ProcessEnv = process.env): Promise<Uint8Array> {
  const url = `${env.ADTRUE_UI_DOWNLOAD_URL ?? DOWNLOAD_URL}/v${version}/adtrue-ui-dist-${version}.zip`;
  const res = await fetch(url, { headers: { "user-agent": "adtrue-ui-cli" } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return new Uint8Array(await res.arrayBuffer());
}
