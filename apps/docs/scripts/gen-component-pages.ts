// Generates one docs page per component and locale from the @adtrue/css registry (output is git-ignored).
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { components } from "@adtrue/css/registry";

const docs = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "content", "docs");
const esc = (s: string) => s.replace(/"/g, '\\"');
for (const [lang, dir, depth] of [["vi", "components", 3], ["en", "en/components", 4]] as const) {
  const out = join(docs, dir);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const c of components) {
    writeFileSync(
      join(out, `${c.name}.mdx`),
      `---\ntitle: "${esc(c.title[lang])}"\ndescription: "${esc(c.summary[lang])}"\n---\nimport ComponentDoc from "${"../".repeat(depth)}components/ComponentDoc.astro";\n\n<ComponentDoc name="${c.name}" lang="${lang}" />\n`,
    );
  }
}
console.log(`docs: ${components.length} component pages × 2 locales`);
