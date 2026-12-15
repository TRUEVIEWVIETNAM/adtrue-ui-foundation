# Kế hoạch triển khai: góp ý AdTRUE Cloud đợt 3, nhóm A (lỗi P1 và bảng)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sửa 5 lỗi pilot AdTRUE Cloud đang tự vá (67, 68 + 43, 64, 51, 16) và phát hành bản vá 1.16.1.

**Architecture:** Mỗi lỗi một task, test trước:
- CSS: `packages/css/src/base.css`, `components/{app-shell,sidebar,table,alert,auth-layout}`; test trình duyệt trong file mới `packages/css/test/browser/cloud-feedback-3.spec.ts` (chép helper `open`, `css`, `token`, hằng `GROUP` từ `cloud-feedback-c.spec.ts`).
- JS: `packages/js/src/core.ts`; recipe `tools/ai-gen/templates/recipes/drupal7/adtrue_ui.js`; test trình duyệt `packages/js/test/browser/drupal.spec.ts`.
- Tài liệu: `guides/foundations/content/{en,vi}.md`, `tools/ai-gen/templates/recipes/drupal7-tabler.md`, `sidebar/meta.ts`.

**Tech Stack:** CSS, TypeScript, Vitest (happy-dom), Playwright (harness `harnessUrl(component, file, { js, theme })`), changesets.

**Spec:** `docs/superpowers/specs/2026-12-15-cloud-feedback-batch3-design.md`, mục "Nhóm A".

## Global Constraints

- Bản **patch 1.16.1**: chỉ sửa lỗi. Không thêm class, token, prop, rule ID; không đổi tên, không bỏ gì.
- Biến CSS `--at-`, class `at-`. Không gradient, không tài nguyên ngoài.
- Chữ ≥ 4.5:1; viền focus / đồ hoạ ≥ 3:1, cả sáng và tối.
- Mốc responsive 768px (sidebar rail, bảng xếp thẻ), 1200px (sidebar mở rộng).
- Recipe sửa ở `tools/ai-gen/templates/recipes/`, không sửa `ai/`. `ai/` sinh bằng `pnpm ai`.
- Recipe Drupal 7 chỉ dùng cú pháp ES5 và chạy với jQuery 1.4 (Drupal 7 core).
- TDD. Cuối cùng `pnpm ai` và `pnpm check` xanh.
- **Không commit, không push khi người dùng chưa yêu cầu.** Bước "Commit" chỉ làm khi được phép.

## Review Focus

1. **Dialog / drawer / toast mở khi sidebar rail đang có flyout:** overlay (z 1300) vẫn đè sidebar (1101) và flyout của nó; sidebar không nổi lên trên backdrop. Test ở Task 1.
2. **Link nằm trong `at-alert--filled` hay sidebar trên trang có `a { color: blue }` của host:** vẫn theo màu của DS (độ tương phản trên nền tối), trong khi link ở `.at-root` thường thì theo host. Test ở Task 2.
3. **`AdtrueUI.init` / `destroy` nhận jQuery rỗng, `null`, nút chữ, `document`:** không ném lỗi; `document` vẫn chạy như trước. Test ở Task 3.
4. **Menu ⋮ mở ở dòng cuối của bảng `sticky-last-col` + `sticky-header`:** popover không bị thead (z 2) che khi cuộn; ô đang mở không đè lên thead khi cuộn dọc. Test ở Task 4.
5. **Ô chứa URL / mã dài không khoảng trắng ở bảng thường ≥ 768px:** vẫn xuống dòng, không đẩy bảng tràn khung khi bảng vừa đủ cột. Test ở Task 5.

---

### Task 1: Flyout sidebar nổi trên nội dung và cuộn được (67)

**Files:**
- Modify: `packages/css/src/components/app-shell/app-shell.css` (khối `@media (min-width: 768px)`, luật `.at-shell__sidebar`)
- Modify: `packages/css/src/components/sidebar/sidebar.css` (luật `.at-sidebar__group[data-at-flyout] > .at-sidebar__sub`)
- Modify: `packages/js/src/behaviors/shell.ts` chỉ nếu test "đáy trong khung nhìn" đỏ sau khi sửa CSS (giới hạn `top` của flyout để `top + height ≤ innerHeight - 8`)
- Modify: `packages/css/src/components/sidebar/meta.ts` (mistake nhóm trong footer)
- Test: `packages/css/test/browser/cloud-feedback-3.spec.ts`

**Interfaces:**
- Produces: không có API mới.

