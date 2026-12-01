# M5: bộ khởi động, eval AI, docs song ngữ, phát hành 1.0 — kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dự án khác cài được AdTRUE UI 1.0 từ GitHub Release (tarball hoặc zip dist), chạy `adtrue-ui init` để AI của dự án tự làm đúng design system, và bộ 4 đề eval chứng minh điều đó.

**Architecture:**
- Mọi file cho AI, kể cả bộ khởi động, vẫn sinh từ `tools/ai-gen`.
- Eval có một grader chung (`evals/lib`) và mỗi đề một thư mục (fixture, solution, `task.ts`). Grader render đầu ra của agent thành HTML rồi chấm bằng lint, axe, cấu trúc.
- Phát hành bằng script `tools/release/pack.ts`: ra tarball từng gói (dependency nội bộ trỏ về URL của Release) và zip dist có thư mục mang số phiên bản. Workflow chạy khi push tag `v*`.

**Tech Stack:**
- Có sẵn: pnpm 9, TypeScript, vitest, Playwright + `@axe-core/playwright`, Astro Starlight, PHP CLI (stub Drupal), Go (stdlib).
- Thêm mới: `@changesets/cli`, `fflate` (tạo zip), `stylelint` + `eslint` (peer, cho config).

**Spec:** `docs/superpowers/specs/2026-11-30-adtrue-ui-foundation-design.md` (§5.6, §8, §9, §10 dòng M5).

## Global Constraints

- Mọi `package.json` có `"private": true`, `"license": "UNLICENSED"` (AGENTS.md).
- Không đưa lên npm. Phát hành = tag git + GitHub Release gồm tarball từng gói (`adtrue-react-1.0.0.tgz`…) và `adtrue-ui-dist-<phiên bản>.zip` (§9).
- Zip có thư mục `adtrue-ui-<phiên bản>/`, file `VERSION`, `manifest.json` (phiên bản, ngày build, commit, mã băm từng file) (§9).
- Dòng `/*! AdTRUE UI <phiên bản> */` ở đầu CSS và JS, giữ cả trong bản `.min`. Đọc được lúc chạy qua `AdtrueUI.version` và `--at-version`. `ai/llms.txt` ghi số phiên bản (§9).
- Changesets chế độ "fixed": mọi gói chung một số phiên bản (§9).
- `ai/` có trong mỗi bản phát hành, cả tarball lẫn zip (§5.6).
- File trong `ai/` viết tiếng Anh, sinh tự động, không sửa tay. Docs cho người viết tiếng Việt trước, tiếng Anh ở `/en/` (§5.6, §8).
- Bộ khởi động: `AGENTS.md` mẫu nêu 10 quy tắc quan trọng nhất và trỏ tới `ai/llms.txt`; skill Claude Code `adtrue-ui` theo vòng đọc pattern → dựng → chạy bộ kiểm tra → sửa đến khi sạch; bản tương đương cho Cursor (§5.6).
- Có cấu hình Stylelint và ESLint để lỗi hiện trong editor và CI của dự án (§5.6).
- Eval: agent chỉ được đọc bộ `ai/`. Chấm bằng `adtrue-ui check` (phải sạch) và axe, chụp ảnh so với màn demo. Ngưỡng 1.0 là mọi đề sạch lint và trợ năng; mỗi lần AI sai là lỗi của tài liệu: sửa rồi giữ đề để kiểm hồi quy (§5.6).
- Docs: chân trang ghi bản quyền (đã có); có trang "Tải về" dẫn tới từng bản phát hành và "Nhật ký thay đổi"; repo public, giấy phép đóng ghi rõ (§8).
- Không tải tài nguyên ngoài lúc chạy; không lộ tên miền hay địa chỉ nội bộ trong docs (§3).
- Không commit, không push, không tạo tag hay Release khi người dùng chưa đồng ý (AGENTS.md).

## Quyết định của người viết plan

Mỗi quyết định dưới đây kèm cái giá nếu sai.

- **Tarball cài bằng URL không cần token.** Repo đang **public** (kiểm bằng `gh repo view`), nên câu hỏi mở về GitHub Packages ở §9 hết lý do. Tarball dùng URL Release công khai. *Nếu sai:* khi repo chuyển riêng tư thì phải thêm token hoặc dùng GitHub Packages.
- **Bản Stylelint/ESLint chạy đúng bộ quy tắc của `adtrue-ui check`.** Mỗi bản gọi `scanFile()` trên cả file và báo theo dòng, nên cả ba nơi cùng một kết quả. *Nếu sai:* báo lỗi theo dòng, chưa đúng cột.
- **`ai/` đi trong tarball `@adtrue/lint`** (tại `node_modules/@adtrue/lint/ai/`) và trong zip (`adtrue-ui-<v>/ai/`). Zip có thêm `bin/adtrue-ui.mjs`, là CLI đã bundle, để dự án SSR tự kiểm được. *Nếu sai:* AI tìm `ai/` ở chỗ khác. `adtrue-ui init` ghi đúng đường dẫn vào AGENTS.md nên rủi ro thấp.
- **Ảnh chụp so với màn demo được lưu cạnh nhau trong file kết quả để người xem, không chặn đạt/trượt.** Nội dung đề khác màn demo nên so pixel không có nghĩa. Thay vào đó, tiêu chí cấu trúc có chặn. *Nếu sai:* một bố cục lệch mà vẫn sạch lint có thể lọt; người duyệt kết quả phải nhìn ảnh.
- **Nhật ký thay đổi viết tay** trong `CHANGELOG.md` ở gốc repo (tiếng Việt). Changesets chỉ dùng để tăng phiên bản (`"changelog": false`). *Nếu sai:* phải tự nhớ ghi changelog; script phát hành dừng nếu thiếu mục cho phiên bản.
- **Tên miền riêng chưa chốt** (chờ PO). Đã có `DOCS_SITE`/`DOCS_BASE`, Task 9 thêm `DOCS_CNAME`. Docs công khai hiện ở GitHub Pages, như vậy đã đạt "docs công khai có link". *Nếu sai:* không có rủi ro; đổi tên miền chỉ là đặt biến.

