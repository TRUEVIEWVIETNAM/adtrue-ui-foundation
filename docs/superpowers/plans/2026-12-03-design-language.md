# Design language (Principles, UI patterns, Scenarios) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm tầng "design language" vào docs: 4 trang Foundations mới, 10 UI patterns, 7 Scenarios và component `at-bottom-nav`. Tất cả sinh từ một nguồn `guides/` ra docs vi, docs `/en` và `ai/`.

**Architecture:** Mỗi trang guide là một thư mục `guides/<kind>/<id>/` gồm `meta.ts`, `vi.md`, `en.md` và `examples/*.html`. Thư viện `tools/guides` đọc và kiểm tra nguồn này (cùng khung mục ở hai ngôn ngữ, ví dụ qua lint). `apps/docs/scripts/gen-guide-pages.ts` sinh MDX cho docs, `tools/ai-gen` sinh file Markdown tiếng Anh vào `ai/`.

**Tech Stack:** TypeScript (tsx), Vitest, Playwright + axe, Astro Starlight, `@adtrue/lint` (`scanFile`), registry `@adtrue/css/registry`.

**Spec:** `docs/superpowers/specs/2026-12-03-design-language-design.md`

**Điều kiện bắt đầu:** đợt 1 của feedback (F0/F1/F3/F7/F9) đã xong. Plan này không phụ thuộc vào code của đợt đó, chỉ cần trang Principles nhắc lại quyết định F3/F9 đúng như đã phát hành.

## Global Constraints

- Mọi quy tắc trong `AGENTS.md` đều áp dụng: tiền tố `at-` / `--at-`, không có `http(s)://` lúc chạy, WCAG AA, `"private": true` + `"license": "UNLICENSED"`.
- Tên trang, h1 và nhãn thanh bên là **tiếng Anh ở cả hai ngôn ngữ**: "Principles", "Layout", "Responsive", "Content", "UI patterns", "Scenarios", "Navigation", "Sign in & authorize"… Chỉ nội dung và tiêu đề mục trong trang theo ngôn ngữ của trang.
- File trong `ai/` viết bằng tiếng Anh, sinh bằng `pnpm ai`, không sửa tay.
- Ví dụ chạy được không cần JavaScript, trừ ví dụ có `interactive: true`.
- Khung mục (khoá → tiêu đề en / vi): `intent` Intent / Mục đích · `anatomy` Anatomy / Cấu tạo · `rules` Rules / Quy tắc · `do-dont` Do and don't / Nên và không nên · `a11y` Accessibility / Trợ năng · `extend` Extending / Mở rộng · `flow` Flow / Luồng · `adtrue` AdTRUE example / Ví dụ AdTRUE.
- Mục bắt buộc: mọi trang có `intent`, `rules`, `extend`. Ui-pattern có thêm `anatomy`, `do-dont`, `a11y`. Scenario có thêm `do-dont`, `a11y`, `flow`, `adtrue`.
- Mỗi quy tắc trong `rules` gồm một câu mệnh lệnh và một câu "vì sao".
- Không thêm rule lint mới. Không sửa media query của component cũ.
- Bước "Commit" chỉ chạy khi người dùng đã cho phép commit (AGENTS.md). Nếu chưa được phép thì bỏ qua và ghi lại.
- `pnpm check` phải xanh trước khi báo xong.

## Review Focus

1. **Tiêu đề mục bản vi gõ sai một chữ** (ví dụ "Quy Tắc"): parser phải báo lỗi tên file và dòng, không được âm thầm bỏ mục đó. → Test trong Task 1.
2. **Ví dụ "dont" sinh thêm lỗi ngoài `breaks`**, chẳng hạn vô tình thêm AT-ARIA-01: test phải báo đúng rule thừa. → Task 2.
3. **Ví dụ dùng `/adtrue-ui/…`** (icon sprite, ảnh) phải chạy đúng ở docs dưới base `/ui/`, như `Demo.astro` đang thay prefix. → Test build trong Task 3.
4. **Bottom nav che nội dung cuối trang trên điện thoại** (phần tử cuối của `at-shell__main` nằm dưới thanh). → Test Playwright trong Task 5.
5. **File Foundations viết tay bị ghi đè hoặc xoá** khi generator dọn thư mục `foundations/`. → Test trong Task 3.

---

## File Structure