- [ ] **Step 1: Viết test đỏ** (`test.describe("sidebar flyout (67)")`):
  - `"flyout stays above positioned content"`: `open(page, "app-shell", "basic.html", 1000, true)`; chèn `GROUP` vào `.at-sidebar__nav`; chèn vào `main` một `<div style="position:relative;height:400px" id="blocker"></div>` ngay sau đầu `main`; hover summary; lấy tâm của mục con thứ hai; `document.elementFromPoint(x, y)?.closest(".at-sidebar__sub")` khác `null`.
  - `"overlays still cover the sidebar"`: `getComputedStyle(.at-shell__sidebar).zIndex` là `"1101"`, nhỏ hơn giá trị resolve của `--at-z-overlay` (đọc bằng `getComputedStyle(document.documentElement).getPropertyValue`).
  - `"long flyout fits the viewport and scrolls"`: viewport 768×800; nhóm 20 `at-sidebar__subitem`; mở flyout; `box.y >= 0`, `box.y + box.height <= 800`; `overflow-y` là `auto`; `scrollHeight > clientHeight`.
- [ ] **Step 2: Chạy** `pnpm --filter @adtrue/css exec playwright test cloud-feedback-3`. Kỳ vọng: FAIL (mục con bị `#blocker` che; flyout cao hơn khung).
- [ ] **Step 3: Sửa CSS:**
  - `app-shell.css`, khối ≥ 768px: `z-index: auto` → `z-index: calc(var(--at-z-sticky) + 1)`; comment một dòng: sticky tạo lớp chồng, flyout fixed nằm trong lớp này.
  - `sidebar.css`, flyout: thêm `max-height: calc(100vh - 2 * var(--at-space-2))`, `overflow-y: auto`, `overscroll-behavior: contain`.
- [ ] **Step 4: Chạy lại.** Nếu chỉ test đáy còn đỏ: trong `shell.ts`, sau `float(summary, sub, "right-start")`, kẹp `top` để đáy cách đáy khung nhìn `8px` (đọc `getBoundingClientRect`, sửa `style.top`). Kỳ vọng: PASS, và `cloud-feedback-c.spec.ts` (flyout cũ) vẫn PASS.
- [ ] **Step 5: `sidebar/meta.ts`** thêm mistake: bad "a long `at-sidebar__group` inside `at-sidebar__footer`", good "groups go in `at-sidebar__nav`; the footer holds one or two items", why "The footer does not scroll; an open group pushes the whole sidebar to scroll and the logo moves away".
- [ ] **Step 6: Commit** (khi được phép): `Sidebar: flyout nổi trên nội dung, cuộn khi dài (67)`.

### Task 2: Luật link không đè lớp của dự án; quy ước gạch chân (68, 43)

**Files:**
- Modify: `packages/css/src/base.css:37`
- Modify: `packages/css/src/components/table/table.css` (4 luật link, dòng ~98–113)
- Modify: `packages/css/src/components/sidebar/sidebar.css` (luật link cuối file), `alert/alert.css:105`, `auth-layout/auth-layout.css:255`
- Modify: `guides/foundations/content/en.md`, `vi.md` (mục mới "Links" / "Liên kết" trong "Do and don't")
- Modify: `tools/ai-gen/templates/recipes/drupal7-tabler.md` (mục "Load")
- Test: `cloud-feedback-3.spec.ts`, `tools/ai-gen/test/recipes.test.ts`

**Interfaces:**
- Produces: độ ưu tiên đã chốt: nền và bảng `0,0,0`; sidebar / alert filled / auth brand `0,1,0`.

- [ ] **Step 1: Viết test đỏ** (`test.describe("links yield to project classes (68)")`):
  - `"a project class beats the base link rule whatever the load order"`: mở `table/basic.html`; chèn `<style>` vào **đầu** `<head>` (trước CSS của DS) với `.cloud-bar { color: rgb(1, 2, 3) }`; chèn `<p class="at-root"><a class="cloud-bar" href="#">x</a></p>` vào `main`; `color` là `rgb(1, 2, 3)`.
  - `"a project class beats the table link rule"`: cùng style, `<a class="cloud-bar">` trong một `td` của bảng ví dụ → `rgb(1, 2, 3)`.
  - `"plain links still take the link token"`: `<a href="#">` không class trong `.at-root` có màu `--at-color-link`; trong `td` có màu `--at-color-text` và `text-decoration-line` `none`, hover thì `underline`.
  - `"dark regions keep their link colour over a host a {} rule"`: chèn style đầu head `a { color: rgb(0, 0, 255) }`; link không class trong `.at-sidebar` (mở `sidebar/basic.html`) có `color` khác `rgb(0, 0, 255)`, bằng `color` của `.at-sidebar`; tương tự trong `.at-alert--filled`.
  - `"prose links keep the underline"`: link không class trong `<p>` của `.at-root` có `text-decoration-line` `underline`.
  - `recipes.test.ts`: `drupal7-tabler.md` chứa `CSS_SYSTEM` và câu nói `adtrue-reset.css` nạp trước `adtrue.min.css`.
