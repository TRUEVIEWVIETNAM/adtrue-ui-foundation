# Kế hoạch triển khai: góp ý AdTRUE Cloud đợt 3, nhóm C (checker)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `adtrue-ui check --migrate` báo đủ và đúng hơn trên code Drupal của Cloud: không bỏ sót class cũ trong closure, mảng, chuỗi nối; không báo nhầm; cho đánh dấu khối code theme cũ và vùng theo design system khác; JSON chỉ ra hàm chứa finding.

**Architecture:** Mọi thay đổi nằm trong `packages/lint`:
- đọc class cũ: `src/migrate.ts` (`legacyFindings`), map `src/migrate-map.json`, rule mới trong `src/rules.ts`;
- ARIA trong chuỗi PHP: `src/components.ts` (`checkStructure`);
- khối theme cũ: `src/ignore-comments.ts` (cùng chỗ đọc comment bỏ qua);
- `[foreign]`, vendor theo tên: `src/ignore.ts`, `src/cli.ts`;
- `scope` của finding: module mới `src/scope.ts`, gắn ở `cli.ts`.

Test: `test/migrate.test.ts`, `test/components.test.ts`, `test/ignore-comments.test.ts`, `test/ignore.test.ts`, `test/cli.test.ts` (chạy `dist/cli.js`, `beforeAll` build), fixture dạng chuỗi hoặc thư mục tạm (`mkdtempSync`).

**Tech Stack:** TypeScript, Vitest, linkedom (`parseHTML`).

**Spec:** `docs/superpowers/specs/2026-12-15-cloud-feedback-batch3-design.md`, mục "Nhóm C".

## Global Constraints

- Bản **minor 1.17.0** cho `@adtrue/lint`. Rule mới được phép; không đổi tên, không bỏ rule ID; không đổi `level` của rule có sẵn.
- `check` (không `--migrate`) không được báo thêm gì mới trên code đang sạch, trừ `AT-IGNORE-01` cho `legacy-start` không đóng.
- Thứ tự và định dạng output text giữ nguyên; dòng mới chỉ thêm vào stderr cuối.
- JSON: chỉ thêm trường, không đổi trường có sẵn.
- Tài liệu rule (`rules.ts`) viết tiếng Anh; `ai/` sinh bằng `pnpm ai`.
- TDD; cuối cùng `pnpm ai` và `pnpm check` xanh (`pnpm lint:ui` trên chính repo vẫn sạch).
- **Không commit, không push khi người dùng chưa yêu cầu.**

## Review Focus

1. **Chuỗi class nối biến hợp lệ của DS (`'at-btn at-btn--' . $variant`):** không ra AT-MIGRATE-03 (tiền tố `at-` không phải họ class cũ). Test ở Task 3.
2. **Mảng không phải class có chữ trùng tên class cũ (`array('row', 'col')` là tên cột DB, `['active', 'inactive']` là trạng thái):** chỉ báo khi ít nhất một phần tử là class cũ **có trong map** và mảng nằm trong ngữ cảnh class (tham số của hàm có tên chứa `class` / `link` / `button`, hoặc mọi phần tử là class cũ); `array('row')` đứng một mình trong `db_select` không bị báo. Test ở Task 3.
3. **`legacy-start` / `legacy-end` lồng nhau hoặc `legacy-end` không có `legacy-start`:** không ném lỗi; `legacy-end` thừa ra `AT-IGNORE-01`. Test ở Task 4.
4. **File vendor theo tên nhưng được truyền thẳng làm đối số:** vẫn quét (như license header). Test ở Task 6.
5. **`scope` với hàm PHP lồng closure, method của class, hàm JS gán (`Drupal.behaviors.x = { attach: function () {} }`):** trả tên gần nhất có ý nghĩa (`attach`, `MyClass::render`, `$section`); không ném lỗi với ngoặc nhọn trong chuỗi. Test ở Task 5.

---

### Task 1: Class cũ trong `#markup` / `#prefix` của closure (57, 60 phần `#prefix`)

**Files:**
- Modify: `packages/lint/src/migrate.ts`
- Test: `packages/lint/test/migrate.test.ts`

- [ ] **Step 1: Viết test đỏ** `"closure markup strings are read"`:
  ```php
  $section = function () use ($x) {
    return array('#markup' => '<div class="box-header with-border"><h3 class="box-title">' . t('A') . '</h3></div>');
  };
  $form['a'] = array('#prefix' => '<div class="col-md-6">', '#suffix' => '</div>');
  ```
  `legacyFindings("device_form.inc", src, ctx)` có finding cho `box-header`, `with-border`, `box-title`, `col-md-6` đúng dòng / cột.
