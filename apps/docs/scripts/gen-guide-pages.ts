// Generates the guide pages (Foundations Principles…Content, UI patterns, Scenarios) for both locales from guides/ (output is git-ignored).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { components } from "@adtrue/css/registry";
import { EXAMPLE_MARKER, KIND_DIR, SECTIONS, lintGuideExamples, loadAllGuides, validateGuides, type Guide, type GuideKind } from "@adtrue/guides";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(app, "..", "..");
const docs = join(app, "src", "content", "docs");
const esc = (s: string) => s.replace(/"/g, '\\"');
const base = (process.env.DOCS_BASE ?? "/").replace(/\/$/, "");
const TAIL = { vi: { components: "Ghép từ", related: "Đọc tiếp" }, en: { components: "Built from", related: "Related" } } as const;
const INDEX: Record<Exclude<GuideKind, "foundation">, { title: string; vi: string; en: string }> = {
  "ui-pattern": { title: "UI patterns", vi: "Hành vi dùng chung cho mọi sản phẩm: điều hướng, form, bảng, tải, lưu, trạng thái trống, thông báo…", en: "Behaviour shared by every product: navigation, forms, tables, loading, saving, empty states, messages…" },
  scenario: { title: "Scenarios", vi: "Những việc người dùng làm (tạo, sửa, xoá, lọc, tìm, xem, đăng nhập), mỗi việc kèm một ví dụ AdTRUE.", en: "What people do (create, edit, delete, filter, search, view, sign in), each with an AdTRUE example." },
};

const guides = loadAllGuides();
const problems = [...validateGuides(guides, components.map((c) => c.name)), ...lintGuideExamples(guides)];
if (problems.length) throw new Error(`guides/ has problems:\n${problems.map((p) => `  ${p}`).join("\n")}`);

/** Site link inside guide text: "/x/" -> "<base>[/vi]/x/". */
const links = (md: string, lang: "vi" | "en") => md.replace(/\]\(\/(?!\/)/g, `](${base}${lang === "vi" ? "/vi" : ""}/`);

function page(g: Guide, lang: "vi" | "en", depth: number): string {
  const key = `${g.meta.kind}/${g.meta.id}`;
  const comp = (name: string) => `${"../".repeat(depth)}components/${name}.astro`;
  const sections = g[lang].flatMap((s) => [
    `## ${SECTIONS[s.key][lang]}`,
    "",
    links(s.body, lang).replace(EXAMPLE_MARKER, (_, id: string) => `<GuideExample guide="${key}" example="${id}" lang="${lang}" />`),
    "",
  ]);
  const tail = (["components", "related"] as const).filter((p) => (p === "components" ? g.meta.components : g.meta.related).length).flatMap((p) => [`## ${TAIL[lang][p]}`, "", `<GuideLinks guide="${key}" part="${p}" lang="${lang}" />`, ""]);
  return [
    "---",
    // Names stay English in every locale (AGENTS.md).
    `title: "${esc(g.meta.title)}"`,
    `description: "${esc(g.meta.summary[lang])}"`,
    "---",
    `import GuideExample from "${comp("GuideExample")}";`,
    `import GuideLinks from "${comp("GuideLinks")}";`,
    "",
    ...sections,
    ...tail,
  ].join("\n");
}

const tracked = (file: string) => {
  try {
    execFileSync("git", ["ls-files", "--error-unmatch", relative(repo, file)], { cwd: repo, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};

for (const [lang, prefix, depth] of [["en", "", 3], ["vi", "vi/", 4]] as const) {
  for (const kind of ["ui-pattern", "scenario"] as const) {
    const out = join(docs, prefix + KIND_DIR[kind]);
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    const idx = INDEX[kind];
    writeFileSync(
      join(out, "index.mdx"),
      ["---", `title: "${idx.title}"`, `description: "${esc(idx[lang])}"`, "---", `import GuideIndex from "${"../".repeat(depth)}components/GuideIndex.astro";`, "", idx[lang], "", `<GuideIndex kind="${kind}" lang="${lang}" />`, ""].join("\n"),
    );
  }
  for (const g of guides) {
    const file = join(docs, prefix + KIND_DIR[g.meta.kind], `${g.meta.id}.mdx`);
    // Foundations share their folder with hand-written pages: never overwrite a tracked file.
    if (g.meta.kind === "foundation" && existsSync(file) && tracked(file)) throw new Error(`${relative(repo, file)} is a hand-written page; rename the guide`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, page(g, lang, depth));
  }
}

const item = (g: Guide) => ({ label: g.meta.title, link: `/${KIND_DIR[g.meta.kind]}/${g.meta.id}/` });
const of = (k: GuideKind) => guides.filter((g) => g.meta.kind === k);
const foundations = of("foundation");
const sidebar = {
  foundationsBefore: foundations.filter((g) => g.meta.id === "principles").map(item),
  foundationsAfter: foundations.filter((g) => g.meta.id !== "principles").map(item),
  uiPatterns: [{ label: "Overview", link: "/ui-patterns/" }, ...of("ui-pattern").map(item)],
  scenarios: [{ label: "Overview", link: "/scenarios/" }, ...of("scenario").map(item)],
};
writeFileSync(join(app, "src", "guide-sidebar.json"), JSON.stringify(sidebar, null, 2));
console.log(`docs: ${guides.length} guide pages × 2 locales`);
