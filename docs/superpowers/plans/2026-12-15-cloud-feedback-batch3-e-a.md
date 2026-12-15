# Kế hoạch triển khai: góp ý AdTRUE Cloud đợt 3, nhóm E-a (sửa bố cục và overlay)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sửa 7 lỗi pilot gặp: margin cộng với gap trong stack / grid (71, 72), phân trang chạm nút nổi (73), radio nhóm trống trông như đã chọn (74), `at-table__sub` đè `at-stack` (75), lịch khoảng ngày bị sidebar che (77), menu làm thanh cuộn nháy (79).

**Architecture:** CSS trong `packages/css/src/components/<c>/<c>.css`, bọc `:where()` khi cần độ ưu tiên 0. Một token đổi giá trị (`z.dropdown`). JS chỉ đổi điểm neo của `daterange`. Test trình duyệt vào file mới `packages/css/test/browser/cloud-feedback-3e.spec.ts`; helper (`open`, `css`, `token`, `inject`, `menuOnTop`) chép từ `cloud-feedback-3.spec.ts`.

**Tech Stack:** CSS, TypeScript, Vitest, Playwright (harness `http://localhost:4400/harness.html`).

**Spec:** `docs/superpowers/specs/2026-12-15-cloud-feedback-batch3e-design.md`, phần "E-a".

## Global Constraints

- Đi cùng bản **1.17.0**; changeset `.changeset/cloud-feedback-batch3-e-a.md`.
- Tiền tố `--at-` / `at-`; khoảng cách bội 4px; không gradient; WCAG AA.
- Không đổi tên class, prop, rule ID. Thêm duy nhất: modifier `at-pagination--start`, prop React `Pagination align`.
- TDD: mỗi task có test đỏ trước. `pnpm ai` + `pnpm check` xanh ở cuối.
- **Không commit, không push khi người dùng chưa yêu cầu.**

## Review Focus

1. **Field trong wrapper Drupal** (`.at-stack > div.form-item > .at-field`): margin cũng phải bỏ. Test ở Task 1.
2. **Component đứng ngoài stack** (`at-page-header` ngay trong `at-shell__main`): vẫn giữ margin cũ. Test ở Task 1.
3. **Tabs có panel trong stack:** list vẫn giữ 16px với panel. Test ở Task 1.
4. **Menu không JS** (không có `data-state`): vẫn hiện ngay bằng `absolute` khi mở. Test ở Task 5.
5. **Menu trong topbar sticky sau khi đổi z:** menu vẫn nằm trên header bảng sticky và dưới dialog. Test ở Task 4.

---

### Task 1: Gap là khoảng cách duy nhất trong stack / grid (71, 72)

**Files:**
- Modify: `packages/css/src/components/stack/stack.css`, `packages/css/src/components/grid/grid.css`
- Modify: `guides/foundations/layout/{en,vi}.md` (quy tắc), `packages/css/src/components/tabs/meta.ts` (sửa mistake `--flush` của D1)
- Test: `packages/css/test/browser/cloud-feedback-3e.spec.ts`, `tools/ai-gen/test/components.test.ts` (test "tabs meta covers flush…" của D1 sửa theo)

- [ ] **Step 1: Test đỏ** `"stack and grid gaps are the only space (71, 72)"`, chèn markup vào `main` bằng `inject`:
  - `at-stack at-stack--gap-4` chứa `at-breadcrumb`, `at-page-header`, `at-tabs` (không panel), `at-pagination`: `margin-top` / `margin-bottom` của từng con là `0px`; `margin-bottom` của `.at-tabs__list` là `0px`; khoảng giữa đáy page-header và đỉnh tabs = 16px.
  - `at-stack at-stack--gap-4` chứa 2 `at-field` → đỉnh field 2 cách đáy field 1 đúng 16px. Cùng với `div.form-item > .at-field` (wrapper Drupal).
  - `at-grid at-grid--cols-2` chứa 2 `at-field` → `margin-bottom` = `0px`.
  - Đối chứng: `at-page-header` là con trực tiếp của `main` → `margin-bottom` = `24px`; `at-tabs` có `at-tabs__panel` trong stack → list `margin-bottom` = `16px`.
