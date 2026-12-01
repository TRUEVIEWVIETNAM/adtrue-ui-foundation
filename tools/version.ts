import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** The one version every @adtrue package carries (Changesets "fixed"); throws when packages disagree. */
export function releaseVersion(repo: string): string {
  const v = JSON.parse(readFileSync(join(repo, "packages", "css", "package.json"), "utf8")).version as string;
  for (const p of readdirSync(join(repo, "packages"))) {
    const pv = JSON.parse(readFileSync(join(repo, "packages", p, "package.json"), "utf8")).version;
    if (pv !== v) throw new Error(`packages/${p} is ${pv}, expected ${v} (all @adtrue packages share one version)`);
  }
  return v;
}

/** First line of every built CSS and JS file. */
export const banner = (version: string) => `/*! AdTRUE UI ${version} */`;

/** Rewrites `export const version = "x.y.z"` (packages/js/src/lib.ts) to the given version. */
export function syncSourceVersion(src: string, version: string): string {
  const re = /export const version = "[^"]*";/;
  if (!re.test(src)) throw new Error("no version literal (export const version = \"…\") found");
  return src.replace(re, `export const version = "${version}";`);
}

// `tsx tools/version.ts --sync`: run after `changeset version`.
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--sync")) {
  const repo = join(fileURLToPath(import.meta.url), "..", "..");
  const lib = join(repo, "packages", "js", "src", "lib.ts");
  writeFileSync(lib, syncSourceVersion(readFileSync(lib, "utf8"), releaseVersion(repo)));
}