```
guides/
  foundations/{principles,layout,responsive,content}/{meta.ts,vi.md,en.md,examples/}
  ui-patterns/{navigation,forms,data-tables,loading,saving,empty-states,notification-messaging,degraded-experiences,progressive-disclosure,data-visualization}/…
  scenarios/{create,edit,delete,filter,search,view,sign-in}/…
tools/guides/
  package.json                     private, UNLICENSED; exports "./src/index.ts"
  src/types.ts                     GuideMeta, GuideExample, GuideKind, SectionKey, SECTIONS, REQUIRED
  src/parse.ts                     parseGuideMarkdown()
  src/load.ts                      loadGuides()
  src/validate.ts                  validateGuides()
  src/lint-examples.ts             lintGuideExamples()
  src/index.ts                     re-export
  test/parse.test.ts · test/validate.test.ts · test/lint-examples.test.ts · test/content.test.ts
  test/fixtures/…                  guide giả dùng cho test
apps/docs/scripts/gen-guide-pages.ts
apps/docs/src/components/GuideExample.astro     (bọc Demo.astro, thêm nhãn Do/Don't)
apps/docs/src/components/GuideIndex.astro       (trang mục lục UI patterns / Scenarios)
apps/docs/src/components/ComponentDoc.astro     (sửa: mục "Used in")
apps/docs/astro.config.mjs                      (sửa: thanh bên)
apps/docs/package.json                          (sửa: script assets)
.gitignore                                      (sửa: trang sinh ra)
tools/ai-gen/src/generate.ts                    (sửa: guides → ai/)
tools/ai-gen/templates/decision-tree.md         (sửa)
tools/ai-gen/templates/consumer/{AGENTS.md,SKILL.md,adtrue-ui.mdc}  (sửa: một dòng trỏ tới Principles)
tools/ai-gen/test/guides.test.ts
packages/css/src/components/bottom-nav/{bottom-nav.css,meta.ts,examples/basic.html}
packages/react/src/components/bottom-nav.tsx + examples/bottom-nav/basic.tsx
tests/docs.a11y.spec.ts                         (sửa)
packages/css/test/browser/nav.spec.ts           (sửa: bottom nav)
.changeset/design-language.md
```

---

### Task 1: Kiểu dữ liệu, parser và loader của guide

**Files:**
- Create: `tools/guides/package.json`, `tools/guides/src/{types,parse,load,validate,index}.ts`
- Test: `tools/guides/test/parse.test.ts`, `tools/guides/test/validate.test.ts`, `tools/guides/test/fixtures/` (một guide ui-pattern hợp lệ `ui-patterns/sample/` và vài biến thể lỗi)

**Interfaces:**
- Produces:
  ```ts
  type GuideKind = "foundation" | "ui-pattern" | "scenario";
  type SectionKey = "intent" | "anatomy" | "rules" | "do-dont" | "a11y" | "extend" | "flow" | "adtrue";
  const SECTIONS: Record<SectionKey, { en: string; vi: string }>;      // giá trị ở Global Constraints
  const REQUIRED: Record<GuideKind, SectionKey[]>;
  const KIND_DIR: Record<GuideKind, string>;                          // foundations | ui-patterns | scenarios
  interface GuideExample { id: string; file: string; title: Bilingual; kind: "do" | "dont" | "example"; breaks?: string[]; why?: Bilingual; interactive?: boolean }
  interface GuideMeta { id: string; kind: GuideKind; title: string; summary: Bilingual; components: string[]; related: string[]; examples: GuideExample[] }
  interface ParsedSection { key: SectionKey; body: string; examples: string[] }   // examples: id theo thứ tự "<!-- example: id -->"
  interface Guide { meta: GuideMeta; dir: string; vi: ParsedSection[]; en: ParsedSection[]; html: Record<string, string> } // html: example id -> file content
  function parseGuideMarkdown(md: string, lang: Lang, file: string): ParsedSection[];   // ném Error(`${file}:${line}: unknown section "…"`)
  function loadGuides(root: string): Guide[];      // root = thư mục guides/; thứ tự: kind theo KIND_DIR, rồi theo GUIDE_ORDER trong guides/order.ts
  function validateGuides(guides: Guide[], componentNames: string[]): string[];   // danh sách lỗi dễ đọc
  ```
  `Bilingual` và `Lang` import từ `@adtrue/css/registry`.
- `guides/order.ts` export `GUIDE_ORDER: Record<GuideKind, string[]>`, là thứ tự trang trên thanh bên (theo spec §2: principles, layout, responsive, content; navigation, forms, data-tables, loading, saving, empty-states, notification-messaging, degraded-experiences, progressive-disclosure, data-visualization; create, edit, delete, filter, search, view, sign-in). Thư mục có trong `guides/` mà không có trong `GUIDE_ORDER` (hoặc ngược lại) là lỗi của `loadGuides`. Riêng test fixture dùng order riêng truyền qua tham số `loadGuides(root, order?)`.

- [ ] **Step 1: Viết test parser**