- [ ] **Step 2: Chạy** `pnpm --filter @adtrue/css build && pnpm exec playwright test cloud-feedback-3e -g "only space"`. Kỳ vọng: FAIL (margin 24px, 16px).
- [ ] **Step 3: CSS** trong `stack.css` (đặt sau quy tắc `--row` hiện có):
  ```css
  :where(.at-stack, .at-grid) > :where(.at-page-header, .at-breadcrumb, .at-field, .at-pagination),
  :where(.at-stack, .at-grid) > * > :where(.at-field):only-child,
  :where(.at-stack, .at-grid) > :where(.at-tabs:not(:has(> .at-tabs__panel))) > :where(.at-tabs__list) { margin-block: 0; }
  ```
  `grid.css` không cần sửa nếu luật trên nằm trong `stack.css` và test grid xanh; nếu file layer khiến thứ tự khác, chuyển luật vào `grid.css`.
- [ ] **Step 4: Tài liệu:** `layout` en / vi thêm vào "Rules": "Inside `at-stack` and `at-grid`, the gap is the only space: page header, breadcrumb, field, pagination and panel-less tabs drop their outer margin there." Mistake `--flush` của tabs (D1): bad đổi thành "Panel-less tabs in a toolbar row that is not an at-stack, without a modifier"; why đổi theo. Sửa test D1 cho khớp (`bad` chứa "toolbar").
- [ ] **Step 5: Chạy lại** test Step 1, `pnpm exec playwright test examples.spec visual -g "page-header|breadcrumb|tabs|form-field|pagination|stack|grid"` và `pnpm vitest run tools/ai-gen/test`. Kỳ vọng: PASS. Ảnh visual đổi thì xem bằng mắt từng ảnh trước khi cập nhật (`--update-snapshots`), ghi ruling.
- [ ] **Step 6: Commit** (khi được phép): `Stack / grid: gap là khoảng cách duy nhất (71, 72)`.

### Task 2: Phân trang canh trái `at-pagination--start` (73)

**Files:**
- Modify: `packages/css/src/components/pagination/{pagination.css,meta.ts}`, `packages/react/src/components/pagination.tsx`, `guides/ui-patterns/data-tables/{en,vi}.md`
- Create: `packages/css/src/components/pagination/examples/start.html`, `packages/react/examples/pagination/start.tsx`
- Test: `cloud-feedback-3e.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Produces: class `at-pagination--start` (meta `modifiers`); React `PaginationProps.align?: "start" | "end"` (mặc định end, không đổi output).

- [ ] **Step 1: Test đỏ:**
  - Trình duyệt, `start.html` ở 1280px và 375px: `justify-content` = `flex-start`; ở 375px nút "Sau" không chạm mép phải (`right` của nút ≤ `innerWidth - 56`).
  - React: `renderToStaticMarkup(<Pagination aria-label="Phân trang" page={2} count={5} align="start" />)` chứa `class="at-pagination at-pagination--start"`; không truyền `align` thì không có modifier.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: CSS** `.at-pagination--start { justify-content: flex-start; }` và trong `@media (max-width: 599px)` `.at-pagination--start { justify-content: flex-start; }` (đặt sau luật `space-between`). Meta: modifier `start`, ví dụ `start` (vi "Canh trái", en "Start-aligned"). React: thêm `align`. Tài liệu `data-tables`: "Use `at-pagination--start` when a floating button sits in the bottom-right corner (the assistant)."
- [ ] **Step 4: Chạy lại** + parity / examples cho `pagination/start`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Pagination: at-pagination--start (73)`.

### Task 3: Radio và `at-table__sub` (74, 75)

**Files:**
- Modify: `packages/css/src/components/radio/radio.css`, `packages/css/src/components/table/table.css`
- Test: `cloud-feedback-3e.spec.ts`

- [ ] **Step 1: Test đỏ:**
  - `"an unchecked radio group draws empty boxes (74)"`: inject 3 radio cùng `name`, không cái nào `checked` → `background-color` của mỗi `.at-radio__box` bằng `--at-color-surface` (không phải primary), ở light và dark.
  - `"at-table__sub can be a row stack (75)"`: inject `<td><span class="at-table__sub at-stack at-stack--row at-stack--gap-2"><span>Hà Nội</span><span>App 3.2</span></span></td>` → `display` = `flex`; hai span cùng `top`. Đối chứng: `at-table__sub` một mình → `display: block`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL cả hai.
