import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
// Kept as the first line, also in the minified bundle.
const banner = { js: `/*! AdTRUE UI ${version} */` };
const common = { bundle: true, target: "es2020", absWorkingDir: root } as const;

await build({ ...common, entryPoints: ["src/index.ts"], format: "iife", globalName: "AdtrueUI", minify: true, outfile: "dist/adtrue.js", banner });
await build({ ...common, entryPoints: ["src/index.ts"], format: "esm", outfile: "dist/adtrue.esm.js", banner });
await build({ ...common, entryPoints: ["src/lib.ts"], format: "esm", outfile: "dist/lib.js", banner });
// Pure helpers safe for server rendering (no behaviors registered).
await build({ ...common, entryPoints: ["src/ring.ts"], format: "esm", outfile: "dist/ring.js", banner });
await build({ ...common, entryPoints: ["src/scheme.ts"], format: "esm", outfile: "dist/scheme.js", banner });
// Chart.js with the AdTRUE theme: one opt-in file for pages without a bundler (global AdtrueChart),
// and an ESM helper (@adtrue/js/chart) for projects that install chart.js themselves.
await build({ ...common, entryPoints: ["src/chart-global.ts"], format: "iife", minify: true, outfile: "dist/adtrue-chart.js", banner });
await build({ ...common, entryPoints: ["src/chart.ts"], format: "esm", outfile: "dist/chart.js", banner, external: ["chart.js"] });
// Light / dark choice applied before paint: load it in <head> without defer (spec 2026-12-10-color-scheme-toggle).
const { colorSchemeScript } = await import("../src/scheme.ts");
writeFileSync(join(root, "dist", "adtrue-scheme.js"), `${banner.js}\n${colorSchemeScript}\n`);
// Chart.js is MIT licensed: its license travels with the bundle.
copyFileSync(join(root, "node_modules", "chart.js", "LICENSE.md"), join(root, "dist", "adtrue-chart.LICENSE.txt"));