```ts
it("splits on level-2 headings by the locale's title", () => {
  const s = parseGuideMarkdown("## Mục đích\n\nA\n\n## Quy tắc\n\n<!-- example: two-primary -->\n", "vi", "x/vi.md");
  expect(s.map((x) => x.key)).toEqual(["intent", "rules"]);
  expect(s[1].examples).toEqual(["two-primary"]);
});
it("rejects an unknown heading with file and line", () => {
  expect(() => parseGuideMarkdown("## Mục đích\n\nA\n\n## Quy Tắc\n", "vi", "x/vi.md")).toThrow('x/vi.md:5: unknown section "Quy Tắc"');
});
it("rejects text before the first heading and a level-1 heading", …);   // h1 do generator đặt từ meta.title
```

- [ ] **Step 2: Viết test validator** dựa trên fixtures. Mỗi trường hợp kiểm `validateGuides(...)` có chứa đúng một chuỗi lỗi:
  - vi và en khác thứ tự khoá mục → `sample: vi and en sections differ (intent,rules,… vs …)`
  - cùng khoá mục nhưng khác thứ tự chèn ví dụ → `sample: section rules: vi and en examples differ`
  - thiếu mục bắt buộc theo kind → `sample: missing section "a11y" (ui-pattern)`
  - `components` có tên không có trong registry → `sample: unknown component "foo"`
  - `related` trỏ tới guide không có (dạng `"<kind>/<id>"`) → `sample: unknown related "ui-pattern/nope"`
  - ví dụ trong meta không được chèn ở đâu cả, hoặc chèn id không khai trong meta → hai lỗi riêng
  - ví dụ `dont` thiếu `why` → `sample: example "x" is a dont without why`
  - `meta.id` khác tên thư mục, hoặc `meta.kind` khác thư mục cha → lỗi
  - fixture hợp lệ → `[]`

- [ ] **Step 3: Chạy test, xác nhận đỏ**

Run: `pnpm vitest run tools/guides`
Expected: FAIL (module chưa có)

- [ ] **Step 4: Cài đặt `types.ts`, `parse.ts`, `load.ts`, `validate.ts`, `index.ts`, `guides/order.ts` (để trống mảng; Task 6–9 điền dần), `tools/guides/package.json`**

`loadGuides` import `meta.ts` bằng `await import()`. Nếu không muốn hàm async thì cho mỗi thư mục kind một `index.ts` export mảng meta. Chọn một cách và dùng nhất quán: generator docs và ai-gen đều cần gọi được.

- [ ] **Step 5: Chạy test, xác nhận xanh**

Run: `pnpm vitest run tools/guides`
Expected: PASS

- [ ] **Step 6: Commit** `tools/guides`, `guides/order.ts`, `pnpm-lock.yaml` — "Guides: kiểu dữ liệu, parser, kiểm tra nguồn"

---

### Task 2: Lint ví dụ của guide

**Files:**
- Create: `tools/guides/src/lint-examples.ts`
- Test: `tools/guides/test/lint-examples.test.ts` (fixtures: một ví dụ `do` sạch, một `dont` có `breaks: ["AT-VARIANT-01"]` vi phạm đúng rule đó, một `dont` vi phạm thêm AT-ARIA-01, một `dont` có `breaks: []` sạch)

**Interfaces:**
- Consumes: `Guide` (Task 1); `scanFile(path, content): Finding[]` từ `@adtrue/lint`
- Produces: `function lintGuideExamples(guides: Guide[]): string[]`

Luật (spec §5.3 mục 4):
- `do` / `example`: `scanFile` không có finding nào.
- `dont`: tập `ruleId` của các finding phải **bằng đúng** `new Set(breaks ?? [])`.
- Thông báo lỗi có dạng `${guide}/${example}: unexpected AT-ARIA-01 (line 3)` hoặc `…: expected AT-VARIANT-01, not found`.

- [ ] **Step 1: Viết test** cho 4 fixture: hai fixture hợp lệ trả `[]`, fixture thừa rule trả đúng `["sample/dont-extra: unexpected AT-ARIA-01 (line N)"]`, và một fixture `breaks: ["AT-VARIANT-01"]` nhưng HTML sạch trả lỗi "expected … not found".
- [ ] **Step 2: Chạy, xác nhận đỏ** — `pnpm vitest run tools/guides/test/lint-examples.test.ts`
- [ ] **Step 3: Cài đặt `lintGuideExamples`**
- [ ] **Step 4: Chạy, xác nhận xanh**
- [ ] **Step 5: Commit** — "Guides: lint ví dụ Nên / Không nên"

---

### Task 3: Sinh trang docs từ guides

