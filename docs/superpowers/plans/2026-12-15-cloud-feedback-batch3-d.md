# Kế hoạch triển khai: góp ý AdTRUE Cloud đợt 3, nhóm D (tài liệu)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bổ sung 4 chỗ tài liệu pilot AdTRUE Cloud phải tự đoán: tabs điều hướng trong stack (54), tên của khối tìm kiếm (59), phân cấp nút icon trên thanh công cụ và mẫu chuyển bản ghi trước / sau (69), thứ tự migrate (56).

**Architecture:**
- Ghi chú component nằm trong `packages/css/src/components/<c>/meta.ts` (mistakes, a11y); docs en + vi và `ai/` sinh từ đó.
- Nguyên tắc nằm trong `guides/foundations/principles/{en,vi}.md`, `meta.ts`, `examples/*.html` (ví dụ do / dont).
- Ví dụ component mới: `packages/css/src/components/button-group/examples/record-pager.html` + `packages/react/examples/button-group/record-pager.tsx` (parity).
- Recipe: `tools/ai-gen/templates/recipes/migrate-from-tabler-bootstrap.md`.

Không có CSS / JS mới: chỉ dùng class đã có (`at-btn-group`, `at-btn--sm`, `at-icon-btn`, `at-menu`, `at-tabs--flush`).

**Tech Stack:** Markdown, TypeScript meta, Vitest (`tools/ai-gen/test/*.test.ts`, `apps/docs/test/build.test.ts`), Playwright (`examples.spec.ts` chạy mọi ví dụ).

**Spec:** `docs/superpowers/specs/2026-12-15-cloud-feedback-batch3-design.md`, mục "Nhóm D".

## Global Constraints

- Đi cùng bản **minor 1.17.0** (changeset riêng).
- Tên (component, ví dụ, mục thanh bên, h1) tiếng Anh; nội dung `/vi` tiếng Việt; `ai/` tiếng Anh, không sửa tay.
- Ví dụ mới qua `adtrue-ui check`, axe (trong `examples.spec.ts`), parity HTML / React.
- Không đổi class, token, prop, rule ID.
- TDD cho phần kiểm được (meta, ví dụ, recipe); `pnpm ai` và `pnpm check` xanh.
- **Không commit, không push khi người dùng chưa yêu cầu.**

## Review Focus

1. **Record pager ở mục đầu / cuối (1 / 142, 142 / 142):** nút tương ứng `disabled` (là `<button>`) hoặc không có `href` (là `<a>`, thì dùng `aria-disabled="true"` và không focus được); trình đọc màn hình nghe "Lịch trước" / "Lịch sau" kèm vị trí. Test ở Task 3.
2. **Record pager ở 375px trong hàng công cụ có tiêu đề dài:** không tràn ngang; bộ đếm không xuống dòng giữa số (`&nbsp;`). Test ở Task 3.
3. **Trang `/vi` của principles:** mục mới có cùng ví dụ (id) với bản en; h1 và thanh bên vẫn trùng bản en. Test ở Task 3.
4. **Ví dụ "dont" của thanh icon (ba nút trong suốt ngang hàng):** vẫn qua `adtrue-ui check` (ví dụ sai về thiết kế, không sai về markup), `breaks: []`. Test ở Task 3.

---

### Task 1: Tabs điều hướng trong stack dùng `--flush` (54)

**Files:**
- Modify: `packages/css/src/components/tabs/meta.ts` (mảng `mistakes`)
- Test: `tools/ai-gen/test/components.test.ts`