- [ ] **Step 2: Chạy** `pnpm vitest run packages/lint/test/migrate.test.ts -t closure`. Kỳ vọng: FAIL.
- [ ] **Step 3: Tìm nguyên nhân gốc** (in finding trước / sau từng bước tiền xử lý: bỏ comment, `blankExpr`, `markupOf`). Nghi vấn ban đầu: `blankExpr` (`\{[^{}]*\}`) hoặc bước nào đó xoá cả thân closure không lồng ngoặc. Ghi một dòng nguyên nhân vào comment của chỗ sửa.
- [ ] **Step 4: Sửa đúng chỗ đó** (biểu thức template chỉ được blank bên trong giá trị `class="…"`, không trên toàn file). Chạy lại test và toàn bộ `migrate.test.ts`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `check --migrate: đọc class trong closure PHP (57)`.

### Task 2: Thuộc tính sau đoạn nối chuỗi PHP (52)

**Files:**
- Modify: `packages/lint/src/components.ts` (`checkStructure`, trước `parseHTML`)
- Test: `packages/lint/test/components.test.ts`

- [ ] **Step 1: Viết test đỏ** `"aria-label after a PHP concatenation inside a tag is read"`:
  `$out = '<a class="at-icon-btn" href="' . url('x') . '"' . helper() . ' aria-label="Sửa">' . icon() . '</a>';` → `checkStructure` không ra AT-ARIA-01 cho `at-icon-btn`. Đối chứng: cùng chuỗi bỏ `aria-label` thì vẫn ra.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL ở câu đầu.
- [ ] **Step 3: Sửa:** hàm `blankConcat(text: string): string`: trong mỗi thẻ mở (từ `<tag` tới `>`), thay đoạn `'\s*\.\s*<biểu thức>\s*\.\s*'` (cả dạng `"`) bằng khoảng trắng cùng độ dài, giữ offset. Áp vào `marked` trước `parseHTML`. Thẻ chỉ có `'.` ở cuối (`'<a class="x"' . $attrs . '>'`) vẫn được coi là template như hiện nay (không báo).
- [ ] **Step 4: Chạy lại** cùng toàn bộ `components.test.ts`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `AT-ARIA-01: đọc thuộc tính sau đoạn nối chuỗi PHP (52)`.

### Task 3: Rule AT-MIGRATE-03 và họ `box-*` (60, 66)

**Files:**
- Modify: `packages/lint/src/rules.ts` (rule mới), `src/migrate.ts`, `src/migrate-map.json` (tiền tố `box-`)
- Test: `packages/lint/test/migrate.test.ts`, `test/rules.test.ts`

**Interfaces:**
- Produces: rule `AT-MIGRATE-03`, `level: "warn"`, `category: "migrate"`, `mode: "migrate"`, title "Legacy class names in string lists and class strings built by concatenation". Finding mang `ruleId: "AT-MIGRATE-03"`, `fix` là đích trong map (như AT-MIGRATE-01) hoặc lời khuyên "Build the class list from static strings so it can be checked".
- `legacyFindings` trả thêm finding AT-MIGRATE-03 (cùng danh sách, cùng thứ tự sắp xếp).

- [ ] **Step 1: Viết test đỏ:**
  - `"string arrays passed to helpers are read"`: `upload_content_link_html($url, t('Huỷ'), array('btn', 'btn-primary'))` → AT-MIGRATE-03 cho `btn`, `btn-primary`, kèm đích `at-btn` / `at-btn--filled`.
  - `"concatenated legacy family is reported"`: `'<div class="col-md-' . $width . '">'` và `$c = 'col-md-' . $w;` → AT-MIGRATE-03 ở `col-md-`.
  - `"concatenated class attribute is reported as uncheckable"`: `'<div class="' . $class . ' ">'` → AT-MIGRATE-03, message chứa "built by concatenation".
  - `"box family is complete"`: `class="box-footer"`, `box-header`, `box-tools` → AT-MIGRATE-01 (map có tiền tố `box-`).
  - Không báo nhầm: `'at-btn at-btn--' . $v`; `db_select('node')->fields('n', array('nid', 'title'))`; `array('row')` trong `db_query`; `'cloud-now-sync ' + box[0]` trong `.js` (66: không có AT-MIGRATE-01 cho `box`).
  - `rules.test.ts`: `ruleById.get("AT-MIGRATE-03")` có `level` `"warn"` và `mode` `"migrate"`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa `migrate.ts`:**
  - Mảng literal (`array(…)` / `[…]`) ở bất kỳ đâu: nếu mọi phần tử là chuỗi một-từ dạng class và (a) ít nhất một là class cũ trong map **và** mảng là đối số của hàm có tên khớp `/class|link|button|btn|attributes/i`, hoặc (b) mọi phần tử là class cũ trong map → AT-MIGRATE-03 cho từng class cũ. Mảng đã được AT-MIGRATE-01 báo (`'class' => array(…)`) thì bỏ qua (dùng `seen`).
  - Chuỗi literal kết thúc bằng tiền tố của một `family` cũ và theo sau là `.` (PHP) hoặc `+` (JS) → AT-MIGRATE-03 tại tiền tố.
  - `class="'` hoặc `class=\"'` theo sau là `.` / `+` → AT-MIGRATE-03 "uncheckable".
  - Chuỗi class nối bằng `+` trong `.js`: tên biến JS giữa hai `+` được blank như biến PHP (66).
