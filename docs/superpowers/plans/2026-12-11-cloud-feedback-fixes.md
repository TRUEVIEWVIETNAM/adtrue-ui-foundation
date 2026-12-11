# Kế hoạch triển khai: sửa nhóm lỗi từ góp ý AdTRUE Cloud (1.16.0)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sửa 14 lỗi và mâu thuẫn mà pilot AdTRUE Cloud tìm ra: checker `@adtrue/lint`, CSS bảng / field / legend / menu, JS sắp xếp bảng, recipe Drupal 7.

**Architecture:** Mỗi task sửa một vùng có test riêng:
- `packages/lint` (chọn file, đọc class, migrate-map);
- `packages/js` + `packages/react` (behavior bảng);
- `packages/css` (component CSS);
- `tools/ai-gen/templates/recipes/drupal7` (recipe).

Tài liệu nguồn nằm ở `guides/`, `packages/*/meta.ts`, `packages/lint/src/rules.ts`, `tools/ai-gen/templates`. Thư mục `ai/` sinh lại bằng `pnpm ai`, không sửa tay.

**Tech Stack:** TypeScript, Vitest, Playwright (harness `packages/css/test/browser/harness.ts`), PHP CLI (test recipe Drupal 7), changesets.

**Spec:** `docs/superpowers/specs/2026-12-11-cloud-feedback-fixes-design.md`

## Global Constraints

- Bản minor `1.16.0`. Không đổi tên, không bỏ class, token, prop hay rule ID.
- Biến CSS `--at-`, class `at-`. Không tải tài nguyên ngoài. Đạt WCAG AA.
- Tên component, mục và tiêu đề luôn tiếng Anh. Nội dung `/vi` tiếng Việt, `ai/` và bản `/` tiếng Anh.
- TDD: test trước. `pnpm check` xanh trước khi báo xong. Chạy `pnpm ai` sau khi sửa nguồn tài liệu.
- Không thêm phụ thuộc mới vào `@adtrue/lint`: glob tự viết.
- **Không commit, không push khi người dùng chưa yêu cầu** (AGENTS.md). Bước "Commit" trong từng task chỉ làm khi đã được cho phép; nếu chưa, bỏ qua và để thay đổi ở working tree.

## Review Focus

1. **Không có `.adtrue-uiignore`, file rỗng, hoặc chỉ có dòng `#`:** checker chạy bình thường, không lỗi. (Task 1)
2. **Người dùng truyền thẳng một file bị bỏ qua mặc định** (`check libraries/tabler/tabler.min.css`): file vẫn được quét. (Task 1)
3. **`data-at-sort="client"` nhưng `th` không có `data-col`:** link vẫn đi theo `href`, không bị chặn rồi bỏ đó. (Task 4)
4. **Menu `at-menu` trong ô cuối của bảng khi `at-table-wrap` cuộn ngang (≥768px):** menu mở ra không bị khung cuộn cắt. Nếu test này đỏ mà không sửa được trong CSS, dừng lại và báo người dùng; không bỏ ý 16. (Task 5)
5. **`at-field__error` có icon vẫn là hàng flex** (icon cạnh chữ); hint chỉ có chữ và `<em>` thì chảy thành một đoạn. (Task 5)

---

### Task 1: Checker chọn file đúng (ý 1, 4)

**Files:**
- Create: `packages/lint/src/ignore.ts`
- Modify: `packages/lint/src/cli.ts:12-34` (`EXTENSIONS`, `SKIP_DIRS`, `walk`, đọc cờ `--ignore`), `USAGE`
- Test: `packages/lint/test/cli.test.ts`

**Interfaces:**
- Produces: `loadIgnore(cwd: string, extra: string[]): (relPath: string, isDir: boolean) => boolean` trong `ignore.ts`.
  - Glob: `*` khớp trong một đoạn, `**` khớp nhiều đoạn, `?` một ký tự.
  - Mẫu không có `/` khớp tên của bất kỳ đoạn nào (như `.gitignore`). Mẫu có `/` khớp đường dẫn tương đối từ `cwd`, dùng `/`.
  - Mẫu kết thúc bằng `/` chỉ khớp thư mục.