**Files:**
- Create: `apps/docs/scripts/gen-guide-pages.ts`, `apps/docs/src/components/GuideExample.astro`, `apps/docs/src/components/GuideIndex.astro`
- Modify: `apps/docs/package.json` (script `assets` thêm `tsx scripts/gen-guide-pages.ts` sau `gen-screen-pages.ts`), `apps/docs/astro.config.mjs`, `apps/docs/src/components/ComponentDoc.astro`, `.gitignore`
- Test: `apps/docs/test/build.test.ts`, `tests/docs.a11y.spec.ts`
- Fixture tạm: Task này cần ít nhất một guide thật mỗi kind để build. Dùng `principles`, `navigation`, `create` ở dạng tối thiểu (đủ mục bắt buộc, mỗi trang một ví dụ `do` và một `dont`). Task 6–9 viết lại nội dung đầy đủ.

**Interfaces:**
- Consumes: `loadGuides`, `SECTIONS`, `KIND_DIR`, `Guide` (Task 1)
- Produces:
  - Trang `/foundations/<id>/`, `/ui-patterns/<id>/`, `/scenarios/<id>/`, kèm bản `/en/…`.
  - Mục lục `/ui-patterns/` và `/scenarios/`, h1 "UI patterns" / "Scenarios".
  - `apps/docs/src/guide-sidebar.json`: `{ foundationsBefore: Item[]; foundationsAfter: Item[]; uiPatterns: Item[]; scenarios: Item[] }`, với `Item = { label: string; link: string }`. `foundationsBefore` = [Principles]; `foundationsAfter` = [Layout, Responsive, Content].
  - `GuideExample.astro` props: `{ id: string; title: string; html: string; kind: "do" | "dont" | "example"; why?: string; breaks?: string[]; lang: Lang }`. Bọc `Demo.astro`. Với `dont`: thêm `data-at-dont` trên `<section>`, nhãn "Không nên" / "Don't" kèm icon `x`, dòng `why`, và danh sách `breaks` dạng `<code>`. Với `do`: nhãn "Nên" / "Do" kèm icon `check`. Màu nhãn dùng `at-badge` light danger / success, không tự đặt màu.

Mỗi trang sinh ra có:
- front matter `title: meta.title`, `description: meta.summary[lang]`;
- từng mục theo thứ tự nguồn thành `## <SECTIONS[key][lang]>`;
- chỗ `<!-- example: id -->` thay bằng `<GuideExample …/>`;
- cuối trang có mục "Ghép từ" / "Built from" (link các component trong `meta.components`) và mục "Đọc tiếp" / "Related" (link `meta.related`).

Generator chỉ xoá và ghi các file nó sinh. Với `foundations/`, nó ghi `<id>.mdx` cho 4 id foundation và **không bao giờ** xoá file khác trong thư mục đó. Nếu tên file trùng với một file Foundations viết tay đang được git theo dõi (kiểm bằng `git ls-files`) thì ném lỗi. `.gitignore` thêm `apps/docs/src/content/docs/{ui-patterns,scenarios}/`, bản `en/…` tương ứng, và 4 file foundation sinh ra (hai ngôn ngữ), cùng `apps/docs/src/guide-sidebar.json`.

Thanh bên (`astro.config.mjs`): Getting started · Foundations (`foundationsBefore`, 7 trang cũ, `foundationsAfter`) · UI patterns (mục lục + `uiPatterns`) · Scenarios (mục lục + `scenarios`) · Components · Screens · For AI · Download · Changelog.

`ComponentDoc.astro`, phần `intro`: nếu có guide nào chứa component này trong `meta.components` thì thêm dòng "Dùng trong:" / "Used in:" kèm link tới các guide đó.

- [ ] **Step 1: Viết test build** (`apps/docs/test/build.test.ts`, chung `beforeAll` với test hiện có):

```ts
it("guide pages exist in both locales with English h1", () => {
  for (const p of ["foundations/principles", "ui-patterns/navigation", "scenarios/create", "ui-patterns", "scenarios"]) {
    expect(existsSync(join(outRoot, p, "index.html")), p).toBe(true);
    expect(existsSync(join(outRoot, "en", p, "index.html")), `en/${p}`).toBe(true);
  }
  expect(norm(h1("ui-patterns/navigation"))).toBe("Navigation");
});
it("sidebar order: Principles first in Foundations, then UI patterns and Scenarios before Components", …);
it("dont example is marked and lists its broken rules", () => {
  const html = readFileSync(join(outRoot, "ui-patterns", "navigation", "index.html"), "utf8");
  expect(html).toContain("data-at-dont");
});
it("guide examples load /adtrue-ui/ under base /ui/", () => {
  const html = readFileSync(join(outSub, "ui-patterns", "navigation", "index.html"), "utf8");
  expect(html).not.toMatch(/(src|href)="\/adtrue-ui\//);
});
it("hand-written foundations pages are kept", () => {
  for (const f of ["colors", "typography", "spacing", "radius", "elevation", "motion", "icons"]) expect(existsSync(join(outRoot, "foundations", f, "index.html")), f).toBe(true);
});
it("component page links the guides that use it", () => {
  expect(readFileSync(join(outRoot, "components", "bottom-nav", "index.html"), "utf8")).toContain('href="/ui-patterns/navigation/"');
});
```

