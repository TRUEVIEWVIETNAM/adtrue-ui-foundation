// Generates one docs page per component and locale from the @adtrue/css registry (output is git-ignored).
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { COMPONENT_GROUPS, components } from "@adtrue/css/registry";

const docs = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "content", "docs");
const esc = (s: string) => s.replace(/"/g, '\\"');
const HEADINGS = {
  vi: { examples: "Ví dụ", props: "Props", classes: "Class", states: "Trạng thái", a11y: "Trợ năng", nojs: "Khi không có JavaScript", mistakes: "Lỗi hay gặp", ai: "Cho AI" },
  en: { examples: "Examples", props: "Props", classes: "Classes", states: "States", a11y: "Accessibility", nojs: "Without JavaScript", mistakes: "Common mistakes", ai: "For AI" },
} as const;
/** The Chart page also shows live Chart.js examples (ChartGallery.astro), right after the HTML examples. */
const CHART_GALLERY = { vi: "Biểu đồ Chart.js", en: "Chart.js charts" } as const;

/** Section headings are plain Markdown so Starlight lists them in "On this page". */
function page(c: (typeof components)[number], lang: "vi" | "en", depth: number): string {
  const h = HEADINGS[lang];
  const part = (section: string) => `<ComponentDoc name="${c.name}" lang="${lang}" section="${section}" />`;
  const sections = (["examples", "props", "classes", "states", "a11y", "nojs", "mistakes", "ai"] as const).filter((k) => k !== "mistakes" || c.mistakes.length);
  return [
    "---",
    // Component names stay English in every locale (AGENTS.md); summary and sections follow the page language.
    `title: "${esc(c.title.en)}"`,
    `description: "${esc(c.summary[lang])}"`,
    "---",
    `import ComponentDoc from "${"../".repeat(depth)}components/ComponentDoc.astro";`,
    ...(c.name === "chart" ? [`import ChartGallery from "${"../".repeat(depth)}components/ChartGallery.astro";`] : []),
    "",
    part("intro"),
    "",
    ...sections.flatMap((k) => [
      `## ${h[k]}`, "", part(k), "",
      ...(c.name === "chart" && k === "examples" ? [`## ${CHART_GALLERY[lang]}`, "", `<ChartGallery lang="${lang}" />`, ""] : []),
    ]),
  ].join("\n");
}
for (const [lang, dir, depth] of [["en", "components", 3], ["vi", "vi/components", 4]] as const) {
  const out = join(docs, dir);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const c of components) {
    writeFileSync(
      join(out, `${c.name}.mdx`),
      page(c, lang, depth),
    );
  }
}
// Sidebar groups (read by astro.config.mjs): purpose-based, registry order inside each group.
const sidebar = COMPONENT_GROUPS.map((g) => ({
  label: g.en,
  collapsed: false,
  items: components.filter((c) => c.group === g.id).map((c) => ({ label: c.title.en, link: `/components/${c.name}/`, ...(c.deprecatedComponent ? { badge: { text: "Deprecated", variant: "caution" } } : {}) })),
}));
writeFileSync(join(docs, "..", "..", "component-sidebar.json"), JSON.stringify(sidebar, null, 2));
console.log(`docs: ${components.length} component pages × 2 locales`);