## Review Focus

1. Dự án Next.js mới cài `adtrue-react-1.0.0.tgz` từ URL: không còn `workspace:` nào; mọi dependency `@adtrue/*` trỏ tới tarball của cùng Release → test Task 8 `tarball deps point at release URLs`.
2. Chạy `adtrue-ui init` trong repo đã có `AGENTS.md` / `.cursor/rules` riêng: giữ nguyên nội dung của dự án, chạy lại không nhân đôi khối → test Task 3 `init keeps existing content and is idempotent`.
3. Dự án SSR chép zip vào `vendor/`: mọi `url()` trong `adtrue.css` trỏ tới file có trong zip; CLI trong zip chạy được khi không có `node_modules` → test Task 8 `zip is self-contained`.
4. Người đọc trang `/en/` không gặp đoạn văn tiếng Việt ở trang viết tay; trang tiếng Việt nào cũng có bản `/en/` → test Task 9 `every page has an English twin without Vietnamese prose`.
5. Đầu ra agent thiếu file, sai cú pháp PHP/Go/TSX: grader báo tiêu chí trượt kèm lý do, không crash → test Task 4 `missing or broken output fails with a reason`.

---

### Task 1: Một số phiên bản và dấu phiên bản trong bản build

**Files:**
- Create: `.changeset/config.json`, `.changeset/README.md`
- Modify: `package.json` (devDep `@changesets/cli`; script `release:version` (`changeset version`, sync `lib.ts`, lockfile, `pnpm ai`)), `packages/js/package.json` (build: `--banner:js`, `--define:__AT_VERSION__`), `packages/js/src/index.ts` (`export const version`), `packages/css/scripts/build.ts` (banner + `--at-version`), `tools/ai-gen/src/generate.ts` (`llmsTxt`: dòng phiên bản)
- Create: `tools/version.ts`
- Test: `tools/test/version.test.ts`, `packages/js/test/core.test.ts`, `tools/ai-gen/test/generate.test.ts`

**Interfaces:**
- Produces: `releaseVersion(repo: string): string` (`tools/version.ts`): đọc `packages/css/package.json`.version, throw nếu các gói `packages/*` không cùng phiên bản. `banner(version: string): string` trả `/*! AdTRUE UI ${version} */`.
- Produces: `AdtrueUI.version` (IIFE) / `import { version } from "@adtrue/js"`; `:root { --at-version: "<v>" }` trong `@layer at.tokens`.

- [ ] **Step 1: Test hỏng.** `tools/test/version.test.ts`:
  - `"all packages share one version"`: mọi `packages/*/package.json` có `version` bằng `releaseVersion(repo)`.
  - `".changeset/config.json fixes every @adtrue package"`: `fixed` = `[["@adtrue/*"]]`, `changelog` = `false`, `privatePackages` = `{ version: true, tag: false }`.
  - `"dist files start with the banner"`, với `v = releaseVersion(repo)`: dòng đầu của `packages/css/dist/adtrue.css`, `adtrue.min.css`, `adtrue-reset.css`, `packages/js/dist/adtrue.js`, `adtrue.esm.js` là `banner(v)`; `adtrue.min.css` chứa `--at-version:"${v}"`.
  
  Thêm vào `core.test.ts`: `"exposes version"`, `version` khớp `/^\d+\.\d+\.\d+$/`. Thêm vào `generate.test.ts`: `"llms.txt states the version"`, có dòng `> Version: ${version}`.
- [ ] **Step 2: Chạy** `pnpm vitest run tools/test packages/js/test/core.test.ts tools/ai-gen/test/generate.test.ts`. Expected: FAIL. Lý do: `@adtrue/js` đang 0.2.0, các gói khác 0.1.0; chưa có banner; chưa có config.
- [ ] **Step 3: Làm.**
  - Đưa mọi gói về `0.2.0`, phiên bản cao nhất hiện có; Changesets fixed sẽ nâng chung lên 1.0.0 ở Task 11.
  - Tạo `.changeset/config.json` như test.
  - Thêm `vitest.config.ts` include `tools/test/**`.
  - Build JS lấy phiên bản từ `package.json` qua `--define:__AT_VERSION__='"<v>"'`; banner đặt bằng `--banner:js` để giữ ở dòng đầu cả khi `--minify`.