- [ ] **Step 2: Chạy** test trên. Kỳ vọng: FAIL ở hai test "project class" và test recipe.
- [ ] **Step 3: Sửa selector:**
  - `base.css`: `:where(.at-root a:not([class^="at-"], [class*=" at-"]))`; cập nhật comment: độ ưu tiên 0, mọi luật của dự án thắng.
  - `table.css`: bọc toàn bộ từng selector link trong `:where(…)`, giữ nguyên khai báo (kể cả `:hover`).
  - `sidebar.css`: `.at-sidebar :where(a:not([class^="at-"], [class*=" at-"]))`; `alert.css`: `.at-alert--filled :where(a:not(…))`; `auth-layout.css`: `.at-auth__brand :where(a:not(…))`. Comment: giữ một class để thắng `a {}` của host trên nền tối.
- [ ] **Step 4: Tài liệu:**
  - `content/en.md` + `vi.md`, mục "Links": link trong đoạn văn giữ gạch chân (màu link so với chữ thường dưới 3:1, WCAG 1.4.1); link trong ô bảng / danh sách không gạch chân, hover mới gạch; link có class `at-` tự định kiểu; class riêng của dự án luôn thắng luật link của DS.
  - `drupal7-tabler.md`, mục "Load": nạp `adtrue-reset.css` rồi `adtrue.min.css` bằng `drupal_add_css(…, array('group' => CSS_SYSTEM, 'every_page' => TRUE))`, tức trước CSS của module; CSS module viết sau sẽ thắng.
- [ ] **Step 5: Chạy lại** test Step 1 và toàn bộ `packages/css/test/browser` có `link` (`playwright test -g link`). Kỳ vọng: PASS.
- [ ] **Step 6: Commit** (khi được phép): `Link: luật của DS không đè class của dự án; quy ước gạch chân (68, 43)`.

### Task 3: `init` / `destroy` nhận jQuery; recipe Drupal 7 không làm hỏng AJAX (64)

**Files:**
- Modify: `packages/js/src/core.ts` (`init`, `destroy`)
- Modify: `tools/ai-gen/templates/recipes/drupal7/adtrue_ui.js`
- Modify: `tools/ai-gen/templates/recipes/drupal7-tabler.md` (mục "Behaviors / JavaScript": một câu về context jQuery sau AJAX)
- Test: `packages/js/test/core.test.ts`, `packages/js/test/browser/drupal.spec.ts`

**Interfaces:**
- Produces: `init(root?: ParentNode | ArrayLike<unknown> | null): void` và `destroy(root?: ParentNode | ArrayLike<unknown> | null): void`. Mặc định vẫn `document`. Đối tượng dạng mảng (có `length` số, không phải Node): chạy cho từng phần tử có `nodeType` 1, 9 hoặc 11; phần tử khác bỏ qua. `null` / giá trị khác: không làm gì.
- Recipe: hàm nội bộ `nodes(context): Node[]`.

- [ ] **Step 1: Viết test đỏ** trong `core.test.ts`:
  - `"init accepts a jQuery-like object"`: `define` behavior đếm; `init({ jquery: "1.4.4", length: 2, 0: div, 1: text, toArray() {…} })` → attach 1 lần cho phần tử trong `div`; không ném lỗi.
  - `"destroy accepts a jQuery-like object and ignores text nodes"`: sau `init(div)`, `destroy({ length: 1, 0: div })` chạy cleanup.
  - `"init and destroy ignore null and an empty list"`: `expect(() => init(null)).not.toThrow()`, tương tự `destroy({ length: 0 })`.
- [ ] **Step 2: Viết test đỏ** trong `drupal.spec.ts` (`test("recipe behaviors survive a Drupal AJAX insert")`): mở harness `table/basic.html` với `js=1`; dựng `window.Drupal = { behaviors: {}, t: (s) => s }`; `page.addScriptTag({ path: "tools/ai-gen/templates/recipes/drupal7/adtrue_ui.js" })`; tạo object giả jQuery `{ jquery: "1.4.4", length, 0…, toArray }` chứa một `div` mới có bảng `tabledrag` với `a.tabledrag-handle`; gọi `Drupal.behaviors.adtrueUi.detach(ctx, {}, "unload")` rồi `attach(ctx, { adtrueUi: { sprite: "/adtrue-ui/icons/sprite.svg" } })` và `Drupal.behaviors.adtrueTabledrag.attach(ctx, sameSettings)`; kỳ vọng không có lỗi `pageerror`, handle có class `at-drag-handle` và `aria-label`.
- [ ] **Step 3: Chạy** `pnpm vitest run packages/js/test/core.test.ts` và `pnpm exec playwright test drupal`. Kỳ vọng: FAIL (`e.contains is not a function`; handle không đổi).
- [ ] **Step 4: Sửa `core.ts`:** hàm nội bộ `roots(root): ParentNode[]` (Node có `nodeType` 1 / 9 / 11 → `[root]`; dạng mảng → lọc như trên; khác → `[]`); `init` lặp `matches` qua `roots`; `destroy` giữ một phần tử khi nó là hoặc nằm trong một root bất kỳ. Không đổi hành vi khi gọi bằng `Element` / `document`.
- [ ] **Step 5: Sửa recipe:** thêm `nodes(context)` (`context && context.jquery ? context.toArray() : [context]`, lọc `nodeType` 1 / 9 / 11); `adtrueUi.attach` / `detach` gọi `init` / `destroy` cho từng nút; `adtrueTabledrag.attach` lặp `nodes(context)` thay cho kiểm tra `context.querySelectorAll`. Giữ ES5 (không arrow, không `const`).
- [ ] **Step 6: Chạy lại** Step 3 và `pnpm vitest run tools/ai-gen/test/drupal7.test.ts` (recipe vẫn qua `check --migrate`, cú pháp PHP 5.6 / ES5). Kỳ vọng: PASS.
- [ ] **Step 7: Commit** (khi được phép): `Drupal 7: behavior nhận context jQuery sau AJAX; init/destroy nhận jQuery (64)`.