- [ ] **Step 3: Sửa:** bỏ dòng `.at-radio__input:indeterminate + .at-radio__box` khỏi luật tô màu (comment: "Radios have no mixed state; every radio of an unchecked group matches :indeterminate"). Trong `table.css`, tách `display: block` của `.at-table__sub` sang `:where(.at-table__sub) { display: block; }`.
- [ ] **Step 4: Chạy lại** + `examples.spec -g "radio|table"`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Radio: bỏ :indeterminate (74); at-table__sub nhường display cho stack (75)`.

### Task 4: Lịch khoảng ngày và z của lớp tạm thời (77)

**Files:**
- Modify: `packages/tokens/tokens/semantic.tokens.json` (`z.dropdown` 1000 → 1200, sửa `usage` nếu có), `packages/js/src/behaviors/daterange.ts` (dòng `float(toggle, pop, "bottom-end")`)
- Test: `packages/tokens/test/values.test.ts`, `cloud-feedback-3e.spec.ts`

- [ ] **Step 1: Test đỏ:**
  - Token: `--at-z-dropdown` > `--at-z-sticky` và < `--at-z-overlay`.
  - Trình duyệt `"the range calendar opens from the field and nothing covers it (77)"`: mở `app-shell` có sidebar ở 1280px (`open(page, "app-shell", "basic.html", 1280, true)`), inject một `at-daterange` (markup của `date-range-picker/examples/basic.html`) làm con đầu của `at-shell__main`, bấm mở. Kiểm: mép trái của lịch ≥ mép trái của `.at-daterange` − 1; `document.elementFromPoint` tại (left + 8, top + 8) của lịch nằm trong lịch.
  - Đối chứng (Review Focus 5): menu mở trong `at-topbar` nằm trên `thead` sticky của một bảng (cùng điểm kiểm `elementFromPoint`); một `dialog.at-dialog` mở bằng `showModal()` nằm trên menu.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL (lịch dưới sidebar, mép trái lệch).
- [ ] **Step 3: Sửa** token; `daterange.ts`: `float(el, pop, "bottom-start")` (`el` là `.at-daterange`, tham số của `attach(el)`), comment "Anchor the two-month calendar at the field's left edge: from the toggle at the end it ran off the left side, under the sidebar". `pnpm --filter @adtrue/tokens build && pnpm --filter @adtrue/js build && pnpm --filter @adtrue/css build`.
- [ ] **Step 4: Chạy lại** + `playwright test -g "daterange|date-range|menu|popover|combobox|select"` + `vitest packages/tokens packages/js`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `z-dropdown trên lớp sticky; lịch khoảng ngày neo theo trường (77)`.

### Task 5: Menu không làm nháy thanh cuộn (79)

**Files:**
- Modify: `packages/css/src/components/dropdown-menu/dropdown-menu.css`, `packages/css/src/components/popover/popover.css`
- Test: `cloud-feedback-3e.spec.ts`

- [ ] **Step 1: Test đỏ** `"opening a row menu never grows the scroll area (79)"`: `table/sticky-last-col.html` ở 1024px với JS; đặt menu (helper `menu(true)`) vào ô cuối của dòng cuối; ghi `scrollHeight` và `clientWidth` của `.at-table-wrap`; gắn `ResizeObserver` + `requestAnimationFrame` theo dõi `scrollHeight` từ trước lúc bấm tới 5 khung hình sau → giá trị lớn nhất không vượt giá trị ban đầu. Đối chứng không JS: menu mở có `position: absolute` và hiện ngay (`visibility: visible`).
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL (scrollHeight tăng ở khung đầu). Nếu xanh trước khi sửa, tăng độ dài menu (10 mục) và ghi ruling.
- [ ] **Step 3: CSS:**
  ```css
  /* JS places the content with position: fixed on toggle; until then it must not grow a scroll container (details-overlay.ts). */
  .at-menu[data-state="ready"][open] > .at-menu__content:not([data-at-placed]) { position: fixed; top: 0; left: 0; visibility: hidden; }
  ```
  và luật tương ứng `.at-popover[data-state="ready"][open] > .at-popover__content:not([data-at-placed])`.
- [ ] **Step 4: Chạy lại** + `playwright test -g "menu|popover|cloud-feedback"`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Menu / popover: ẩn cố định tới khi JS đặt vị trí (79)`.

### Task 6: Changeset và kiểm tra

- [ ] `.changeset/cloud-feedback-batch3-e-a.md`: **minor** `@adtrue/tokens`, `@adtrue/css`, `@adtrue/js`, `@adtrue/react` (có modifier và prop mới); tiếng Việt, một gạch đầu dòng mỗi mục 71–75, 77, 79.
- [ ] Chạy `adtrue-ui check --migrate` trên code Cloud trước / sau (không đổi ở E-a, vì không sửa lint).
- [ ] `pnpm ai`, `pnpm check`. Kỳ vọng: xanh.
- [ ] Commit (khi được phép): `Góp ý AdTRUE Cloud đợt 3, nhóm E-a`.