- Mặc định luôn có: `*.min.css`, `*.min.js`, `libraries/`. Cộng với các dòng của `<cwd>/.adtrue-uiignore` (bỏ dòng trống và dòng `#`), cộng các giá trị `--ignore`.
- `walk(path, isRoot)`: đường dẫn gốc do người dùng truyền vào không bao giờ bị bỏ qua.

- [ ] **Step 1: Viết test đỏ** trong `describe("adtrue-ui check")`, mỗi test dùng một `mkdtempSync` làm `cwd` (spawn với `cwd`):
  - `"skips *.min.css and libraries/ by default"`: `libraries/tabler/x.css` và `a.min.css` có `color:#f00`, `ok.css` sạch. Kỳ vọng `status 0`, output không chứa `libraries` hay `a.min.css`.
  - `"an explicitly passed ignored file is still scanned"`: `check <dir>/a.min.css`. Kỳ vọng `status 1`, có `AT-COLOR-01`.
  - `"--ignore and .adtrue-uiignore add patterns"`: `.adtrue-uiignore` chứa `# chú thích`, dòng trống, `legacy/`; truyền thêm `--ignore "**/old-*.css"`. Cả `legacy/a.css` và `x/old-b.css` bị bỏ qua.
  - `"empty .adtrue-uiignore is fine"`: file rỗng, `status 0`.
  - `"reads .inc, .module, .install and .theme as PHP"`: mỗi đuôi một file `<div style="color:#f00"></div>`. JSON có đủ 4 file.
- [ ] **Step 2: Chạy** `pnpm vitest run packages/lint/test/cli.test.ts`. Kỳ vọng: 5 test mới FAIL.
- [ ] **Step 3: Viết `ignore.ts`, nối vào `walk`, thêm 4 đuôi vào `EXTENSIONS`, thêm `[--ignore <glob>]` vào `USAGE`** (cả hai chỗ in usage).
- [ ] **Step 4: Chạy lại.** Kỳ vọng: PASS cả file.
- [ ] **Step 5: Commit** (chỉ khi được phép): `Checker: bỏ qua thư viện vendor, --ignore, .adtrue-uiignore, đuôi PHP của Drupal`.

### Task 2: Checker đọc class đúng trong JS và PHP (ý 3, 6)

**Files:**
- Modify: `packages/lint/src/cli.ts:114-117` (nhánh `--migrate`)
- Modify: `packages/lint/src/migrate.ts:96-98, 176-178` (`tokens` của thuộc tính `class`)
- Modify: `packages/lint/src/scan.ts:196-200` (style inline)
- Test: `packages/lint/test/migrate.test.ts`, `packages/lint/test/rules.test.ts` (hoặc file test của `scanFile` đang có luật AT-STYLE-01)

**Interfaces:**
- Consumes: `legacyFindings(file, raw, ctx)`, `tailwindFindings(file, raw, ctx)`, `markupOf(path, text)` (không đổi chữ ký).
- Với `--migrate`: file khớp `/\.(?:js|mjs|cjs|ts)$/` đưa **nguyên văn bản** vào `legacyFindings`. `tailwindFindings` vẫn nhận `markupOf(...)`. File khác không đổi.

- [ ] **Step 1: Viết test đỏ:**
  - `"jQuery HTML strings and addClass in a .js file are reported with --migrate"`: CLI trên thư mục tạm có `a.js` gồm `$('<div class="btn btn-primary">')` và `$(el).addClass('btn-primary')`. JSON có `AT-MIGRATE-01` ở dòng 1 và dòng 2.
  - `"PHP variables inside a class string are not classes"`: `legacyFindings` + `tailwindFindings` trên `<?php $o = '<a class="seg' . ($active ? ' is-now' : '') . '">'; ?>` cùng `class="x <?php print $row; ?>"`. Không finding nào có message chứa `"active"` hay `"row"`.
  - `"PHP in a style custom property is not a bad declaration"`: `scanFile("p.tpl.php", '<div style="--x: <?php print $x; ?>"></div>')` không có `AT-STYLE-01`. Còn `style="color: <?php print $c; ?>"` vẫn có `AT-STYLE-01`.
