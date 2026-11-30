import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";
import postcss from "postcss";
import postcssImport from "postcss-import";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const require = createRequire(import.meta.url);

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, "fonts"), { recursive: true });

async function bundle(entry: string): Promise<string> {
  const src = readFileSync(join(root, "src", entry), "utf8");
  const out = await postcss([postcssImport({ resolve: (id: string, basedir: string) => (id.startsWith("@") ? require.resolve(id) : join(basedir, id)) })]).process(src, { from: join(root, "src", entry) });
  return out.css;
}

const minify = (css: string, filename: string) =>
  transform({ filename, code: Buffer.from(css), minify: true }).code.toString();

const full = await bundle("index.css");
writeFileSync(join(dist, "adtrue.css"), full);
writeFileSync(join(dist, "adtrue.min.css"), minify(full, "adtrue.css"));
writeFileSync(join(dist, "adtrue-reset.css"), await bundle("reset.css"));

const fontDir = join(dirname(require.resolve("@fontsource-variable/inter/package.json")), "files");
for (const subset of ["vietnamese", "latin-ext", "latin"]) {
  const f = `inter-${subset}-wght-normal.woff2`;
  copyFileSync(join(fontDir, f), join(dist, "fonts", f));
}
cpSync(join(root, "brand"), join(dist, "brand"), { recursive: true });

// Icon sprite from @adtrue/icons (Task 5), when present.
try {
  const sprite = join(dirname(require.resolve("@adtrue/icons/package.json")), "dist", "sprite.svg");
  if (existsSync(sprite)) {
    mkdirSync(join(dist, "icons"), { recursive: true });
    copyFileSync(sprite, join(dist, "icons", "sprite.svg"));
  }
} catch {
  /* icons package not installed yet */
}
console.log("@adtrue/css: dist ready");