(Test cuối chạy được sau Task 5. Trong Task này dùng `app-shell`, component mà guide tạm `navigation` khai trong `components`, rồi chuyển sang `bottom-nav` ở Task 5.) Test hiện có "names stay English…" tự áp dụng cho trang mới.

- [ ] **Step 2: Thêm vào `tests/docs.a11y.spec.ts`:** `/foundations/principles/`, `/ui-patterns/`, `/ui-patterns/navigation/`, `/scenarios/create/`, `/en/ui-patterns/navigation/`. Với các trang này, `AxeBuilder` gọi thêm `.exclude("[data-at-dont] .at-doc-demo")`. Thêm một test kiểm trang `/ui-patterns/navigation/` có ít nhất một `[data-at-dont]`, để chắc phần exclude không loại nhầm toàn trang.
- [ ] **Step 3: Chạy, xác nhận đỏ** — `pnpm vitest run apps/docs/test/build.test.ts`
- [ ] **Step 4: Viết 3 guide tạm, cài đặt generator, component Astro, sửa config, `.gitignore`**
- [ ] **Step 5: Chạy, xác nhận xanh** — `pnpm vitest run apps/docs/test/build.test.ts`, rồi `pnpm --filter docs build && pnpm exec playwright test tests/docs.a11y.spec.ts`
- [ ] **Step 6: Commit** — "Docs: sinh trang Principles, UI patterns, Scenarios từ guides/"

---

### Task 4: Sinh file AI từ guides

**Files:**
- Modify: `tools/ai-gen/src/generate.ts`, `tools/ai-gen/templates/decision-tree.md`, `tools/ai-gen/templates/consumer/{AGENTS.md,SKILL.md,adtrue-ui.mdc}`
- Test: `tools/ai-gen/test/guides.test.ts`

**Interfaces:**
- Consumes: `loadGuides`, `Guide`, `SECTIONS` (Task 1)
- Produces: `AiInput.guides: Guide[]`; các file `ai/foundations/<id>.md`, `ai/ui-patterns/<id>.md`, `ai/scenarios/<id>.md`.

Định dạng một file:
- front matter `components: [..]` (giống `ai/patterns`);
- header generated;
- `# <Kind label>: <title>` (Kind label: Foundation / UI pattern / Scenario);
- `> summary.en`;
- từng mục `## <SECTIONS[key].en>` với body bản en;
- chỗ chèn ví dụ thành khối ` ```html `. Ví dụ `dont` có dòng đầu `<!-- DON'T: <why.en> Breaks: <ids|none> -->`, ví dụ `do` có `<!-- DO -->`;
- cuối file: `## Built from` (link `components/<name>.md`) và `## Related` (link tương đối tới file guide khác).

`llms.txt` thêm mục `## Design language (read before building a view the foundation does not cover)`, đặt sau "Start here". Mục này liệt kê Principles đầu tiên, rồi các foundation còn lại, UI patterns, Scenarios. `llms-full.txt` nối nội dung guide sau `tree`, trước `patterns`. `decision-tree.md` thêm nhánh đầu: "No component or screen fits → read foundations/principles.md, then the closest ui-patterns/ or scenarios/ file; build only from existing classes; run `adtrue-ui check`." Ba file consumer mỗi file thêm đúng một dòng trỏ tới `foundations/principles.md`.

- [ ] **Step 1: Viết test**

```ts
const files = generateAi(loadInputs(repo));
it("one ai file per guide", () => { for (const g of guides) expect(files[`${KIND_DIR[g.meta.kind]}/${g.meta.id}.md`], g.meta.id).toBeTruthy(); });
it("ai guide has the en sections in source order", …);
it("do/example fences are clean of adtrue-ui check; dont fences carry the DON'T comment", …);
it("llms.txt lists principles before any ui-pattern", () => {
  const t = files["llms.txt"];
  expect(t.indexOf("foundations/principles.md")).toBeGreaterThan(-1);
  expect(t.indexOf("foundations/principles.md")).toBeLessThan(t.indexOf("ui-patterns/"));
});
it("decision tree sends uncovered views to principles", () => expect(files["decision-tree.md"]).toContain("foundations/principles.md"));
```

- [ ] **Step 2: Chạy, xác nhận đỏ** — `pnpm vitest run tools/ai-gen/test/guides.test.ts`
- [ ] **Step 3: Cài đặt** (`loadInputs` gọi `loadGuides(join(repo, "guides"))`; `generateAi` thêm các file và mục ở trên)
- [ ] **Step 4: Chạy `pnpm ai`, rồi `pnpm vitest run tools/ai-gen`**. Expected: PASS, kể cả test cũ (`generate.test.ts` có thể có snapshot danh sách file, cập nhật nếu cần).
- [ ] **Step 5: Commit** gồm `ai/` đã sinh — "AI: sinh design language vào ai/"

