import { readFileSync } from "node:fs";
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