- [ ] **Step 4: Chạy** `pnpm build && pnpm vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép): `git commit -m "Một phiên bản chung, dấu phiên bản trong CSS/JS/llms.txt"`

### Task 2: Cấu hình Stylelint và ESLint trong `@adtrue/lint`

**Files:**
- Create: `packages/lint/src/stylelint.ts`, `packages/lint/src/eslint.ts`
- Modify: `packages/lint/package.json`:
  - `exports`: `"./stylelint": "./dist/stylelint.js"`, `"./eslint": "./dist/eslint.js"`.
  - Build thêm hai bundle esbuild.
  - `peerDependencies` (optional) `stylelint >=16`, `eslint >=9`; devDeps tương ứng.
- Test: `packages/lint/test/editor-configs.test.ts`

**Interfaces:**
- Consumes: `scanFile(path, content): Finding[]` (`packages/lint/src/scan.ts`), `legacyFindings` không dùng ở đây.
- Produces:
  - `@adtrue/lint/stylelint`: default export là config `{ plugins: [plugin], rules: { "adtrue/check": true } }`; plugin rule tên `adtrue/check`.
  - `@adtrue/lint/eslint`: default export là flat config mảng `[{ plugins: { adtrue }, rules: { "adtrue/check": "error" } }]` áp cho `**/*.{jsx,tsx,js,ts}`.
  - Mỗi lỗi có message dạng `${rule} ${message}` (vd `AT-COLOR-01 …`), dòng lấy từ `Finding.line`.

- [ ] **Step 1: Test hỏng.**
  - `"stylelint reports AT-COLOR-01 on a raw hex"`: `stylelint.lint({ code: ".x{color:#fff}", codeFilename: "a.css", config })` có warning chứa `AT-COLOR-01`.
  - `"stylelint passes token CSS"`: `color: var(--at-color-text)` thì 0 warning.
  - `"eslint reports AT-CLASS-01 on an unknown modifier"`: `new Linter({ configType: "flat" }).verify('export const A = () => <div className="at-btn at-btn--huge" />', config, "a.tsx")` có message chứa `AT-CLASS-01`, đúng `line`.
  - `"eslint passes registry classes"`: `at-btn at-btn--primary` thì 0 message.
- [ ] **Step 2: Chạy** `pnpm vitest run packages/lint/test/editor-configs.test.ts`. Expected: FAIL (module không tồn tại).
- [ ] **Step 3: Làm** hai file. Plugin Stylelint chạy `scanFile(file, root.toString())` một lần cho cả root. Rule ESLint chạy `scanFile` ở `Program:exit` trên `sourceCode.text`. Thêm mục "Editor and CI" vào `recipes/nextjs-app-router.md`, `recipes/nextjs-tailwind-v4.md` (template trong `tools/ai-gen/templates/recipes/`), có đoạn `stylelint.config.mjs` / `eslint.config.mjs`.
- [ ] **Step 4: Chạy** `pnpm build && pnpm ai && pnpm vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 3: Bộ khởi động `ai/consumer/` và lệnh `adtrue-ui init`

**Files:**
- Create: `tools/ai-gen/templates/consumer/AGENTS.md`, `tools/ai-gen/templates/consumer/SKILL.md`, `tools/ai-gen/templates/consumer/adtrue-ui.mdc`
- Modify: `tools/ai-gen/src/generate.ts`:
  - Sinh `consumer/AGENTS.md`, `consumer/skills/adtrue-ui/SKILL.md`, `consumer/cursor/adtrue-ui.mdc`.
  - Chỗ `{{TOP_RULES}}` lấy từ `TOP_RULES`.
  - Với file có front matter, dòng header "generated" đặt **ngay sau** khối front matter; sửa cả `patterns/*.md` (minor #24 của M4).
- Create: `packages/lint/src/init.ts`; Modify: `packages/lint/src/cli.ts` (lệnh `init`)
- Modify: `apps/docs/scripts/copy-assets.ts`: vẫn chép cả `ai/`, nên `consumer/` tự có trên docs; chỉ cần test.
- Test: `tools/ai-gen/test/consumer.test.ts`, `packages/lint/test/init.test.ts`

**Interfaces:**
- Produces: `TOP_RULES: readonly string[]` (`generate.ts`) gồm đúng 10 mã: `AT-COLOR-01, AT-COLOR-03, AT-SPACE-01, AT-TYPE-01, AT-RADIUS-01, AT-STYLE-01, AT-FONT-01, AT-CLASS-01, AT-ARIA-01, AT-NEST-01`.
- Produces: `init(opts: { cwd: string; aiDir: string; targets: ("agents" | "claude" | "cursor")[] }): { written: string[]; updated: string[] }` (`packages/lint/src/init.ts`).
  - `agents`: chèn hoặc thay khối giữa `<!-- adtrue-ui:start -->` và `<!-- adtrue-ui:end -->` trong `AGENTS.md`; tạo file nếu chưa có.
  - `claude`: ghi `.claude/skills/adtrue-ui/SKILL.md`.
  - `cursor`: ghi `.cursor/rules/adtrue-ui.mdc`.
  - Chuỗi `{{AI_DIR}}` trong mẫu được thay bằng `aiDir`, là đường dẫn tương đối từ `cwd`.
- CLI: `adtrue-ui init [--ai-dir <path>] [--only agents,claude,cursor]`. Mặc định `aiDir`:
  - `ai/` cạnh file CLI khi chạy từ zip (`bin/../ai`);
  - `node_modules/@adtrue/lint/ai` khi chạy từ gói.

- [ ] **Step 1: Test hỏng** `consumer.test.ts`:
  - `"consumer AGENTS.md lists the ten top rules"`: mỗi mã trong `TOP_RULES` xuất hiện; `TOP_RULES.length === 10`; mỗi mã có trong `rules`; có chuỗi `{{AI_DIR}}/llms.txt` và `adtrue-ui check`.
  - `"SKILL.md is a valid skill"`:
    - dòng 1 là `---`;
    - front matter có `name: adtrue-ui` và `description:` dài 1–1024 ký tự;
    - thân nêu 4 bước theo thứ tự: `patterns/`, dựng, `adtrue-ui check`, sửa đến khi `0 errors`.
  - `"cursor rule has globs"`: front matter có `globs:` gồm `**/*.{tsx,jsx,html,php,tpl.php,blade.php,css}`.
  - `"front matter comes first in patterns"`: mọi `patterns/*.md` bắt đầu bằng `---`.
- [ ] **Step 2: Test hỏng** `init.test.ts` (thư mục tạm):
  - `"init writes the three files with the ai dir"`: các file tồn tại; nội dung chứa `vendor/adtrue-ui/ai/llms.txt` khi `aiDir="vendor/adtrue-ui/ai"`.
  - `"init keeps existing content and is idempotent"`:
    - `AGENTS.md` có sẵn `# My project\n\nOwn rule.`;
    - chạy `init` 2 lần thì `Own rule.` còn, khối `adtrue-ui:start` xuất hiện đúng 1 lần;
    - `.cursor/rules/other.mdc` có sẵn thì không bị đụng.
  - `"cli init exits 0 and prints written paths"`.
- [ ] **Step 3: Chạy** `pnpm vitest run tools/ai-gen/test/consumer.test.ts packages/lint/test/init.test.ts`. Expected: FAIL.
- [ ] **Step 4: Làm.** Mẫu viết tiếng Anh. SKILL.md bắt AI:
  - đọc `{{AI_DIR}}/llms.txt` → `decision-tree.md` → pattern phù hợp;
  - dựng chỉ bằng class/token có trong `components.json`/`tokens.md`;
  - chạy `adtrue-ui check <file>` (dự án dùng zip thì `node <zip>/bin/adtrue-ui.mjs check`);
  - sửa theo mã quy tắc tới khi sạch; không được tắt quy tắc.
  
  Trang docs "Cho AI" (`apps/docs/src/content/docs/ai/index.mdx` + bản `en`) thêm mục "Bộ khởi động" hướng dẫn `adtrue-ui init`.
- [ ] **Step 5: Chạy** `pnpm build && pnpm vitest run`. Expected: PASS.
- [ ] **Step 6: Commit** (khi được phép).

### Task 4: Khung eval chung

**Files:**
- Create: `evals/lib/types.ts`, `evals/lib/criteria.ts`, `evals/lib/browser.ts`, `evals/prepare.ts`, `evals/PROMPT.md`
- Modify: `evals/grade.ts`, thành điểm vào chung `tsx grade.ts <task> <out> [--json] [--shots <dir>]`.
- Move: logic riêng của `drupal7-migrate` sang `evals/drupal7-migrate/task.ts`
- Modify: `evals/package.json`: devDeps `@playwright/test`, `@axe-core/playwright`, `@adtrue/css`, `@adtrue/react`, `react`, `react-dom`, `tsx`; script `prepare-run: tsx prepare.ts`.
- Modify: `.github/workflows/ci.yml`: chuyển `playwright install --with-deps chromium` lên **trước** `pnpm test`, vì test grader cần trình duyệt.
- Test: `evals/test/grade.test.ts`, gồm cả 3 test cũ đã chuyển sang API mới.

**Interfaces:**
- Produces (`evals/lib/types.ts`):
  ```ts
  export interface RenderedPage { name: string; html: string }
  export interface CriterionResult { pass: boolean; details: string[] }
  export interface Criterion { name: string; run(ctx: GradeContext): Promise<CriterionResult> }
  export interface GradeContext { out: string; work: string; pages: RenderedPage[]; renderError?: string }
  export interface EvalTask { id: string; demo: string; sources: string[]; render(work: string): Promise<RenderedPage[]>; criteria: Criterion[] }
  export interface GradeReport { task: string; pass: boolean; criteria: { name: string; pass: boolean; details: string[] }[] }
  export function grade(task: EvalTask, out: string, opts?: { shots?: string }): Promise<GradeReport>
  ```
  - `work` = `evals/.work/<task>/`, là bản chép đầu ra agent vào trong `evals/`. Nhờ vậy `import "@adtrue/react"` của đầu ra resolve được từ `evals/node_modules`. Thêm `evals/.work/` vào `.gitignore`.
  - `render` throw thì `renderError` được ghi; mọi tiêu chí cần `pages` trả `{ pass: false, details: ["render failed: …"] }`.
  - `demo` là id màn demo (`apps/demo-html/screens/<demo>.html`) để chụp ảnh so sánh.
- Produces (`evals/lib/criteria.ts`):
  - `sourcesClean(globs: string[]): Criterion`: chạy `packages/lint/src/cli.ts check --json` qua tsx trên các file khớp `globs` trong `work`; không file nào khớp hoặc JSON hỏng thì trượt kèm stdout. Mỗi `task.ts` truyền chính `task.sources` vào.
  - `renderedClean(): Criterion`: `scanFile` + `legacyFindings` trên từng page.
  - `axeClean(widths = [360, 1280]): Criterion`: 0 vi phạm wcag2a/wcag2aa, và không cuộn ngang ở 360.
  - `structure(name: string, check: (doc: Document, page: RenderedPage) => string[]): Criterion`: mảng rỗng là đạt.
- Produces (`evals/lib/browser.ts`): `withPage<T>(fn: (page: Page) => Promise<T>): Promise<T>` (chromium headless); `loadPage(page, html, width)` gắn `packages/css/dist/adtrue.css` bằng `addStyleTag({ path })`, không JS, chặn mọi request ra ngoài; `screenshot(html, width, file)`.
- Produces (`evals/prepare.ts`): `prepare(task: string, dir: string): void`. Chép vào `dir`:
  - `<task>/fixture/*`, `<task>/TASK.md`;
  - `ai/` (bản sinh);
  - `packages/lint/dist/cli.js` → `bin/adtrue-ui.mjs`.
  
  Không chép `solution/`.
- `evals/PROMPT.md`: lời giao việc chung cho agent (tiếng Anh). Nội dung:
  - chỉ làm trong thư mục đã chuẩn bị, chỉ đọc `ai/` và `TASK.md`;
  - chạy `node bin/adtrue-ui.mjs check`;
  - báo lại những chỗ tài liệu thiếu hoặc mâu thuẫn.

- [ ] **Step 1: Test hỏng.**
  - `"drupal7-migrate: grader passes the reference solution"` và `"fails the untouched fixture"`, `"fails a solution that drops a form field"`: 3 test cũ chuyển sang `grade(task, out)`.
  - `"missing or broken output fails with a reason"`: đầu ra rỗng, và solution có lỗi cú pháp PHP. Mọi tiêu chí `pass === false`, `details[0]` chứa `render failed` hoặc tên file thiếu; không throw.
  - `"axeClean fails an unlabeled input"`: page `<input class="at-input">` không label thì trượt, details chứa `label`.
  - `"prepare copies fixture, ai and the CLI but not the solution"`.
  - `"prepared CLI runs without node_modules"`: `node <dir>/bin/adtrue-ui.mjs check <dir>/fixture` exit ≠ 0 (fixture có lỗi) và stdout là JSON khi có `--json`.
- [ ] **Step 2: Chạy** `pnpm vitest run evals`. Expected: FAIL.
- [ ] **Step 3: Làm** theo Interfaces. Grader in bảng `Tiêu chí | Kết quả` và exit 0 chỉ khi mọi tiêu chí đạt. Có `--shots <dir>` thì lưu `<page>-360.png`, `<page>-1280.png` cạnh ảnh màn `demo`.
- [ ] **Step 4: Chạy** `pnpm vitest run evals`. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 5: Đề eval `drupal7-list`: trang danh sách có lọc và phân trang bằng Drupal template

**Files:**
- Create:
  - `evals/drupal7-list/TASK.md`;
  - `fixture/`: theme `demo` đã có AdTRUE shell (chép từ `drupal7-migrate/solution`), `templates/screen-list.tpl.php` để trống kèm comment biến;
  - `render.php`: stub Drupal, render 3 trạng thái;
  - `solution/templates/screen-list.tpl.php`, `task.ts`.
- Test: `evals/test/drupal7-list.test.ts`

**Interfaces:**
- Consumes: `EvalTask`, `sourcesClean`, `renderedClean`, `axeClean`, `structure` (Task 4); stub `tools/ai-gen/test/drupal7/stub.php`.
- Biến template `render.php` truyền vào:
  - `$screens`: mảng `['name','location','status' => 'online'|'offline','updated']`;
  - `$filters`: `['q' => string, 'status' => ''|'online'|'offline']`;
  - `$pager`: `['page' => int, 'pages' => int, 'base' => '/screens']`.
- 3 page:
  - `list`: 12 dòng, trang 2/5, lọc `status=online`;
  - `empty`: 0 dòng, có `q`;
  - `first`: trang 1/1.
- `demo: "list"`.
- `structure` đòi:
  - `form[method=get]` chứa `input[name=q]` và `select[name=status]` có label, nút submit; lọc chạy không JS.
  - `table.at-table` có `th[scope=col]` và mỗi `td` có `data-label`.
  - Trạng thái hiện bằng chấm hoặc chữ (`at-status` hoặc `at-badge`), không tô nền.
  - `nav.at-pagination` có `aria-label`, trang hiện tại `aria-current="page"`, link giữ `q` và `status` trong href.
  - Trang `empty` có `.at-empty-state` và không có `table`.
  - Trang `first` không có link "trước" hoạt động.

- [ ] **Step 1: Test hỏng:**
  - `"drupal7-list: solution passes"`;
  - `"fixture fails"`;
  - `"pager links that drop the filter fail"`: sửa solution bỏ `q` khỏi href;
  - `"empty page without empty state fails"`.
- [ ] **Step 2: Chạy** `pnpm vitest run evals/test/drupal7-list.test.ts`. Expected: FAIL.
- [ ] **Step 3: Làm** fixture, render.php, solution, task.ts. TASK.md (tiếng Anh) mô tả yêu cầu bằng lời của người dùng, không nhắc tên class.
- [ ] **Step 4: Chạy** lại. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 6: Đề eval `next-playlist-form`: form tạo playlist bằng Next.js

**Files:**
- Create:
  - `evals/next-playlist-form/TASK.md`;
  - `fixture/`: `app/playlists/new/page.tsx` stub trả `null`, `app/layout.tsx` có `AppShell`, `package.json` khai báo `@adtrue/react`;
  - `solution/app/playlists/new/page.tsx`, `render.tsx`, `task.ts`.
- Test: `evals/test/next-playlist-form.test.ts`

**Interfaces:**
- Consumes: Task 4. `render.tsx` chạy bằng tsx trong `work`: `renderToStaticMarkup(<Layout><Page searchParams={…} /></Layout>)`. Page là Server Component đồng bộ hoặc async; có `await` nếu trả Promise. Component `"use client"` có hook vẫn render được.
- 2 page:
  - `new`: không tham số;
  - `error`: `searchParams = { error: "name" }`, phải hiện lỗi ở ô tên.
- `demo: "form"`.
- `structure` đòi:
  - `form` có `action` (POST, không cần JS);
  - ô tên `required` có label;
  - mô tả `textarea`;
  - chọn màn hình là nhóm checkbox trong `fieldset` có `legend`, hoặc `multiselect` có label;
  - ngày bắt đầu `input[type=date]` có label;
  - đúng 1 nút `at-btn--primary` kiểu submit;
  - trang `error`: ô tên có `aria-invalid="true"` và `aria-describedby` trỏ tới phần tử chứa chữ lỗi.
- `sources`: `app/**/*.tsx`.

- [ ] **Step 1: Test hỏng:** `"next-playlist-form: solution passes"`, `"fixture fails"`, `"two primary buttons fail"`, `"error page without aria-invalid fails"`, `"a TSX syntax error fails with render failed"`.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.**
- [ ] **Step 4: Chạy.** Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 7: Đề eval `go-settings`: thêm khối cài đặt vào trang Go không JS

**Files:**
- Create:
  - `evals/go-settings/TASK.md`;
  - `fixture/`: `go.mod` (module `demo`, chỉ stdlib), `main.go` có cờ `-render` in HTML trang cài đặt ra stdout, `templates/layout.html` (AdTRUE shell, CSP `'self'`), `templates/settings.html` chỉ có page header;
  - `solution/templates/settings.html`, `task.ts`.
- Test: `evals/test/go-settings.test.ts`

**Interfaces:**
- Consumes: Task 4. `render` chạy `go run . -render` (cwd = `work`) với hai bộ dữ liệu:
  - `settings`: có giá trị;
  - `saved`: `?saved=1` → phải có thông báo thành công.
- `main.go` cung cấp struct `Settings{ Name string; Timezone string; Timezones []string; Notify bool; Saved bool }`.
- `demo: "settings"`.
- `structure` đòi:
  - không có `<script>`, không có thuộc tính `style=`, không có `on*=`;
  - `form[method=post]` bọc khối cài đặt trong `.at-card` có tiêu đề;
  - ô tên có label;
  - select múi giờ có label và giữ giá trị đang chọn (`selected`);
  - switch thông báo là `input[type=checkbox][role=switch]` có label và `checked` khi `Notify`;
  - nút lưu `at-btn--primary`;
  - trang `saved` có `.at-alert--success` với `role="status"`.
- `sources`: `templates/*.html`.

- [ ] **Step 1: Test hỏng:** `"go-settings: solution passes"`, `"fixture fails"`, `"an inline style fails"`, `"saved page without status alert fails"`. Test bỏ qua (`skipIf`) khi máy không có `go`, và in cảnh báo; CI ubuntu-latest có Go.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.**
- [ ] **Step 4: Chạy.** Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 8: Đóng gói phát hành

**Files:**
- Create: `tools/release/assets.ts`, `tools/release/pack.ts`, `tools/release/notes.ts`, `CHANGELOG.md`, `.github/workflows/release.yml`
- Modify:
  - `package.json`: script `release:pack: tsx tools/release/pack.ts`; devDep `fflate`.
  - `.gitignore`: `release/`.
  - `packages/lint/package.json`: `files` thêm `ai`. Bước `prepack` chép `../../ai` vào `packages/lint/ai`; `packages/lint/ai` cũng nằm trong `.gitignore`.
- Test: `tools/test/release.test.ts`

**Interfaces:**
- Consumes: `releaseVersion`, `banner` (Task 1).
- Produces (`assets.ts`):
  ```ts
  export const PACKAGES = ["tokens", "icons", "js", "css", "react", "lint"] as const
  export const REPO = "TRUEVIEWVIETNAM/adtrue-ui-foundation"
  export function tarballName(pkg: (typeof PACKAGES)[number], version: string): string // "adtrue-css-1.0.0.tgz"
  export function zipName(version: string): string // "adtrue-ui-dist-1.0.0.zip"
  export function releaseUrl(version: string, file: string): string // https://github.com/${REPO}/releases/download/v${version}/${file}
  export function assetNames(version: string): string[] // 6 tarball + zip
  ```
- Produces (`pack.ts`): `pack(opts: { repo: string; outDir: string; version: string; commit: string; date: string; baseUrl?: (file: string) => string }): Promise<string[]>`.
  - Mỗi gói:
    - `pnpm pack` vào thư mục tạm;
    - giải nén, sửa `package.json`: mọi dependency `@adtrue/<x>` (kể cả `workspace:*`) thành `baseUrl(tarballName(x, version))`; xoá `devDependencies` và `scripts`;
    - nén lại thành `outDir/tarballName(...)`.
  - Zip `outDir/zipName(version)` có gốc `adtrue-ui-<v>/` gồm:
    - `adtrue.css`, `adtrue.min.css`, `adtrue-reset.css`, `adtrue.js`, `adtrue.esm.js`;
    - `fonts/`, `icons/sprite.svg`, `brand/`, `tokens.json` (từ `packages/tokens/dist`);
    - `ai/`, `bin/adtrue-ui.mjs`;
    - `VERSION`; `manifest.json` `{ name: "adtrue-ui", version, date, commit, files: { "<đường dẫn>": "sha256-<hex>" } }` (không tự liệt kê chính nó);
    - `LICENSE.txt`: "Bản quyền thuộc ATT Việt Nam. Không cấp quyền dùng lại." kèm bản tiếng Anh.
  - Thiếu mục `## <version>` trong `CHANGELOG.md` → throw `CHANGELOG.md has no section for <v>`.
- Produces (`notes.ts`): `releaseNotes(changelog: string, version: string): string` trả nội dung mục của phiên bản.
- `release.yml`:
  - Chạy khi push tag `v*`.
  - Bước: checkout, setup node 22, corepack, `pnpm install --frozen-lockfile`, `pnpm build`.
  - Kiểm tag bằng `releaseVersion` (sai thì dừng).
  - `playwright install --with-deps chromium`, `pnpm test`, `pnpm exec playwright test --grep-invert @visual`, `pnpm release:pack`.
  - `gh release create "$TAG" release/* --notes-file <notes>` với `GH_TOKEN: ${{ github.token }}`, `permissions: contents: write`.

- [ ] **Step 1: Test hỏng** (chạy `pack` vào thư mục tạm, `baseUrl` mặc định):
  - `"pack writes every asset name"`: tên file = `assetNames(v)`.
  - `"tarball deps point at release URLs"`: trong mọi tgz, `package.json` không chứa `workspace:`; mọi dep `@adtrue/*` bằng `releaseUrl(v, tarballName(...))` và file đó nằm trong `assetNames`; có `"private": true`, `"license": "UNLICENSED"`.
  - `"lint tarball carries ai/"`: có `package/ai/llms.txt`.
  - `"zip is self-contained"`:
    - mọi entry nằm dưới `adtrue-ui-<v>/`;
    - mọi `url(...)` trong `adtrue.css` (bỏ `data:`) resolve tới entry có trong zip;
    - `manifest.json.files` khớp sha256 từng entry;
    - `VERSION` = v;
    - giải nén ra thư mục tạm không có `node_modules` thì `node bin/adtrue-ui.mjs check --json <file sạch>` exit 0.
  - `"pack refuses a version missing from CHANGELOG.md"`.
  - `"release workflow uploads the packed assets"`: `release.yml` có `on.push.tags` chứa `v*`, chạy `pnpm release:pack` và `gh release create` với `release/*`.
  - `"releaseNotes returns only that version's section"`.
- [ ] **Step 2: Chạy** `pnpm build && pnpm vitest run tools/test/release.test.ts`. Expected: FAIL.
- [ ] **Step 3: Làm.** `CHANGELOG.md` mở đầu bằng `## 0.2.0` (tóm tắt M1–M5, tiếng Việt), để test chạy được ở phiên bản hiện tại. Mục `## 1.0.0` thêm ở Task 11.
- [ ] **Step 4: Chạy.** Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 9: Docs: Tải về, Nhật ký thay đổi, song ngữ đủ, `llms.txt` trên site, tên miền riêng

**Files:**
- Create: `apps/docs/scripts/gen-release-pages.ts`: sinh `src/content/docs/download.mdx`, `en/download.mdx`, `changelog.mdx`, `en/changelog.mdx`; thêm vào `.gitignore` như các trang sinh khác.
- Modify:
  - `apps/docs/package.json`: chạy script trước dev/build như `gen-component-pages`.
  - `apps/docs/astro.config.mjs`: sidebar thêm "Tải về / Download", "Nhật ký thay đổi / Changelog".
  - `apps/docs/scripts/copy-assets.ts`: `DOCS_CNAME` đặt thì ghi `public/CNAME`.
  - `.github/workflows/pages.yml`: truyền `DOCS_CNAME: ${{ vars.DOCS_CNAME }}`.
  - `README.md`: link docs, link Releases, cách cài, `adtrue-ui init`.
  - `apps/docs/test/build.test.ts`.

**Interfaces:**
- Consumes: `assetNames`, `releaseUrl`, `tarballName`, `zipName`, `releaseNotes` (Task 8); `releaseVersion` (Task 1).
- Trang Tải về (vi/en) có:
  - phiên bản hiện tại;
  - link từng asset theo `releaseUrl`;
  - lệnh cài tarball cho Next.js (`pnpm add <url react> <url css> <url js> <url icons>`);
  - cách chép zip vào `vendor/`;
  - `adtrue-ui init`;
  - link trang Releases;
  - đoạn giấy phép đóng.
- Changelog (vi/en): nội dung `CHANGELOG.md`; trang en có ghi chú "This page is in Vietnamese."

- [ ] **Step 1: Test hỏng** trong `build.test.ts`, chạy trên `apps/docs/dist` đã build:
  - `"download page links every release asset"`: cả `/download/` và `/en/download/` chứa mọi `releaseUrl(v, name)`.
  - `"changelog page shows the current version"`.
  - `"every page has an English twin without Vietnamese prose"`:
    - mọi trang `.html` ngoài `/en/` có bản tương ứng dưới `/en/`;
    - trang `/en/` trừ `/en/changelog/` không có chữ có dấu tiếng Việt trong `main` sau khi bỏ `pre`, `code`, `iframe` và phần demo (`.at-doc-demo`).
  - `"llms.txt is served and every link resolves"`: `dist/llms.txt` tồn tại, có `> Version:`; mọi link tương đối trong nó tồn tại trong `dist/`, gồm cả `consumer/`.
  - `"CNAME only when DOCS_CNAME is set"`: unit test hàm `writeCname(pub, env)`, export từ `copy-assets.ts`.
- [ ] **Step 2: Chạy** `pnpm build && pnpm vitest run apps/docs/test`. Expected: FAIL.
- [ ] **Step 3: Làm.** Nếu test song ngữ lộ chữ Việt ở trang en (vd chuỗi nhãn trong `ComponentDoc.astro`, `ScreenDoc.astro`, `Demo.astro`), dịch tại nguồn.
- [ ] **Step 4: Chạy** `pnpm check`. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 10: Chạy eval thật với agent mới, sửa tài liệu tới khi mọi đề qua

**Files:**
- Create: `evals/results/<ngày>-<task>.md` cho mỗi lần chạy. Ảnh chụp đặt ở `evals/results/shots/<ngày>-<task>/`, chỉ commit các ảnh 360 px.
- Modify: tài liệu hoặc linter theo phản hồi (`tools/ai-gen/templates/**`, `packages/css/src/components/*/meta.ts`, `packages/lint/src/**`).

**Interfaces:**
- Consumes: `prepare` (Task 4), 4 đề: `drupal7-migrate`, `drupal7-list`, `next-playlist-form`, `go-settings`.

- [ ] **Step 1:** Với mỗi đề: `pnpm --filter evals prepare-run <task> <scratch>/eval-<task>`, thư mục nằm ngoài repo.
- [ ] **Step 2:** Giao mỗi đề cho **một agent mới** (subagent general-purpose, model mặc định), nội dung `evals/PROMPT.md`, chỉ được làm trong thư mục đó. Bốn đề độc lập nên chạy song song được.
- [ ] **Step 3:** Chấm: `pnpm --filter evals grade <task> <scratch>/eval-<task> --shots evals/results/shots/<ngày>-<task>`. Expected: exit 0.
- [ ] **Step 4:** Ghi `evals/results/<ngày>-<task>.md` theo mẫu file kết quả của drupal7-migrate:
  - bảng tiêu chí;
  - đạt ngay lần đầu hay không;
  - phần "Documentation gaps the agent reported";
  - ảnh chụp cạnh ảnh màn demo.
- [ ] **Step 5:** Mỗi tiêu chí trượt và mỗi lỗ hổng tài liệu agent báo là lỗi tài liệu:
  - viết test (quy tắc, ví dụ, mục pattern hoặc linter) tái hiện lỗi, thấy đỏ;
  - sửa tới xanh;
  - chạy lại đề đó bằng agent mới.
  
  Lặp tối đa 3 vòng mỗi đề; quá 3 vòng thì dừng và báo người dùng.
- [ ] **Step 6:** Chạy `pnpm check`. Expected: PASS, gồm test hồi quy của cả 4 đề.
- [ ] **Step 7: Commit** (khi được phép).

### Task 11: Phát hành 1.0

**Files:**
- Create: `.changeset/release-1-0.md` (major cho mọi gói `@adtrue/*`)
- Modify: `CHANGELOG.md` (mục `## 1.0.0`, ngày, tóm tắt), các `package.json` (do `pnpm release:version`), `ai/` (sinh lại)

- [ ] **Step 1:** `pnpm release:version`. Expected: mọi gói `1.0.0`; `git diff` chỉ đổi version, lockfile và `ai/` (header, `> Version: 1.0.0`).
- [ ] **Step 2:** Thêm mục `## 1.0.0` vào `CHANGELOG.md`.
- [ ] **Step 3:** `pnpm check`. Expected: PASS.
- [ ] **Step 4:** `pnpm release:pack`. Expected: 7 file trong `release/`; `unzip -l` có `adtrue-ui-1.0.0/VERSION`.
- [ ] **Step 5: DỪNG, hỏi người dùng.** Đưa danh sách asset và release notes. Chỉ khi người dùng đồng ý mới làm:
  - commit;
  - merge vào `main`;
  - `git tag v1.0.0`;
  - push tag. Workflow `release.yml` tạo GitHub Release.
- [ ] **Step 6:** Sau khi workflow xanh:
  - tải `adtrue-ui-dist-1.0.0.zip` từ Release về thư mục tạm;
  - so `manifest.json` với file thật;
  - mở trang Tải về trên docs công khai, kiểm từng link trả 200.