---

### Task 5: Component `at-bottom-nav` (F2)

**Files:**
- Create: `packages/css/src/components/bottom-nav/{bottom-nav.css,meta.ts,examples/basic.html,examples/with-badge.html}`, `packages/react/src/components/bottom-nav.tsx`, `packages/react/examples/bottom-nav/basic.tsx`
- Modify: `packages/css/src/components/index.ts`, CSS index (cách đăng ký giống component khác), `packages/react/src/index.ts`, `packages/css/src/components/app-shell/app-shell.css` (chừa chỗ cho nav)
- Test: `packages/css/test/browser/nav.spec.ts`; registry và React parity tự chạy qua test hiện có

**Interfaces:**
- Produces: class `at-bottom-nav`, elements `item`, `icon`, `label`, `badge`; `group: "navigation"`; `mantine` không có (bỏ trống); `parents: ["at-shell"]`. React: `<BottomNav items={{ href: string; label: string; icon: string; current?: boolean; badge?: string | number }[]} label?: string />`. `items.length > 5` ném lỗi ở dev.

Markup:

```html
<nav class="at-bottom-nav" aria-label="Điều hướng chính">
  <a class="at-bottom-nav__item" href="/" aria-current="page"><svg class="at-icon at-bottom-nav__icon" aria-hidden="true">…</svg><span class="at-bottom-nav__label">Tổng quan</span></a>
  …
</nav>
```

Hành vi:
- Cố định đáy, chỉ hiện khi `max-width: 767px` (dưới `--at-breakpoint-md`).
- `padding-bottom: env(safe-area-inset-bottom)`.
- Mục `aria-current="page"` có màu primary, giống mục chọn của sidebar.
- Vùng chạm cao ít nhất 44px.
- Không cần JS.
- `.at-shell:has(.at-bottom-nav) .at-shell__main` có `padding-bottom` bằng chiều cao nav cộng safe-area, cũng dưới 768px.
- Meta `aria`: `nav.at-bottom-nav` yêu cầu `aria-label|aria-labelledby`.
- `mistakes`: hơn 5 mục; dùng cùng lúc bottom nav và nút mở drawer cho cùng một tập mục.

- [ ] **Step 1: Viết test Playwright** (trong `nav.spec.ts`, dùng harness như các test nav khác):

```ts
test("bottom nav shows on phones only", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 }); await page.goto(harnessUrl("bottom-nav", "basic.html"));
  await expect(page.locator(".at-bottom-nav")).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(page.locator(".at-bottom-nav")).toBeHidden();
});
test("last content of the shell is not covered by the bottom nav", async ({ page }) => {
  // basic.html đặt nav trong at-shell, cuối at-shell__main có [data-test=last]
  // cuộn xuống đáy; bottom của [data-test=last] <= top của .at-bottom-nav
});
test("items are at least 44px tall; current item uses aria-current", …);
```

- [ ] **Step 2: Chạy, xác nhận đỏ** — `pnpm build && pnpm exec playwright test packages/css/test/browser/nav.spec.ts -g "bottom nav"`
- [ ] **Step 3: Cài đặt CSS, meta, ví dụ, React, sửa app-shell**
- [ ] **Step 4: Chạy lại test trên, rồi `pnpm vitest run packages/css packages/react`** (registry, parity HTML/React). Expected: PASS
- [ ] **Step 5: Đổi guide tạm `navigation` (Task 3) sang `components: ["app-shell", "sidebar", "bottom-nav", …]`, bật lại test "component page links the guides" bằng `bottom-nav`**
- [ ] **Step 6: Commit** — "Bottom nav: thanh tab dưới đáy cho điện thoại (F2)"

---

### Task 6: Nội dung Foundations (Principles, Layout, Responsive, Content)

**Files:**
- Create/replace: `guides/foundations/{principles,layout,responsive,content}/…`; `guides/order.ts`
- Test: `tools/guides/test/content.test.ts` (tạo ở Task này, Task 7–9 bổ sung)

**Interfaces:**
- Consumes: Task 1–4.
- `content.test.ts` load `guides/` thật và kiểm:
  - `validateGuides(guides, componentNames)` trả `[]`;
  - `lintGuideExamples(guides)` trả `[]`;
  - danh sách id theo kind bằng đúng `GUIDE_ORDER`;
  - các giá trị đã chốt có mặt nguyên văn trong cả `vi.md` lẫn `en.md` (bảng dưới).

Giá trị buộc phải có (test kiểm bằng `toContain`):