- [ ] **Step 2: Chạy** `pnpm vitest run packages/lint/test/migrate.test.ts packages/lint/test/rules.test.ts`. Kỳ vọng: FAIL đúng 3 test mới.
- [ ] **Step 3: Sửa:**
  - `cli.ts` chọn văn bản theo đuôi file.
  - `migrate.ts`: thuộc tính `class` áp `blankVars` sau `blankExpr`. Thêm một bước blank cho đoạn nối PHP: từ `' .` / `" .` đến `. '` / `. "`, kể cả phần trong ngoặc.
  - `scan.ts`: trước `inlineDeclarations`, thay `<?php … ?>` / `<?= … ?>` trong giá trị `style` bằng một token giả, ví dụ `0`.
- [ ] **Step 4: Chạy lại cả `packages/lint/test`.** Kỳ vọng: PASS. Test hiệu năng 40k dòng vẫn dưới 3 s.
- [ ] **Step 5: Commit** (chỉ khi được phép): `Checker --migrate: quét chuỗi HTML trong JS, không đọc biến PHP thành class`.

### Task 3: Tiền tố `adtrue-*`, `form-item` và tài liệu luật (ý 2, 7, phần checker của ý 33)

**Files:**
- Modify: `packages/lint/src/migrate-map.json` (bỏ prefix `{"from": "adtrue-", ...}`, thêm mục chính xác)
- Modify: `packages/lint/src/rules.ts` (AT-MIGRATE-01 `statement` / `fix`, AT-FONT-01 `statement`)
- Modify: `tools/ai-gen/templates/recipes/migrate-from-tabler-bootstrap.md`, `tools/ai-gen/templates/recipes/drupal7-tabler.md`
- Test: `packages/lint/test/migrate.test.ts`

**Interfaces:**
- Mục mới trong `entries`, mỗi mục cho một tên `adtrue-*` trong `test/fixtures/adtrue-tabler-classes.txt` chưa có mục chính xác (64 tên; không tính tên bắt đầu `adtrue-ai-` / `adtrue-auth-`).
  - Dạng: `{ "from": "<tên>", "kind": "class", "source": "adtrue_tabler", "note": "<note của prefix adtrue- cũ>" }`. Không có `to`.
  - Sinh bằng script một lần, không viết tay. Sau đó kiểm `"every map target is a real registry class"` vẫn qua với mục không có `to`; nếu không qua, xem các mục `adtrue_tabler` hiện có không có `to` để làm theo.

- [ ] **Step 1: Viết test đỏ:**
  - `"a project class with the adtrue- prefix that the old theme never had is not reported"`: `legacyFindings("p.tpl.php", '<div class="adtrue-my-new-block">')` trả `[]`.
  - `"real old adtrue_tabler classes are still reported"`: `adtrue-heat-cell` và `adtrue-stat` mỗi cái có 1 finding.
  - `"form-item classes kept next to at-field are not reported"`: `<div class="at-field form-item form-type-textfield form-item-name">` qua `legacyFindings` + `tailwindFindings` trả `[]`.
  - `"AT-FONT-01 documents the Tabler coexistence window"`: `ruleById.get("AT-FONT-01")!.statement` chứa `recipes/migrate-from-tabler-bootstrap.md`.
  - `"AT-MIGRATE-01 says projects may use their own prefix"`: AT-MIGRATE-01 `statement` chứa `own prefix`.
- [ ] **Step 2: Chạy** `pnpm vitest run packages/lint/test/migrate.test.ts`. Kỳ vọng: FAIL các test mới. Test `form-item` có thể đã PASS; nếu vậy giữ làm test hồi quy.
- [ ] **Step 3: Sửa map, `rules.ts` và hai recipe.** Nội dung tiếng Anh:
  - AT-FONT-01: "While a page set moves from Tabler / Bootstrap by the migration recipe, Tabler may load next to AdTRUE UI; the recipe's last step removes it, and `check` keeps reporting the tag until then."
  - AT-MIGRATE-01: "Classes a project writes for its own layout use the project's own prefix (for example `cloud-`), styled with tokens; only the old theme's real class names are reported."
  - Hai recipe: thêm một đoạn ngắn mỗi ý, liên kết sang AT-FONT-01 / AT-MIGRATE-01.
