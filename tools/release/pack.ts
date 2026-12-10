/**
 * Builds the release assets into release/ (or --out): one tarball per package and the dist zip.
 * Usage: pnpm release:pack [--out <dir>]   (run after pnpm build)
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { zipSync } from "fflate";
import { brotliCompressSync, constants as zlib, gzipSync } from "node:zlib";
import { PACKAGES, SUMS_NAME, releaseUrl, runtimeZipName, tarballName, uiTarballName, zipName, type PackageDir } from "./assets";
import { releaseNotes } from "./notes";

export interface PackOptions {
  repo: string;
  outDir: string;
  version: string;
  commit: string;
  date: string;
  /** URL of a release asset (default: the GitHub Release of this version). */
  baseUrl?: (file: string) => string;
}

const LICENSE = [
  "AdTRUE UI",
  "Bản quyền thuộc ATT Việt Nam. Không cấp quyền dùng lại.",
  "Copyright ATT Vietnam. All rights reserved; no license to reuse is granted.",
  "",
].join("\n");

const DEP_FIELDS = ["dependencies", "peerDependencies", "optionalDependencies"] as const;

/** Files under dir, relative, sorted. */
function walk(dir: string, base = dir): string[] {
  return readdirSync(dir)
    .sort()
    .flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f), base) : [relative(base, join(dir, f)).split("\\").join("/")]));
}

function packPackage(repo: string, pkg: PackageDir, opts: PackOptions, url: (file: string) => string): string {
  const dir = join(repo, "packages", pkg);
  const tmp = mkdtempSync(join(tmpdir(), `adtrue-pack-${pkg}-`));
  const aiCopy = join(dir, "ai");
  try {
    // @adtrue/lint ships the ai/ folder (llms.txt, rules, starter kit) next to its CLI.
    if (pkg === "lint") cpSync(join(repo, "ai"), aiCopy, { recursive: true });
    execFileSync("pnpm", ["pack", "--pack-destination", tmp], { cwd: dir, stdio: ["ignore", "pipe", "pipe"] });
    const packed = readdirSync(tmp).find((f) => f.endsWith(".tgz"));
    if (!packed) throw new Error(`pnpm pack wrote no tarball for ${pkg}`);
    const x = join(tmp, "x");
    mkdirSync(x);
    execFileSync("tar", ["-xzf", join(tmp, packed), "-C", x]);
    const pj = join(x, "package", "package.json");
    const json = JSON.parse(readFileSync(pj, "utf8"));
    for (const field of DEP_FIELDS) {
      for (const dep of Object.keys(json[field] ?? {})) {
        if (dep.startsWith("@adtrue/")) json[field][dep] = url(tarballName(dep.slice("@adtrue/".length) as PackageDir, opts.version));
      }
    }
    delete json.devDependencies;
    delete json.scripts;
    writeFileSync(pj, JSON.stringify(json, null, 2) + "\n");
    const out = join(opts.outDir, tarballName(pkg, opts.version));
    execFileSync("tar", ["-czf", out, "-C", x, "package"]);
    return out;
  } finally {
    if (pkg === "lint") rmSync(aiCopy, { recursive: true, force: true });
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** Text files a page loads, shipped also as .gz and .br. */
const PRECOMPRESSED = ["adtrue.css", "adtrue.min.css", "adtrue-reset.css", "adtrue.js", "adtrue-chart.js", "icons/sprite.svg"];

/** The runtime files every server-rendered install gets (dist zip and @adtrue/ui), without manifest.json. */
function runtimeFiles(repo: string, version: string): Record<string, Uint8Array> {
  const css = join(repo, "packages", "css", "dist");
  const files: Record<string, Uint8Array> = {};
  const add = (name: string, data: Uint8Array | string) => (files[name] = typeof data === "string" ? new TextEncoder().encode(data) : data);
  for (const f of ["adtrue.css", "adtrue.min.css", "adtrue-reset.css", "adtrue.js", "adtrue.esm.js", "adtrue-chart.js", "adtrue-chart.LICENSE.txt", "adtrue-scheme.js"]) add(f, readFileSync(join(css, f)));
  for (const d of ["fonts", "icons", "brand", "components"]) for (const f of walk(join(css, d))) add(`${d}/${f}`, readFileSync(join(css, d, f)));
  for (const f of ["tokens.json", "tokens.css", "tailwind.css"]) add(f, readFileSync(join(repo, "packages", "tokens", "dist", f)));
  for (const f of walk(join(repo, "ai"))) add(`ai/${f}`, readFileSync(join(repo, "ai", f)));
  add("bin/adtrue-ui.mjs", readFileSync(join(repo, "packages", "lint", "dist", "cli.js")));
  // Precompressed copies for servers that do not compress on the fly (Go's http.FileServer): the Go recipe serves them.
  for (const f of PRECOMPRESSED) {
    files[`${f}.gz`] = gzipSync(files[f], { level: 9 });
    files[`${f}.br`] = brotliCompressSync(files[f], { params: { [zlib.BROTLI_PARAM_QUALITY]: 11, [zlib.BROTLI_PARAM_SIZE_HINT]: files[f].length } });
  }
  add("VERSION", `${version}\n`);
  add("LICENSE.txt", LICENSE);
  return files;
}

/** manifest.json: sha256 of every file (same format in the zip and in @adtrue/ui). */
function manifest(files: Record<string, Uint8Array>, opts: PackOptions): string {
  const hashes = Object.fromEntries(Object.keys(files).sort().map((f) => [f, `sha256-${createHash("sha256").update(files[f]).digest("hex")}`]));
  return JSON.stringify({ name: "adtrue-ui", version: opts.version, date: opts.date, commit: opts.commit, files: hashes }, null, 2) + "\n";
}

function distZip(repo: string, opts: PackOptions): string {
  const root = `adtrue-ui-${opts.version}/`;
  const files = runtimeFiles(repo, opts.version);
  files["manifest.json"] = new TextEncoder().encode(manifest(files, opts));
  const zipped = zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [root + k, v])), { level: 9 });
  const out = join(opts.outDir, zipName(opts.version));
  writeFileSync(out, zipped);
  return out;
}