| Guide | Chuỗi bắt buộc (cả vi và en) |
|---|---|
| content | `1.234.567`, `dd/mm/yyyy`, `1.234.567 ₫`, `14:30` |
| responsive | `600`, `768`, `1024`, `1280`, `1440`, `--at-breakpoint-md` |
| principles | `#5b3cc4`, `Inter` |

Nội dung theo spec §5.4:
- **principles:** 5–7 nguyên tắc, mỗi cái có lý do và một cặp ví dụ `do`/`dont`. Nguồn: phẳng, chỉ viền; màu đậm chỉ cho hành động chính, mục chọn và badge cần nổi; nền nhạt cho trạng thái phụ; mật độ (control 36px, chữ 14px); chạy không cần JS; tiếng Việt là ngôn ngữ chính; AA. Nhắc lại quyết định F3 (Inter + `#5b3cc4` thay bộ Platform 10/2026, PO duyệt 30/11/2026, Platform đồng ý) và F9 (bỏ dải gradient 6 màu ở đầu sidebar) theo đúng bản đã phát hành ở đợt 1.
- **layout:** app shell, độ rộng nội dung (`at-container`), lưới (`at-grid`), khoảng cách giữa khối (`--at-space-4`… như pattern list), page header. Mục Mở rộng: cách dựng layout hai cột chưa có.
- **responsive:** bảng breakpoint token (phone `< sm`, tablet `sm–lg`, desktop `≥ lg`); bảng thành thẻ (`data-label`); drawer so với bottom nav (link `ui-pattern/navigation`); vùng chạm 44px (`pointer: coarse`). Mục Mở rộng: viết media query bằng số đúng mốc token, vì media query không đọc được biến CSS; Tailwind dùng `--breakpoint-*`. Ghi chú mốc `1200px` trong app-shell là ngoại lệ hiện có.
- **content:** quy ước định dạng đã duyệt (spec §5.4) và văn phong: không đại từ, nút là động từ, câu lỗi nói việc cần làm. Ví dụ `dont`: nút "Bạn hãy bấm vào đây để lưu" (`breaks: []`, có `why`).

- [ ] **Step 1: Viết `content.test.ts`** với bảng chuỗi ở trên; `GUIDE_ORDER.foundation` = `["principles","layout","responsive","content"]`.
- [ ] **Step 2: Chạy, xác nhận đỏ** — `pnpm vitest run tools/guides/test/content.test.ts`
- [ ] **Step 3: Viết 4 guide (vi + en + ví dụ)**
- [ ] **Step 4: Chạy `pnpm vitest run tools/guides && pnpm ai && pnpm vitest run tools/ai-gen`**, Expected: PASS
- [ ] **Step 5: Commit** — "Guides: Principles, Layout, Responsive, Content"

---

### Task 7: UI patterns, phần 1 (Navigation, Forms, Data tables & lists, Loading, Saving)

**Files:** `guides/ui-patterns/{navigation,forms,data-tables,loading,saving}/…`, `guides/order.ts`, `tools/guides/test/content.test.ts`

Mỗi trang có đủ mục bắt buộc của ui-pattern, ít nhất 2 cặp `do`/`dont`, và `components` liệt kê đúng component trong ví dụ. Điểm bắt buộc theo từng trang (test kiểm chuỗi trong cả hai bản):

| Guide | Phải có | Chuỗi kiểm |
|---|---|---|
| navigation | Sidebar (desktop), drawer (điện thoại), bottom nav: tối đa 5 mục, mục cuối "Thêm" mở trang menu đầy đủ, `aria-current="page"`; khi nào bottom nav, khi nào drawer; breadcrumb; tabs | `at-bottom-nav`, `aria-current` |
| forms | Nhãn trên ô, xếp dọc; bắt buộc / tuỳ chọn; lỗi tại ô (`aria-invalid`, `aria-describedby`); một nút primary | `aria-invalid` |
| data-tables | Hàng lọc, bảng, phân trang, chọn nhiều, `data-label` | `data-label` |
| loading | Skeleton so với spinner so với loading overlay; ngưỡng thời gian | `at-skeleton` |
| saving | Lưu tường minh (nút) so với tự lưu; trạng thái đang lưu, đã lưu, lỗi; rời trang khi chưa lưu | — |

- [ ] **Step 1: Thêm id vào `GUIDE_ORDER["ui-pattern"]` và chuỗi kiểm vào `content.test.ts`**
- [ ] **Step 2: Chạy, xác nhận đỏ**
- [ ] **Step 3: Viết 5 guide.** `navigation` thay bản tạm của Task 3.
- [ ] **Step 4: Chạy `pnpm vitest run tools/guides && pnpm ai && pnpm vitest run tools/ai-gen`**. Expected: PASS
- [ ] **Step 5: Commit** — "Guides: UI patterns phần 1"