- [ ] **Step 4: Chạy** `pnpm vitest run packages/lint tools/ai-gen`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (chỉ khi được phép): `Checker: chỉ báo class adtrue-* có thật của theme cũ; ghi giai đoạn chạy song song Tabler`.

### Task 4: Sắp xếp bảng theo link mặc định và hiện chọn cột (ý 14, 15)

**Files:**
- Modify: `packages/js/src/behaviors/table.ts:19-36, 64-70`
- Modify: `packages/react/src/components/table.tsx:13-22` (prop `clientSort`)
- Modify: `packages/css/src/components/table/examples/{basic,states,longtext}.html` và `packages/react/examples/table/{basic,states,longtext}.tsx`. Ví dụ đang sắp xếp tại chỗ thì thêm `data-at-sort="client"` / `clientSort`. Trong `basic`, `fieldset.at-table__columns` thêm `data-at-js-only hidden`.
- Modify: `apps/demo-html/screens/list.html`, `apps/demo-next/app/screens/list/page.tsx` (giữ hành vi hiện tại bằng `client`)
- Modify: `packages/css/src/components/table/meta.ts:89` (`noJs`), `guides/ui-patterns/data-tables/{en,vi}.md`, `guides/ui-patterns/degraded-experiences/{en,vi}.md`
- Test: `packages/css/test/browser/table.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Giá trị `data-at-sort` trên `[data-at-table]`:
  - không có: không chặn click, link chạy;
  - `"client"`: chặn và sắp xếp tại chỗ (code cũ);
  - `"external"`: chặn và phát `at:sort` `{ column, direction }` (như cũ).
- Với `client` / `external`: nếu `th` không có `data-col` thì **không** chặn click.
- `DataTableProps.clientSort?: boolean`: đặt `data-at-sort="client"`. `onSortChange` vẫn đặt `"external"` và thắng nếu có cả hai.
- Khi gắn behavior: mọi `.at-table__toolbar[data-at-js-only]` và `.at-table__columns[data-at-js-only]` trong `wrap` có `hidden = false`. Không đụng `.at-table__bulk`.

- [ ] **Step 1: Viết test đỏ:**
  - `table.spec.ts` `"default sort follows the link"`: trang `basic.html` có JS. Gỡ `data-at-sort` bằng `page.evaluate` trước khi bấm. Bấm `.at-table__sort` của cột `name`. Kỳ vọng `page.url()` chứa `?sort=name`.
  - `table.spec.ts` `"client sort without data-col follows the link"`: đặt `data-at-sort="client"`, gỡ `data-col` khỏi `th`, bấm. URL đổi.
  - `table.spec.ts` `"column chooser marked data-at-js-only shows once JS runs"`: có JS thì `.at-table__columns` visible; không JS thì hidden.
  - `table.spec.ts`: test `"sort toggles aria-sort…"` hiện có vẫn qua, nhờ ví dụ đã có `client`.
  - `components.test.tsx` `"DataTable clientSort sets data-at-sort=client; onSortChange wins"`.
- [ ] **Step 2: Chạy** `pnpm playwright test packages/css/test/browser/table.spec.ts` và `pnpm vitest run packages/react/test/components.test.tsx`. Kỳ vọng: test mới FAIL.
- [ ] **Step 3: Sửa** `table.ts`, `table.tsx`, ví dụ, màn demo và tài liệu.
  - `noJs` và `data-tables`: link là mặc định. `data-at-sort="client"` để sắp xếp tại chỗ khi mọi dòng đã có trên trang (không phân trang). `external` khi framework giữ dữ liệu.
  - `degraded-experiences`: thay "The framework reveals them once it runs" bằng "Each behavior reveals its own controls when it runs: the column chooser and table toolbar (table), the color-scheme toggle, copy and reveal buttons. The bulk bar stays hidden until a row is selected." Bản `vi` dịch tương ứng.
- [ ] **Step 4: Chạy lại** hai lệnh ở Step 2, cộng `pnpm vitest run packages/react/test/parity-static.test.tsx`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (chỉ khi được phép): `Table: tiêu đề sắp xếp đi theo link mặc định, data-at-sort="client" để sắp xếp tại chỗ; tự hiện thanh chọn cột`.

### Task 5: CSS bảng, field, legend, menu (ý 16, 17, 18, 28, 30)

**Files:**
- Modify: `packages/css/src/components/table/table.css`:
  - dòng 44-45: `thead th` bỏ `white-space: nowrap`; thêm `nowrap` cho `th.at-table__num`, `th.at-table__actions`, `th.at-table__select`;
  - dòng 175-178 và 255-258: gộp thành `@media (min-width: 768px) { .at-table-wrap { overflow-x: auto; } }`.
- Modify: `packages/css/src/components/{radio-card,checkbox-card,radio,checkbox}/*.css`: legend thêm `float: none`.
- Modify: `packages/css/src/components/form-field/form-field.css:24-35`: `display: block` mặc định; khi `:has(> .at-icon)` thì `display: flex; align-items: flex-start; gap: var(--at-space-1)`.
- Modify: `packages/css/src/components/dropdown-menu/dropdown-menu.css:7`: `.at-menu__trigger { cursor: pointer; }`.
- Test: tạo `packages/css/test/browser/cloud-feedback.spec.ts` (theo mẫu `table.spec.ts`, dùng `harnessUrl`).

**Interfaces:** không có. Chỉ CSS. Class giữ nguyên.

- [ ] **Step 1: Viết test đỏ** trong `cloud-feedback.spec.ts`, project `light`:
  - `"table wrap scrolls sideways from 768px"`: `table/basic.html` ở 1024px. `getComputedStyle(wrap).overflowX === "auto"`.
  - `"header cells wrap; num and actions headers do not"`: `th[data-col=name]` có `whiteSpace === "normal"`, `th.at-table__num` có `nowrap`.
  - `"a menu in the last table row is not clipped by the scrolling wrap"`: 1024px. Chèn `<details class="at-menu" open><summary class="at-menu__trigger">…</summary><div class="at-menu__content">…</div></details>` vào ô actions của dòng cuối. `document.elementFromPoint` tại tâm `.at-menu__content` nằm trong menu. Nếu đỏ và không sửa được trong CSS: dừng, báo người dùng (Review Focus 4).
  - `"group legends do not float into the card grid"`: `radio-card/basic.html` và `checkbox-card/basic.html` 1000px, với `<style>legend{float:left}</style>` chèn thêm (giả lập reboot Bootstrap). Mọi thẻ cùng `y`, thẻ đầu có `x` bằng `x` của fieldset.
  - `"hint text with inline elements flows as one paragraph"`: chèn `<p class="at-field__hint">Gõ <em>%name</em> rồi bấm</p>` vào `form-field/basic.html`. `display === "block"`. `<em>` cùng dòng và nằm ngay sau chữ trước nó (khoảng cách nhỏ hơn 6px).
  - `"error with an icon stays a flex row"`: `.at-field__error` có `.at-icon` trong `form-field` (ví dụ `ff-2-e`) có `display === "flex"`.
  - `"menu triggers show a pointer"`: `dropdown-menu/basic.html` và `topbar/account.html`. Mọi `.at-menu__trigger` có `cursor === "pointer"`.
- [ ] **Step 2: Chạy** `pnpm --filter @adtrue/css build && pnpm playwright test packages/css/test/browser/cloud-feedback.spec.ts`. Kỳ vọng: FAIL, trừ test menu trong bảng có thể đã xanh.
- [ ] **Step 3: Sửa CSS** như mục Files.
- [ ] **Step 4: Chạy lại**, rồi chạy `pnpm playwright test packages/css/test/browser` (bao gồm `table.spec.ts` với sticky-first-col / sticky-header và `tests/visual` nếu có snapshot bảng). Kỳ vọng: PASS. Snapshot thay đổi do tiêu đề xuống dòng thì cập nhật và ghi vào "Thay đổi giao diện" ở Task 7.
- [ ] **Step 5: Commit** (chỉ khi được phép): `CSS: bảng cuộn ngang từ 768px, tiêu đề cột xuống dòng, legend không float, hint chảy chữ, menu có con trỏ`.

### Task 6: Recipe Drupal 7 giữ class `form-item` (ý 33)

**Files:**
- Modify: `tools/ai-gen/templates/recipes/drupal7/template.php:166-211` (`ADTRUE_THEME_form_element`)
- Modify: `tools/ai-gen/templates/recipes/drupal7-tabler.md` (một dòng giải thích)
- Test: `tools/ai-gen/test/drupal7.test.ts:42, 171`

**Interfaces:**
- Wrapper `at-field` (mọi nhánh trừ `#adtrue_group`) có thêm `form-item form-type-<type> form-item-<name>`. Như core: `<type>` và `<name>` qua `drupal_html_class()` (`strtr('_' → '-')` + `[#parents]` nối `-`). Nếu `stub.php` chưa có `drupal_html_class` thì thêm stub.
- Nhóm radios / checkboxes thêm `form-wrapper` trên `at-field`.

- [ ] **Step 1: Sửa test thành đỏ:**
  - Dòng 42 đổi thành `expect(document.querySelector("#edit-name")!.closest(".form-item.form-type-textfield.form-item-name.at-field")).toBeTruthy()`.
  - Dòng 171 (`"opt-in by form_id…"`) đổi `not.toContain("form-item")` thành kiểm có `at-field`, và `form-item` nằm trên cùng phần tử với `at-field`.
  - Thêm `"opted-in form passes check --migrate"`: `legacyFindings("form.html", html)` trả `[]`.
- [ ] **Step 2: Chạy** `pnpm vitest run tools/ai-gen/test/drupal7.test.ts`. Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa `template.php`.** Comment một dòng: "Core class names stay: misc/states.js and autocomplete find fields by them."
- [ ] **Step 4: Chạy lại.** Kỳ vọng: PASS, không có PHP warning.
- [ ] **Step 5: Commit** (chỉ khi được phép): `Recipe Drupal 7: giữ form-item cạnh at-field để #states chạy`.

### Task 7: Changeset, sinh lại `ai/`, kiểm toàn bộ

**Files:**
- Create: `.changeset/cloud-feedback-fixes.md`
- Generated: `ai/` (qua `pnpm ai`)

- [ ] **Step 1: Viết changeset** cho `"@adtrue/lint"`, `"@adtrue/js"`, `"@adtrue/css"`, `"@adtrue/react"`, cùng mức `minor`. Nội dung tiếng Việt, theo giọng CHANGELOG, mỗi task một gạch đầu dòng. Có mục **Thay đổi giao diện**:
  - tiêu đề sắp xếp mặc định đi theo link; bảng nào sắp xếp tại chỗ thì thêm `data-at-sort="client"` / `clientSort`;
  - tiêu đề cột bảng xuống dòng;
  - bảng cuộn ngang từ 768px;
  - checker không còn báo class `adtrue-*` lạ.
- [ ] **Step 2: Chạy** `pnpm ai`. Kiểm `git diff --stat ai/` có `rules.md`, `components/table.md`, `recipes/`.
- [ ] **Step 3: Chạy** `pnpm check`. Kỳ vọng: build, vitest, playwright, `lint:ui` đều xanh.
- [ ] **Step 4: Chạy thử trên file mẫu của Cloud:** `node packages/lint/dist/cli.js check <thư mục tạm có a.js, b.inc, d.tpl.php, libraries/tabler/tabler.min.css> --migrate`. Kỳ vọng:
  - không có `libraries`;
  - có `.inc` và jQuery;
  - không có `active`;
  - không có AT-STYLE-01 sai;
  - không có `adtrue-my-new`.
- [ ] **Step 5: Commit** (chỉ khi được phép). Không tự chạy `release:version`: phát hành là bước riêng khi người dùng yêu cầu.
