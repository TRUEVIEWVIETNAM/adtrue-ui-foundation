# Kế hoạch triển khai: góp ý AdTRUE Cloud đợt 2, nhóm B (checker)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** `adtrue-ui check` đo đúng tiến độ migrate của Cloud: hiểu icon Material, bỏ qua thư viện vendor, cho tắt từng dòng, tách code của theme cũ, đổi đủ biến `--adtrue-*`.

**Architecture:** mọi thay đổi nằm trong `packages/lint`. Map (`migrate-map.json`) là nguồn duy nhất cho tên icon cũ; `icons.ts` đọc từ map. Bỏ qua dòng và theme cũ được xử lý ở `cli.ts` sau khi gom finding của một file; phần đọc comment nằm trong module mới `ignore-comments.ts`, dùng chung cho `scanFile` (cảnh báo rule lạ).

**Tech Stack:** TypeScript, vitest, PHP fixtures dạng chuỗi.

**Spec:** `docs/superpowers/specs/2026-12-11-cloud-feedback-batch2-design.md`, mục "Nhóm B".

## Global Constraints

- Không commit khi chưa được yêu cầu (người dùng đã yêu cầu "làm hết", mỗi nhóm một commit).
- TDD; `pnpm check` xanh trước khi báo xong. `ai/` sinh bằng `pnpm ai`.
- Tên luôn tiếng Anh; docs `/vi` tiếng Việt.

## Review Focus

1. Tên Material trùng tên class của Bootstrap (`badge`, `description`, `close`): `class="badge"` vẫn ra gợi ý của Bootstrap, không ra icon.
2. Nội dung của span Material là PHP (`<?php print $icon; ?>`) hoặc rỗng: gợi ý chung, không vỡ.
3. File có `/*!` nhưng được truyền thẳng làm đối số: vẫn quét.
4. `adtrue-ui-ignore-next-line` không ghi rule: bỏ mọi rule ở đúng một dòng kế tiếp, không lan sang dòng sau.
5. File đánh dấu theme cũ trong `check` thường: bỏ qua, không làm exit code đổi.

---

### Task 1: Icon Material (B1, ý 32)

**Files:** `packages/lint/src/migrate-map.json`, `packages/lint/src/icons.ts`, `packages/lint/src/migrate.ts`, test `packages/lint/test/migrate.test.ts`.

- [ ] Test: `<span class="material-symbols-outlined">edit</span>` ra AT-MIGRATE-01 tại class, fix chứa `"pencil"`; tên lạ (`zzz_unknown`) và `<?php print $i; ?>` ra fix chung (nhắc Tabler); `material-icons-two-tone` cũng bị bắt; chuỗi HTML trong `.js` cũng bị bắt; `class="badge"` vẫn ra `at-badge`; `RENAMED_ICONS.edit === "pencil"` và mọi khoá cũ của bảng chép tay vẫn còn.
- [ ] Map: thêm mục `kind: "icon"`, `source: "material"` cho hợp của bảng `RENAMED_ICONS` cũ và phần `material` của bảng pilot (bảng cũ thắng khi trùng); thêm FA4 của pilot dạng `fa-<tên>` khi chưa có; `fa-tags` → `tags`. Mục icon có đích ngoài sprite: note nhắc Tabler.
- [ ] `RENAMED_ICONS` dựng từ các mục `source: "material"`.
- [ ] `legacyFindings`: lượt riêng cho phần tử mang class Material (6 biến thể), báo tại class, đọc nội dung tới `<`.

### Task 2: Thư viện vendor (B2, ý 49)

**Files:** `packages/lint/src/cli.ts`, test `packages/lint/test/cli.test.ts`, docs `tools/ai-gen/templates/recipes/migrate-from-tabler-bootstrap.md`.

- [ ] Test: thư mục có `assets/vendor/select2.css` mở đầu `/*! Select2 */` chứa `.btn` → không bị báo, stderr có `skipped 1 vendor file(s) (license header)`; truyền thẳng file đó → bị quét; `@license` trong 1 KB đầu của `.js` cũng bỏ qua.
- [ ] `walk` đọc 1 KB đầu của `.css` / `.js` / `.mjs` / `.cjs` không phải gốc; khớp `/*!`, `@license`, `@preserve` thì bỏ qua và đếm.
- [ ] Docs: ví dụ `.adtrue-uiignore` cho `assets/vendor/`.

### Task 3: Comment bỏ qua dòng (B3, ý 5)

**Files:** mới `packages/lint/src/ignore-comments.ts`; `cli.ts`, `scan.ts`, `rules.ts` (rule `AT-IGNORE-01`, warn); test `packages/lint/test/ignore-comments.test.ts`.

- [ ] Test: `// adtrue-ui-ignore-next-line AT-MIGRATE-01` trên dòng trước `array_diff($own, array('btn', 'btn-primary'))` → không còn finding ở dòng đó, dòng sau nữa vẫn bị báo; không ghi rule → bỏ mọi rule ở dòng kế; dạng `/* */`, `<!-- -->`, `{# #}`, `<?php // … ?>` đều nhận; rule ID lạ (`AT-FOO-99`) → cảnh báo `AT-IGNORE-01`.
- [ ] `ignoredLines(text): Map<number, Set<string> | "all">` và `unknownIgnoreRules(file, text): Finding[]`; cli lọc finding theo map.

### Task 4: Code của theme cũ (B4, ý 50)

**Files:** `packages/lint/src/ignore.ts` (mục `[legacy]`), `cli.ts`, test `cli.test.ts`, `ignore.test.ts`, docs recipe migrate.

- [ ] Test: file có `/* adtrue-ui: legacy-theme */` trong 20 dòng đầu, hoặc khớp glob dưới `[legacy]` của `.adtrue-uiignore`: `--migrate` không tính finding của nó (exit 0 nếu chỉ có nó), không vào tỉ lệ sạch, in `legacy theme: N files, M findings`; `check` thường bỏ qua file (không finding).
- [ ] `loadIgnore` trả thêm `legacy(relPath)`; dòng sau `[legacy]` không còn là mẫu bỏ qua.
- [ ] Docs recipe: xoá dấu `legacy-theme` khi gỡ theme cũ.

### Task 5: Biến `--adtrue-*` (B5, ý 41)

**Files:** `migrate-map.json`, test `migrate.test.ts`.

- [ ] Test: lookup của 6 biến trả đúng đích: cyan → `--at-color-chart-3`, orange → `--at-color-chart-5`, pink → `--at-color-chart-6`, flat-fill → `--at-color-surface-subtle`, flat-fill-hover → `--at-color-surface-hover`, flat-shadow → `--at-shadow-xs`.
- [ ] Sửa map; note của flat-shadow ghi giá trị cũ là bóng lớn, panel nổi dùng `--at-shadow-md`.

### Task 6: Changeset, `pnpm ai`, `pnpm check`, commit

- [ ] `.changeset/cloud-feedback-batch2-b.md` (minor `@adtrue/lint`).