---

### Task 8: UI patterns, phần 2 (Empty states, Notification messaging, Degraded experiences, Progressive disclosure, Data visualization)

**Files:** `guides/ui-patterns/{empty-states,notification-messaging,degraded-experiences,progressive-disclosure,data-visualization}/…`, `guides/order.ts`, `tools/guides/test/content.test.ts`

| Guide | Phải có | Chuỗi kiểm |
|---|---|---|
| empty-states | Chưa có dữ liệu, lọc không ra kết quả, lỗi tải; mỗi loại có hành động tiếp theo | `at-empty` |
| notification-messaging | Chọn giữa alert (trong trang), notification/toast (tạm thời), dialog (chặn); mức độ màu; không chồng nhiều toast | `at-alert` |
| degraded-experiences | Chạy không JS (`:target`, `<details>`, dialog inline), `data-at-js-only`, mất mạng, thiếu quyền (403) | `data-at-js-only` |
| progressive-disclosure | Accordion, spoiler, "Nâng cao" trong form; dùng tiết chế | — |
| data-visualization | Khi nào dùng chart, stat strip, ring progress; màu series; luôn có bảng hoặc số thay thế | `at-chart` |

- [ ] **Step 1: Thêm id và chuỗi kiểm** · [ ] **Step 2: Chạy, đỏ** · [ ] **Step 3: Viết 5 guide** · [ ] **Step 4: Chạy như Task 7, xanh** · [ ] **Step 5: Commit** — "Guides: UI patterns phần 2"

---

### Task 9: Scenarios (Create, Edit, Delete, Filter, Search, View, Sign in & authorize) (F8)

**Files:** `guides/scenarios/{create,edit,delete,filter,search,view,sign-in}/…`, `guides/order.ts`, `tools/guides/test/content.test.ts`

Mỗi scenario có đủ mục bắt buộc, `related` trỏ tới các UI pattern nó dùng (ít nhất một), và mục `adtrue` là ví dụ nghiệp vụ dựng bằng HTML:

| Scenario | Ví dụ AdTRUE | `related` tối thiểu |
|---|---|---|
| create | Tạo chiến dịch quảng cáo DOOH | ui-pattern/forms, ui-pattern/saving |
| edit | Sửa playlist của một màn hình | ui-pattern/forms, ui-pattern/saving |
| delete | Xoá màn hình khỏi nhóm: xác nhận (`at-confirm`) và hoàn tác qua notification | ui-pattern/notification-messaging |
| filter | Lọc màn hình theo tỉnh, trạng thái online | ui-pattern/data-tables, ui-pattern/empty-states |
| search | Tìm chiến dịch theo tên hoặc mã | ui-pattern/empty-states |
| view | Chi tiết chiến dịch: số liệu, lịch phát | ui-pattern/data-visualization |
| sign-in (title "Sign in & authorize") | AdTRUE ID: đăng nhập; mã gửi qua email (`at-pin-input` trong `at-auth`); trang đồng ý cấp quyền OAuth (tên ứng dụng, danh sách quyền `at-list`, nút "Cho phép" filled và "Từ chối" default) | ui-pattern/forms |

Chuỗi kiểm: `sign-in` chứa `at-pin-input` và `at-auth`. Trang đồng ý OAuth chỉ ghép từ component có sẵn. Nếu không ghép được thì dừng lại và báo, không tự thêm component.

- [ ] **Step 1: Thêm id và chuỗi kiểm** · [ ] **Step 2: Chạy, đỏ** · [ ] **Step 3: Viết 7 guide** (`create` thay bản tạm của Task 3) · [ ] **Step 4: Chạy như Task 7, xanh** · [ ] **Step 5: Commit** — "Guides: Scenarios, gồm Sign in & authorize (F8)"

---

### Task 10: Changeset và kiểm tra toàn bộ

**Files:** `.changeset/design-language.md`, `tests/docs.a11y.spec.ts` (thêm mọi trang guide, cả vi lẫn en, vào `PAGES`)

- [ ] **Step 1: Mở rộng `PAGES` thành mọi trang guide**, sinh từ `GUIDE_ORDER` thay vì gõ tay
- [ ] **Step 2: Viết changeset** (minor cho mọi gói `@adtrue/*`, nội dung tiếng Việt):
  - Docs có thêm Principles, Layout, Responsive, Content, 10 UI patterns và 7 Scenarios.
  - Component `at-bottom-nav` / `BottomNav`.
  - `ai/` có thêm `foundations/`, `ui-patterns/`, `scenarios/`.
- [ ] **Step 3: Chạy `pnpm check`**. Expected: xanh toàn bộ (build, vitest, playwright, `lint:ui`)
- [ ] **Step 4: Commit** — "Design language: changeset, a11y cho mọi trang guide"
