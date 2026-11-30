// Generates one docs page per demo screen and locale from apps/demo-html/screens.ts (output is git-ignored).
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { screens } from "../../demo-html/screens";

const docs = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "content", "docs");
const esc = (s: string) => s.replace(/"/g, '\\"');
const DESC = {
  vi: (t: string) => `Màn demo "${t}": bản HTML tĩnh và bản Next.js dựng từ cùng component.`,
  en: (t: string) => `Demo screen "${t}": a static HTML version and a Next.js version built from the same components.`,
};

for (const [lang, dir, depth] of [["vi", "screens", 3], ["en", "en/screens", 4]] as const) {
  const out = join(docs, dir);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const s of screens) {
    const body = s.pages.flatMap((p) => [`## ${p.title[lang]}`, "", `<ScreenDoc screen="${s.id}" page="${p.id}" lang="${lang}" />`, ""]);
    writeFileSync(
      join(out, `${s.id}.mdx`),
      [
        "---",
        `title: "${esc(s.title[lang])}"`,
        `description: "${esc(DESC[lang](s.title[lang]))}"`,
        "---",
        `import ScreenDoc from "${"../".repeat(depth)}components/ScreenDoc.astro";`,
        "",
        `<ScreenDoc screen="${s.id}" lang="${lang}" />`,
        "",
        ...body,
      ].join("\n"),
    );
  }
}
const sidebar = screens.map((s) => ({ label: s.title.vi, translations: { en: s.title.en }, link: `/screens/${s.id}/` }));
writeFileSync(join(docs, "..", "..", "screen-sidebar.json"), JSON.stringify(sidebar, null, 2));
console.log(`docs: ${screens.length} screen pages × 2 locales`);