### Task 4: Menu đang mở trong ô ghim không bị dòng sau che (51)

**Files:**
- Modify: `packages/css/src/components/table/table.css` (khối sticky-first-col và sticky-last-col)
- Test: `cloud-feedback-3.spec.ts`

- [ ] **Step 1: Viết test đỏ** `"open row menu in a sticky last column is not covered by the next row"`: mở `table/sticky-last-col.html` 1024px, `js=true`; thay nội dung ô cuối của dòng đầu bằng markup `details.at-menu` của `dropdown-menu/examples/basic.html` (3 mục); gọi `AdtrueUI.init(cell)` rồi bấm `summary`; lấy điểm ở giữa mục cuối của `.at-menu__content`; `elementFromPoint` nằm trong `.at-menu__content` đó. Test thứ hai giống vậy với ô đầu của `sticky-first-col.html`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL (điểm rơi vào ô ghim của dòng 2).
- [ ] **Step 3: Sửa CSS** trong `@media (min-width: 768px)`: `.at-table--sticky-last-col tr > :last-child:has(.at-menu[open], [aria-expanded="true"])` và `.at-table--sticky-first-col tr > :is(:first-child, .at-table__select + *):has(.at-menu[open], [aria-expanded="true"])` có `z-index: 3`.
- [ ] **Step 4: Chạy lại** cùng toàn bộ `table.spec.ts`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Bảng: menu mở trong ô ghim nổi trên dòng sau (51)`.

### Task 5: Bảng thường không bóp cột tới từng ký tự (16)

**Files:**
- Modify: `packages/css/src/components/table/table.css` (thêm luật trong `@media (min-width: 768px)`)
- Test: `cloud-feedback-3.spec.ts`

- [ ] **Step 1: Viết test đỏ:**
  - `"wide plain table does not squeeze words letter by letter"`: 1280px; dựng bảng 12 cột (tiêu đề "Thao tác" ở cột cuối, mỗi ô 2–3 từ tiếng Việt) trong `at-table-wrap`; chiều rộng ô "Thao tác" ≥ chiều rộng của từ "Thao" đo riêng (span `white-space: nowrap`).
  - `"long unbroken values still wrap"`: ô chứa URL 120 ký tự không khoảng trắng trong bảng 3 cột ở 1024px: `table.scrollWidth <= wrap.clientWidth`.
  - `"phones keep anywhere"`: 375px, `overflow-wrap` của `td` là `anywhere`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL ở test đầu.
- [ ] **Step 3: Sửa CSS:** trong `@media (min-width: 768px)`, `.at-table th, .at-table td { overflow-wrap: break-word; }` (luật `sticky-*-col` dùng `normal` đứng sau, vẫn thắng).
- [ ] **Step 4: Chạy lại** cùng `table.spec.ts` và `examples.spec.ts`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Bảng: overflow-wrap break-word từ 768px (16)`.

### Task 6: Changeset, sinh lại tài liệu, kiểm tra toàn bộ

- [ ] `.changeset/cloud-feedback-batch3-a.md`: **patch** cho `@adtrue/css`, `@adtrue/js`, `@adtrue/ui`. Nội dung tiếng Việt, liệt kê 5 lỗi theo thứ tự task; ghi rõ độ ưu tiên mới của luật link (class riêng của dự án luôn thắng).
- [ ] `pnpm ai`, rồi `pnpm check`. Kỳ vọng: xanh; `ai/recipes/drupal7/adtrue_ui.js` trùng file template (test `drupal7.test.ts` "ships the samples unchanged").
- [ ] Commit (khi được phép): `Góp ý AdTRUE Cloud đợt 3, nhóm A: lỗi P1 và bảng`.