- [ ] **Step 4: Map:** thêm prefix `{ "from": "box-", "kind": "class", "source": "adminlte", "note": "AdminLTE box parts: rebuild as at-card (at-card__header, at-card__title, at-card__body, at-card__footer)." }`; giữ mục exact `box-body`, `box-primary`… có sẵn.
- [ ] **Step 5: Thêm rule vào `rules.ts`** (statement, rationale, bad `upload_content_link_html($u, $t, array('btn', 'btn-primary'))`, good `… array('at-btn', 'at-btn--filled')`, `exampleFile: "x.inc"`).
- [ ] **Step 6: Chạy lại** `migrate.test.ts`, `rules.test.ts`, `cli.test.ts`. Kỳ vọng: PASS.
- [ ] **Step 7: Commit** (khi được phép): `check --migrate: AT-MIGRATE-03 cho mảng class và class nối chuỗi; họ box-* (60, 66)`.

### Task 4: Khối code theme cũ `legacy-start` / `legacy-end` (55)

**Files:**
- Modify: `packages/lint/src/ignore-comments.ts`, `src/cli.ts`
- Test: `packages/lint/test/ignore-comments.test.ts`, `test/cli.test.ts`

**Interfaces:**
- Produces: `legacyBlocks(text: string): { from: number; to: number }[]` (dòng 1-based, gồm cả dòng dấu); `splitLegacyBlocks(text: string, findings: Finding[]): { kept: Finding[]; legacy: Finding[] }`; `unknownIgnoreRules` báo thêm AT-IGNORE-01 cho `legacy-start` không đóng và `legacy-end` thừa.
- Dấu: `adtrue-ui: legacy-start` và `adtrue-ui: legacy-end` trong comment bất kỳ (`//`, `/* */`, `<!-- -->`, `{# #}`, `#`).

- [ ] **Step 1: Viết test đỏ:**
  - Đơn vị: text có `// adtrue-ui: legacy-start` ở dòng 3, `// adtrue-ui: legacy-end` ở dòng 7, finding ở dòng 5 và 9 → `legacy` có dòng 5, `kept` có dòng 9.
  - `legacy-start` không đóng → khối tới hết file, và `unknownIgnoreRules` có AT-IGNORE-01 tại dòng dấu, message chứa "legacy-start without legacy-end".
  - `legacy-end` thừa → AT-IGNORE-01; khối lồng → khối ngoài thắng, không ném lỗi.
  - CLI: thư mục tạm có `a.inc` với khối legacy chứa `class="btn"` và ngoài khối là code sạch → `check --migrate --format json` exit 0, `progress.clean` = 1, `progress.legacyTheme.findings` = 1, `progress.legacyTheme.files` không tăng vì file không nằm ở `[legacy]` (trường mới `legacyTheme.blocks` = 1).
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Viết hai hàm; trong `cli.ts`, sau `applyIgnoreComments`,** tách finding (cả `scanFile` lẫn `legacyFindings`) bằng `splitLegacyBlocks`: `legacy` cộng vào `legacyTheme.findings` và `legacyTheme.blocks`; tính sạch theo `kept`. Dòng stderr: `legacy theme: N files, B blocks, M findings (not counted)` (chỉ in `B blocks` khi B > 0).
- [ ] **Step 4: Chạy lại** cùng `ignore.test.ts`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `check --migrate: khối code theme cũ legacy-start / legacy-end (55)`.

### Task 5: `scope` của finding và tóm tắt file nặng (56)

**Files:**
- Create: `packages/lint/src/scope.ts`
- Modify: `src/scan.ts` (`Finding.scope?: string | null`), `src/cli.ts`
- Test: `packages/lint/test/scope.test.ts` (mới), `test/cli.test.ts`