/** The runtime zip: the dist zip without ai/, the checker and tokens.json (only what a page loads). */
function runtimeZip(repo: string, opts: PackOptions): string {
  const root = `adtrue-ui-${opts.version}/`;
  const files = runtimeFiles(repo, opts.version);
  for (const f of Object.keys(files)) if (f.startsWith("ai/") || f.startsWith("bin/") || f === "tokens.json") delete files[f];
  files["manifest.json"] = new TextEncoder().encode(manifest(files, opts));
  const out = join(opts.outDir, runtimeZipName(opts.version));
  writeFileSync(out, zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [root + k, v])), { level: 9 }));
  return out;
}

/** SHA256SUMS: `<sha256>  <file>` for every asset written so far (sha256sum -c reads it). */
function sums(paths: string[], outDir: string): string {
  const lines = paths.map((p) => `${createHash("sha256").update(readFileSync(p)).digest("hex")}  ${relative(outDir, p)}`);
  const out = join(outDir, SUMS_NAME);
  writeFileSync(out, lines.join("\n") + "\n");
  return out;
}

/** @adtrue/ui: the dist zip as one npm tarball, with no dependencies (examples stay on the docs site). */
function uiPackage(repo: string, opts: PackOptions): string {
  const files = runtimeFiles(repo, opts.version);
  files["manifest.json"] = new TextEncoder().encode(manifest(files, opts));
  const json = {
    name: "@adtrue/ui",
    version: opts.version,
    description: "AdTRUE UI: CSS, JavaScript, fonts, icons, AI docs and the adtrue-ui checker in one dependency-free package.",
    private: true,
    license: "UNLICENSED",
    type: "module",
    bin: { "adtrue-ui": "bin/adtrue-ui.mjs" },
    exports: {
      "./adtrue.css": "./adtrue.css",
      "./adtrue.min.css": "./adtrue.min.css",
      "./adtrue-reset.css": "./adtrue-reset.css",
      "./adtrue.js": "./adtrue.js",
      "./adtrue.esm.js": "./adtrue.esm.js",
      "./tokens.css": "./tokens.css",
      "./tailwind.css": "./tailwind.css",
      "./sprite.svg": "./icons/sprite.svg",
      "./fonts/*": "./fonts/*",
      "./brand/*": "./brand/*",
      "./components/*": "./components/*",
      "./package.json": "./package.json",
    },
  };
  files["package.json"] = new TextEncoder().encode(JSON.stringify(json, null, 2) + "\n");
  const tmp = mkdtempSync(join(tmpdir(), "adtrue-pack-ui-"));
  try {
    for (const [name, data] of Object.entries(files)) {
      mkdirSync(dirname(join(tmp, "package", name)), { recursive: true });
      writeFileSync(join(tmp, "package", name), data);
    }
    const out = join(opts.outDir, uiTarballName(opts.version));
    execFileSync("tar", ["-czf", out, "-C", tmp, "package"]);
    return out;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** Writes every release asset; returns their paths. */
export async function pack(opts: PackOptions): Promise<string[]> {
  releaseNotes(readFileSync(join(opts.repo, "CHANGELOG.md"), "utf8"), opts.version);
  for (const f of ["packages/css/dist/adtrue.css", "packages/lint/dist/cli.js", "packages/tokens/dist/tokens.json", "packages/tokens/dist/tokens.css", "packages/tokens/dist/tailwind.css"]) {
    if (!existsSync(join(opts.repo, f))) throw new Error(`${f} is missing: run pnpm build first`);
  }
  mkdirSync(opts.outDir, { recursive: true });
  const url = opts.baseUrl ?? ((file: string) => releaseUrl(opts.version, file));
  const out = PACKAGES.map((p) => packPackage(opts.repo, p, opts, url));
  out.push(uiPackage(opts.repo, opts));
  out.push(distZip(opts.repo, opts));
  out.push(runtimeZip(opts.repo, opts));
  out.push(sums([...out], opts.outDir));
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const repo = join(fileURLToPath(import.meta.url), "..", "..", "..");
  const { releaseVersion } = await import("../version");
  const i = process.argv.indexOf("--out");
  const outDir = resolve(i > 0 ? process.argv[i + 1] : join(repo, "release"));
  const version = releaseVersion(repo);
  const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: repo, encoding: "utf8" }).trim();
  rmSync(outDir, { recursive: true, force: true });
  const files = await pack({ repo, outDir, version, commit, date: new Date().toISOString().slice(0, 10) });
  for (const f of files) process.stdout.write(`${relative(process.cwd(), f)}\n`);
}
