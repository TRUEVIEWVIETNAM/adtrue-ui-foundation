import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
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

const { components } = await import("../src/components/index.ts");
const componentCss: string[] = [];
mkdirSync(join(dist, "components"), { recursive: true });
for (const c of components) {
  const dir = join(root, "src", "components", c.name);
  const cssText = readFileSync(join(dir, `${c.name}.css`), "utf8");
  componentCss.push(`/* component: ${c.name} */\n${cssText}`);
  writeFileSync(join(dist, "components", `${c.name}.css`), cssText);
  cpSync(join(dir, "examples"), join(dist, "examples", c.name), { recursive: true });
}
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
// First line of every CSS file (kept in .min); the version is also readable at runtime as --at-version.
const banner = `/*! AdTRUE UI ${version} */`;
const versionCss = `@layer at.tokens {\n  :root { --at-version: "${version}"; }\n}`;
const full = `${await bundle("index.css")}\n${versionCss}\n${componentCss.join("\n")}`;
writeFileSync(join(dist, "adtrue.css"), `${banner}\n${full}`);
writeFileSync(join(dist, "adtrue.min.css"), `${banner}\n${minify(full, "adtrue.css")}`);
writeFileSync(join(dist, "adtrue-reset.css"), `${banner}\n${await bundle("reset.css")}`);

const fontDir = join(dirname(require.resolve("@fontsource-variable/inter/package.json")), "files");
for (const subset of ["vietnamese", "latin-ext", "latin"]) {
  const f = `inter-${subset}-wght-normal.woff2`;
  copyFileSync(join(fontDir, f), join(dist, "fonts", f));
}
cpSync(join(root, "brand"), join(dist, "brand"), { recursive: true });

// Behaviors from @adtrue/js (optional at runtime).
const jsDist = join(dirname(require.resolve("@adtrue/js/package.json")), "dist");
for (const f of ["adtrue.js", "adtrue.esm.js", "adtrue-chart.js", "adtrue-chart.LICENSE.txt", "adtrue-scheme.js"]) {
  if (existsSync(join(jsDist, f))) copyFileSync(join(jsDist, f), join(dist, f));
}

// Icon sprite from @adtrue/icons (Task 5), when present.
try {
  const sprite = join(dirname(require.resolve("@adtrue/icons/package.json")), "dist", "sprite.svg");
  if (existsSync(sprite)) {
    mkdirSync(join(dist, "icons"), { recursive: true });
    copyFileSync(sprite, join(dist, "icons", "sprite.svg"));
    // Icons as CSS variables + .at-icon-mask: a separate file, not part of adtrue.css.
    if (existsSync(join(dirname(sprite), "adtrue-icons.css"))) copyFileSync(join(dirname(sprite), "adtrue-icons.css"), join(dist, "adtrue-icons.css"));
    // Tabler Icons license (MIT) next to the sprite.
    copyFileSync(join(dirname(sprite), "LICENSE"), join(dist, "icons", "LICENSE"));
  }
} catch {
  /* icons package not installed yet */
}
// Serve root for tests and previews: /adtrue-ui/ -> dist (matches the documented install path).
mkdirSync(join(root, ".serve"), { recursive: true });
rmSync(join(root, ".serve", "adtrue-ui"), { force: true, recursive: true });
symlinkSync(dist, join(root, ".serve", "adtrue-ui"), "dir");
copyFileSync(join(root, "src", "harness.html"), join(root, ".serve", "harness.html"));
console.log("@adtrue/css: dist ready");