**Interfaces:**
- Produces: `scopeAt(text: string, line: number): string | null` trong `scope.ts`. Nhận: `function name(` (PHP / JS) → `name`; method trong `class X { … function name(` → `X::name`; `$var = function (` → `$var`; JS `name: function (` / `name(…) {` trong object → `name`; `const name = (…) =>` → `name`. Ngoài mọi hàm → `null`. Ngoặc nhọn trong chuỗi và comment không được đếm.
- `cli.ts` gắn `scope` cho mọi finding chỉ khi `--migrate`.

- [ ] **Step 1: Viết test đỏ** (`scope.test.ts`): mỗi dạng ở Interfaces một case; chuỗi `'{'` trong thân hàm không làm lệch; closure trong hàm → `$section` (gần nhất); dòng ở ngoài → `null`.
- [ ] **Step 2: Test CLI đỏ:** `--migrate --format json` trên file có `function playlist_form_old() { return '<div class="box">'; }` → finding có `scope: "playlist_form_old"`. Text output `--migrate` trên thư mục 3 file kết thúc bằng khối `adtrue-ui check --migrate: most findings:` liệt kê tối đa 5 file `N  path`, giảm dần; file ≥ 100 finding có thêm gợi ý "if this is a library or no longer loaded, add it to .adtrue-uiignore or delete it".
- [ ] **Step 3: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 4: Viết `scopeAt`** (một lượt quét tuyến tính dựng danh sách khoảng `{ name, fromLine, toLine }` theo ngoặc nhọn, bỏ chuỗi / comment; cache theo file trong `cli.ts`); gắn vào finding; in tóm tắt.
- [ ] **Step 5: Chạy lại.** Kỳ vọng: PASS.
- [ ] **Step 6: Commit** (khi được phép): `check --migrate: scope của finding và danh sách file nặng (56)`.

### Task 6: Vendor theo tên thư viện và vùng `[foreign]` (53, 58)

**Files:**
- Modify: `packages/lint/src/cli.ts` (`walk`), `src/ignore.ts`
- Test: `packages/lint/test/cli.test.ts`, `test/ignore.test.ts`

**Interfaces:**
- Produces: `isLibraryName(path: string): boolean` trong `cli.ts` (basename bỏ đuôi `.min`, `-x.y.z`, `.x.y.z` rồi so với danh sách ở spec, không phân biệt hoa thường); `loadForeign(cwd: string): (relPath: string) => boolean` trong `ignore.ts`, đọc các dòng sau `[foreign]` (dừng ở header `[…]` kế tiếp; `[legacy]` cũng dừng ở `[foreign]`).

- [ ] **Step 1: Viết test đỏ:**
  - `assets/js/select2.js`, `assets/css/daterangepicker.css`, `lib/jquery.mCustomScrollbar.css`, `video-js-7.10.2.css` không có license header → bỏ qua; stderr `skipped N vendor file(s) (license header or library name)`. `assets/css/select2-custom.css` (tên riêng của dự án) vẫn quét. Truyền thẳng `assets/js/select2.js` → vẫn quét.
  - `.adtrue-uiignore` có `[legacy]` rồi `[foreign]` với `adtrue_miniapp/css/ui.css`: `check` bỏ qua file; `check --migrate` không tính finding của nó, stderr `foreign design system: 1 files, M findings (not counted)`; JSON `progress.foreign = { files, findings }`. Dòng dưới `[legacy]` vẫn là legacy.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa:** `ignoreFile` tách ba phần theo header; `walk` gọi `isLibraryName` cạnh `hasLicenseHeader` (chỉ file không phải gốc); vòng lặp chính xử lý `foreign` như `legacyGlob` nhưng đếm riêng.
- [ ] **Step 4: Chạy lại** cùng toàn bộ test lint. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `check: bỏ qua thư viện theo tên; vùng [foreign] (53, 58)`.

### Task 7: Tài liệu, changeset, kiểm tra toàn bộ

- [ ] `tools/ai-gen/templates/recipes/migrate-from-tabler-bootstrap.md` mục 4: ví dụ `.adtrue-uiignore` có `[legacy]` và `[foreign]`; đoạn `legacy-start` / `legacy-end`; nêu `scope` trong JSON và AT-MIGRATE-03 (warn: đổi sang chuỗi tĩnh để kiểm được). Test trong `tools/ai-gen/test/recipes.test.ts`: file chứa `[foreign]`, `legacy-start`, `AT-MIGRATE-03`.
- [ ] `.changeset/cloud-feedback-batch3-c.md`: **minor** `@adtrue/lint`, `@adtrue/ui`; tiếng Việt, theo thứ tự task.
- [ ] `pnpm ai`, rồi `pnpm check`. Kỳ vọng: xanh; `ai/rules.md` có AT-MIGRATE-03.
- [ ] Commit (khi được phép): `Góp ý AdTRUE Cloud đợt 3, nhóm C: checker`.