- [ ] **Step 1: Test đỏ** `"tabs meta covers flush for page-navigation tabs"`: meta `tabs` có một mistake mà `bad` chứa `at-stack` và `good` chứa `at-tabs--flush` và `at-tabs__panel`.
- [ ] **Step 2: Chạy** `pnpm vitest run tools/ai-gen/test/components.test.ts -t flush`. Kỳ vọng: FAIL.
- [ ] **Step 3: Thêm mistake:** bad "Tabs that link to other pages (no at-tabs__panel) inside an at-stack or a toolbar, without a modifier", good "Add at-tabs--flush whenever the tabs have no at-tabs__panel: page tabs in an at-stack, filter tabs in a toolbar", why "The list keeps a gap for its panel; with no panel the stack adds its own gap and the space doubles to 32px".
- [ ] **Step 4: Chạy lại.** Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Tabs: ghi rõ --flush cho tabs không có panel (54)`.

### Task 2: Tên đặt trên khối `role="search"` (59)

**Files:**
- Modify: `packages/css/src/components/search/meta.ts` (`a11y`, `mistakes`)
- Test: `tools/ai-gen/test/components.test.ts`

- [ ] **Step 1: Test đỏ** `"search meta says the name goes on the role=search form"`: `a11y` có dòng chứa `role="search"` và `aria-label`; có mistake mà `bad` nói "only on the input".
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa meta:** a11y "Name the role=\"search\" form itself (aria-label); the input may repeat the same name. AT-ARIA-01 checks the form." Mistake: bad "aria-label only on the input of a role=\"search\" block", good "`<form class=\"at-search\" role=\"search\" aria-label=\"Tìm lịch phát\">` with the input labelled too", why "A landmark without a name is listed as just \"search\" and cannot be told apart from the page's other search".
- [ ] **Step 4: Chạy lại.** Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Search: tên của landmark tìm kiếm (59)`.

### Task 3: Thanh công cụ chỉ có icon và mẫu chuyển bản ghi (69)

**Files:**
- Create: `packages/css/src/components/button-group/examples/record-pager.html`, `packages/react/examples/button-group/record-pager.tsx`
- Modify: `packages/css/src/components/button-group/meta.ts` (ví dụ mới, `whenToUse`), `pagination/meta.ts` (`avoid`)
- Create: `guides/foundations/principles/examples/icon-toolbar.html` (do), `icon-toolbar-flat.html` (dont)
- Modify: `guides/foundations/principles/{en,vi}.md` (mục con mới dưới "One main action per area"), `meta.ts` (hai ví dụ)
- Test: `tools/ai-gen/test/guides.test.ts`, `tools/ai-gen/test/components.test.ts`, `packages/css/test/browser/cloud-feedback-3.spec.ts` (hoặc `examples.spec.ts` nếu nó đã tự chạy mọi ví dụ), `packages/react/test/parity-static.test.tsx` (tự gom)

**Interfaces:**
- Consumes: `at-btn-group`, `at-btn at-btn--sm`, `at-icon-btn`, `at-menu` (có sẵn).
- Produces: ví dụ id `record-pager`, title en "Record pager", vi "Chuyển bản ghi trước / sau". Markup:
  `<div class="at-stack at-stack--row at-stack--center">` gồm: `<span>2&nbsp;/&nbsp;142 lịch chờ</span>` (khoảng trắng không ngắt để số không tách dòng; DS không có class chữ phụ nên để chữ thường); `<div class="at-btn-group" role="group" aria-label="Chuyển lịch chờ duyệt">` với 2 `<a class="at-btn at-btn--sm" href="…" aria-label="Lịch trước">` / `"Lịch sau"` (icon `chevron-left` / `chevron-right`); rồi `details.at-menu` với trigger `at-icon-btn` (icon `dots-vertical`, `aria-label="Thao tác khác"`) đứng cuối, tách khỏi nhóm. Biến thể thứ hai trong cùng file: vị trí 1&nbsp;/&nbsp;142, nút trước là `<a class="at-btn at-btn--sm" aria-disabled="true" aria-label="Lịch trước">` không `href`.

- [ ] **Step 1: Test đỏ:**
  - `components.test.ts`: meta `button-group` có ví dụ `record-pager`; meta `pagination` có `avoid` nhắc "record pager".
  - `guides.test.ts`: principles en và vi đều chứa `<!-- example: icon-toolbar -->` và `<!-- example: icon-toolbar-flat -->`; meta có hai ví dụ, `icon-toolbar-flat` là `dont` với `breaks: []`.
  - Trình duyệt: `record-pager.html` ở 375px không tràn (`scrollWidth <= clientWidth` của `main`); bộ đếm nằm trên một dòng (chiều cao của `span` bằng một `line-height`); mục `aria-disabled="true"` không nằm trong thứ tự Tab.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Viết ví dụ HTML + React** theo Interfaces (React dùng `ButtonGroup`, `Button`, `IconButton`, `DropdownMenu` có sẵn; parity từng ký tự).
- [ ] **Step 4: Viết mục principles** "Icon-only toolbars" (en) / "Thanh công cụ chỉ có icon" (vi), 3–4 câu: nút điều hướng và nhóm liên quan là `default` có viền, ghép trong `at-btn-group`; menu tràn ⋮ là `at-icon-btn` trong suốt, đứng cuối, tách khỏi nhóm; không xếp ba nút trong suốt ngang hàng. Chuyển giữa các bản ghi ("mục 2 / 142") dùng record pager của button-group; `at-pagination` dành cho trang số. Hai ví dụ: `icon-toolbar` (do, như record pager) và `icon-toolbar-flat` (dont: ba `at-icon-btn` trong suốt, why en / vi "Three equal transparent icons do not say which ones move between records and which one opens a menu").
- [ ] **Step 5: Meta:** `button-group` thêm ví dụ và `whenToUse` "Previous / next between records (record pager)"; `pagination.avoid` thêm "Moving between single records (item 2 of 142): use the record pager of button-group".
- [ ] **Step 6: Chạy lại** test Step 1, parity và `pnpm vitest run apps/docs/test/build.test.ts` (sau `pnpm build`). Kỳ vọng: PASS.
- [ ] **Step 7: Commit** (khi được phép): `Principles: thanh công cụ chỉ có icon; button-group: record pager (69)`.

### Task 4: Thứ tự migrate "xoá nhánh cũ trước, đổi class sau" (56)

**Files:**
- Modify: `tools/ai-gen/templates/recipes/migrate-from-tabler-bootstrap.md` (mục "2. Convert each page in this fixed order")
- Test: `tools/ai-gen/test/drupal7.test.ts` (cạnh test "migrate guide covers the fixed order…") hoặc `recipes.test.ts`

- [ ] **Step 1: Test đỏ** `"migrate guide deletes dead old-theme code before renaming classes"`: recipe chứa "Delete" trước "rename" trong mục 2 (so vị trí chuỗi), và nhắc `scope` (finding JSON) và `legacy-start`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Viết bước 0 của mục 2:** "Before renaming anything on a page, delete what no longer runs: branches only the old theme takes (`if (!adtrue_ui_enabled())`), forms and callbacks no route reaches, and stylesheets of libraries nothing loads. Renaming classes in dead code makes the checker count clean but changes nothing a user sees. `check --migrate --format json` gives each finding's `scope` (the function it is in) to find them; code both themes still run goes between `adtrue-ui: legacy-start` / `legacy-end`." Nếu nhóm C chưa làm, bỏ câu cuối và ghi chú vào changeset của C để thêm lại.
- [ ] **Step 4: Chạy lại.** Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Recipe migrate: xoá code chết trước khi đổi class (56)`.

### Task 5: Changeset, sinh lại tài liệu, kiểm tra toàn bộ

- [ ] `.changeset/cloud-feedback-batch3-d.md`: **minor** `@adtrue/css`, `@adtrue/react`, `@adtrue/ui` (ví dụ mới); tiếng Việt.
- [ ] `pnpm ai`, rồi `pnpm check`. Kỳ vọng: xanh.
- [ ] Đối chiếu với file góp ý: mọi mục 16, 42, 43, 51–69 có task ở nhóm A–D (bảng ở spec). Ghi số mục đã xử lý vào mô tả changeset để pilot đối chiếu.
- [ ] Commit (khi được phép): `Góp ý AdTRUE Cloud đợt 3, nhóm D: tài liệu`.
