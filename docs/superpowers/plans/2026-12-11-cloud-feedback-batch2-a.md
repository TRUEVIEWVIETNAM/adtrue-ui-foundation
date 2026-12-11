# Kế hoạch triển khai: góp ý AdTRUE Cloud đợt 2, nhóm A (sửa nhỏ)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xử lý 15 ý nhỏ (23, 27, 42, 44, 48, 11, 21, 29, 43, 45, 26, 8, 35, 38, 39) để pilot AdTRUE Cloud gỡ được các bản vá CSS / JS / recipe riêng.

**Architecture:** Mỗi task sửa một vùng và có test riêng:
- token: `packages/tokens`;
- CSS component: `packages/css/src/components/<c>/`, gồm CSS, `meta.ts`, `examples/*.html`;
- React: `packages/react/src/components`, `packages/react/examples/<c>/*.tsx`;
- recipe: `tools/ai-gen/templates/recipes`.

Ví dụ HTML và React phải giống nhau từng ký tự sau khi chuẩn hoá (`packages/react/test/parity-static.test.tsx`), và qua được `adtrue-ui check`. Tài liệu `ai/` và docs sinh lại bằng `pnpm ai`.

**Tech Stack:** TypeScript, Vitest, Playwright (`packages/css/test/browser`, harness `harnessUrl(component, file, { js, theme })`), PHP CLI (`tools/ai-gen/test/drupal7.test.ts`), culori (`contrastRatio`), changesets.

**Spec:** `docs/superpowers/specs/2026-12-11-cloud-feedback-batch2-design.md` (nhóm A, mục A1–A15)

## Global Constraints

- Bản minor. Đi cùng changeset chưa phát hành `cloud-feedback-fixes.md`, nhưng dùng file changeset mới `.changeset/cloud-feedback-batch2-a.md`.
- Không đổi tên hay xoá class, token, prop hay rule ID.
- Biến CSS `--at-`, class `at-`.
- Không tải tài nguyên ngoài. Không gradient.
- Chữ ≥ 4.5:1. Viền focus và đồ hoạ ≥ 3:1, ở cả chế độ sáng và tối.
- Mốc responsive: 768px, 1024px.
- Tên (component, ví dụ, mục, h1) bằng tiếng Anh. Nội dung `/vi` bằng tiếng Việt. `ai/` bằng tiếng Anh, không sửa tay.
- Nhãn mặc định trong React là tiếng Việt, như `dismissLabel = "Đóng thông báo"`.
- Recipe Drupal sửa ở `tools/ai-gen/templates/recipes/`, không sửa `ai/recipes/`.
- TDD. Sau mỗi task chạy test của vùng đó. Cuối cùng `pnpm ai` và `pnpm check` phải xanh.
- **Không commit, không push khi người dùng chưa yêu cầu.** Bước "Commit" của mỗi task chỉ làm khi đã được cho phép. Nếu chưa, bỏ qua và để thay đổi ở working tree.
- Working tree đang có thay đổi chưa commit của ý 47 (`sticky-last-col`). Không hoàn tác, không ghi đè các thay đổi đó.

## Review Focus

1. **Chế độ `forced-colors: active`:** tab / chip đang chọn bằng `aria-pressed` hoặc `aria-current` vẫn nhìn thấy được, vì nền màu bị tắt. Test ở Task 2 và Task 3.
2. **`<button class="at-chip__label" disabled>`:** trông như chip bị khoá (`input:disabled`), không đổi nền khi hover. Test ở Task 3.
3. **Link có class chứa chuỗi `at-` nhưng không phải tiền tố** (`class="format-link"`, `class="cat-item"`): vẫn nhận màu `--at-color-link`. Link `class="at-btn"` không bị đổi màu. Test ở Task 10.
4. **Dòng list là link có `at-list__actions` bên cạnh:** Tab đi qua link rồi tới từng nút thao tác. Bấm nút không đi theo link vì nút nằm ngoài `<a>`. Dòng có viền focus khi link được focus. Test ở Task 9.
5. **`AppShell` có `AppShellMain` mang `id` khác `content`:** skip link phải trỏ đúng tới `main`. React nhận prop `mainId` (mặc định `"content"`) và truyền cho cả hai. Test ở Task 7.

---

### Task 1: Token chữ trên màu biểu đồ (A4, ý 42)

**Files:**
- Modify: `packages/tokens/tokens/semantic.tokens.json` (khối `color.chart`)
- Test: `packages/tokens/test/values.test.ts`

**Interfaces:**
- Produces: token `color-chart-1-on` … `color-chart-8-on`, tức biến CSS `--at-color-chart-N-on`. Spec D2 (`at-schedule`, nhóm D) dùng các token này.

- [ ] **Step 1: Viết test đỏ:**
  - Thêm `...Array.from({ length: 8 }, (_, i) => \`color-chart-${i + 1}-on\`)` vào `SEMANTIC_NAMES`.
  - Test `"chart-N-on reaches 4.5:1 on chart-N in light and dark"`: vòng lặp N = 1..8, `contrastRatio(on.light, chart.light) >= 4.5` và tương tự ở chế độ tối.
  - Test `"chart-N-on is white or neutral-950"`: giá trị đã resolve thuộc `{"#ffffff", "#0b0e14"}`.
- [ ] **Step 2: Chạy** `pnpm vitest run packages/tokens/test/values.test.ts`. Kỳ vọng: FAIL vì thiếu token.
- [ ] **Step 3: Thêm 8 token** dạng `"1-on"` trong `color.chart`, theo mẫu của `primary-on-filled`. Giá trị:
  - Sáng: 1, 6, 7, 8 là `{color.white}`; 2, 3, 4, 5 là `{color.neutral.950}`.
  - Tối: cả tám là `{color.neutral.950}`.
  - `usage`: "text and icons on chart-N (category bars, labels inside charts)". `avoid`: "text on other backgrounds".
- [ ] **Step 4: Chạy lại** test trên, rồi `pnpm --filter @adtrue/tokens build`. Kỳ vọng: PASS. `dist/tokens.css` có `--at-color-chart-2-on: #0b0e14`.
- [ ] **Step 5: Commit** (khi được phép): `Token: chữ trên màu biểu đồ (--at-color-chart-N-on)`.

### Task 2: Tabs `--flush` và `aria-pressed` (A1, ý 23, 44)

**Files:**
- Modify: `packages/css/src/components/tabs/tabs.css`, `tabs/meta.ts`
- Create: `packages/css/src/components/tabs/examples/toolbar.html`, `packages/react/examples/tabs/toolbar.tsx`
- Modify: `packages/react/src/components/tabs.tsx`
- Test: `packages/css/test/browser/cloud-feedback-2.spec.ts` (file mới, các task CSS sau thêm tiếp vào đây), `packages/react/test/components.test.tsx`

**Interfaces:**
- Produces:
  - class `at-tabs--flush`;
  - `TabsProps.flush?: boolean` thêm class `at-tabs--flush`;
  - nút lọc trong React viết trực tiếp `<button type="button" className="at-tabs__tab" aria-pressed>` trong `TabList`. Không thêm component.

- [ ] **Step 1: Viết test đỏ** trong `cloud-feedback-2.spec.ts`. Chép helper `open` và `beforeEach` từ `cloud-feedback.spec.ts`.
  - `"flush tabs have no gap under the list"`: mở `tabs/toolbar.html`. `margin-bottom` của `.at-tabs--flush .at-tabs__list` là `0px`. Đáy của tabs bằng đáy của select bên cạnh (chênh ≤ 1px).
  - `"aria-pressed=true looks like the selected pill"`: trong `toolbar.html`, `background-color` của `button[aria-pressed="true"]` bằng của một `a[aria-current="page"]` trong `pills.html`.
  - `"pressed tab stays visible with forced colors"`: `page.emulateMedia({ forcedColors: "active" })`. Nút pressed có `outline-style` hoặc `border-bottom-style` khác `none`, còn nút chưa pressed thì không.
  - React (`components.test.tsx`): `renderToStaticMarkup(<Tabs flush variant="pills">…)` chứa `at-tabs at-tabs--pills at-tabs--flush`.
- [ ] **Step 2: Chạy** `pnpm --filter @adtrue/css exec playwright test cloud-feedback-2` và `pnpm vitest run packages/react/test/components.test.tsx`. Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa CSS:**
  - Thêm `[aria-pressed="true"]` vào hai nhóm selector của tab đang chọn (gạch chân và pills).
  - Thêm `.at-tabs--flush .at-tabs__list { margin-bottom: 0 }`.
  - Thêm luật `@media (forced-colors: active)`: tab đang chọn (`aria-current`, `aria-selected`, `aria-pressed`) có `outline: 2px solid CanvasText`.
  - Ví dụ `toolbar.html`: `<div class="at-stack at-stack--row at-stack--align-end">` gồm `at-tabs at-tabs--pills at-tabs--flush` (3 nút "7 ngày" / "14 ngày" / "30 ngày", nút đầu `aria-pressed="true"`), cạnh một `at-field` chứa select "Công ty".
  - `meta.ts`:
    - thêm modifier `flush`;
    - thêm ví dụ `{ id: "toolbar", title: { vi: "Tabs trong thanh công cụ", en: "Tabs in a toolbar" }, file: "toolbar.html" }`;
    - thêm mistake: bad "role=tab on in-page filter buttons", good "`<button aria-pressed>` inside at-tabs--pills, no panel", why "Filters change the data shown, they do not switch panels".
- [ ] **Step 4: Thêm prop `flush` vào `Tabs`, viết `toolbar.tsx` khớp HTML.** Chạy lại các test ở Step 2 và `pnpm vitest run packages/react/test/parity-static.test.tsx`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Tabs: at-tabs--flush và aria-pressed cho nút lọc`.

### Task 3: Chip dạng nút / link (A2, ý 23)

**Files:**
- Modify: `packages/css/src/components/chip/chip.css`, `chip/meta.ts`
- Create: `chip/examples/filter-buttons.html`, `packages/react/examples/chip/filter-buttons.tsx`
- Modify: `packages/react/src/components/chip.tsx`, `packages/react/src/index.ts` (export)
- Test: `cloud-feedback-2.spec.ts`, `components.test.tsx`

**Interfaces:**
- Produces:
  - `ChipButton(props: { pressed?: boolean; variant?; color?; size?; children } & ButtonHTMLAttributes)` in `<span class="at-chip …"><button type="button" class="at-chip__label" aria-pressed="true|false">`;
  - `ChipLink(props: { current?: boolean; variant?; color?; size?; children } & AnchorHTMLAttributes)` in `<span class="at-chip …"><a class="at-chip__label" aria-current="page"?>`;
  - cả hai in icon `check` trước nhãn, giống `Chip`.

- [ ] **Step 1: Viết test đỏ:**
  - `"chip button pressed matches checked chip"`: `filter-buttons.html` có các nút `aria-pressed` và link `aria-current`. `background-color` và `color` của nút pressed bằng của `:checked + .at-chip__label` trong `basic.html`. Nút chưa pressed thì giống chip chưa chọn: nền `surface`, không có `font` của trình duyệt (`font-family` bằng của `.at-chip__label` trong `basic.html`).
  - `"chip link has no underline and pointer"`: `text-decoration-line` là `none`, `cursor` là `pointer`.
  - `"disabled chip button looks locked"`: `<button disabled>` có `opacity` bằng chip input disabled. Hover vào không đổi `background-color`.
  - `"pressed chip visible with forced colors"`: như Task 2.
  - React: `ChipButton pressed` render ra `aria-pressed="true"`, `ChipLink current` render ra `aria-current="page"`.
- [ ] **Step 2: Chạy** các test. Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa CSS:**
  - Reset cho `button.at-chip__label` và `a.at-chip__label`: `font: inherit; margin: 0; cursor: pointer; text-decoration: none`, không có nền / viền mặc định của trình duyệt mà dùng nền / viền của chip.
  - Gộp `[aria-pressed="true"]` và `[aria-current="page"]` vào mọi selector đang dùng `:checked + .at-chip__label`, gồm cả các biến thể `--light` / `--outline` / màu.
  - Thêm `:disabled` vào selector của `:disabled + .at-chip__label`.
  - `:focus-visible` của chính nút dùng cùng outline với `:focus-visible + .at-chip__label`.
  - Thêm luật `forced-colors` như Task 2.
  - Ví dụ `filter-buttons.html`: nhóm 3 nút "Online" / "Offline" / "Lỗi" (nút đầu pressed), và nhóm 3 link "Tất cả" / "Video" / "Ảnh" (link đầu current), mỗi nhóm trong `at-chip__list` có `aria-label`.
  - `meta.ts`: thêm ví dụ `{ id: "filter-buttons", title: { vi: "Nút lọc", en: "Filter buttons" } }`, và một dòng a11y "Filter chips that act at once are `<button aria-pressed>`; URL filters are `<a aria-current="page">`".
- [ ] **Step 4: Viết `ChipButton`, `ChipLink`, export, viết ví dụ React.** Chạy lại test và parity. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Chip: dạng nút aria-pressed và link aria-current`.

### Task 4: Segmented dạng link (A10, ý 45)

**Files:**
- Modify: `packages/css/src/components/segmented/segmented.css`, `segmented/meta.ts`, `tabs/meta.ts` (dòng ranh giới)
- Create: `segmented/examples/links.html`, `packages/react/examples/segmented/links.tsx`
- Modify: `packages/react/src/components/segmented.tsx`
- Test: `cloud-feedback-2.spec.ts`, `components.test.tsx`

**Interfaces:**
- Produces: `SegmentedOption.href?: string`. Khi **mọi** option có `href`, `SegmentedControl` in `<nav class="at-segmented" aria-label={label}>`, mỗi item là `<a class="at-segmented__label" href>`, và item thứ `defaultIndex` có `aria-current="page"`. Khi đó `name` không bắt buộc (đổi thành `name?: string`).

- [ ] **Step 1: Viết test đỏ:**
  - `"segmented link current matches checked option"`: `links.html` (Ngày / Tuần / Tháng, `?range=day|week|month`). Màu nền và màu chữ của `a[aria-current]` bằng của `:checked + label` trong `basic.html`. Link không gạch chân.
  - React: `SegmentedControl` với options có `href` render ra `<nav`, `aria-current="page"` đúng ở chỉ số `defaultIndex`, và không có `<input`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa CSS:**
  - Gộp `a.at-segmented__label[aria-current="page"]` vào selector của trạng thái chọn.
  - Link không gạch chân. Focus dùng `:focus-visible` của chính link.
  - `meta.ts` segmented: thêm ví dụ `{ id: "links", title: { vi: "Đổi view qua URL", en: "View links" } }`.
  - Thêm dòng vào mục `use` của segmented và mục `avoid` của tabs:
    - vi: "Cùng trang, đổi view hoặc query (`?range=`): segmented hoặc tabs pills. Sang trang khác: tabs";
    - en: "Same page, different view or query (`?range=`): segmented or pills. Another page: tabs".
- [ ] **Step 4: Sửa React, viết ví dụ.** Chạy lại test và parity. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Segmented: dạng link aria-current`.

### Task 5: Grid main / aside (A3, ý 27)

**Files:**
- Modify: `packages/css/src/components/grid/grid.css`, `grid/meta.ts`
- Create: `grid/examples/main-aside.html`, `packages/react/examples/grid/main-aside.tsx`
- Modify: `packages/react/src/components/grid.tsx`
- Test: `cloud-feedback-2.spec.ts`, `components.test.tsx`

**Interfaces:**
- Produces:
  - class `at-grid--main-aside`, `at-grid--aside-main`;
  - `GridProps.layout?: "main-aside" | "aside-main"`. Khi có `layout` thì bỏ qua `cols` và `dense`.

- [ ] **Step 1: Viết test đỏ:**
  - `"main-aside is 2fr 1fr from 1024px"`: ở 1280px, tỉ lệ độ rộng ô 1 / ô 2 nằm trong 1.9–2.1.
  - `"main-aside is one column below 1024px"`: ở 1000px, hai ô có cùng `left` và ô 2 nằm dưới ô 1.
  - `"aside-main puts the narrow column first"`: ở 1280px, ô 1 hẹp hơn ô 2.
  - `"a long unbreakable line does not widen the main column"`: chèn chuỗi 300 ký tự không có khoảng trắng vào ô 1. Grid không rộng hơn khung chứa nó.
  - React: `<Grid layout="main-aside" cols={3}>` chỉ có class `at-grid at-grid--main-aside`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa CSS.** Trong `@media (min-width: 1024px)`:
  - `--main-aside`: `grid-template-columns: minmax(0, 2fr) minmax(0, 1fr)`;
  - `--aside-main`: `minmax(0, 1fr) minmax(0, 2fr)`.
  - Ví dụ: trang chi tiết playlist, cột chính là `at-card` danh sách, cột phụ là `at-card` thông tin.
  - `meta.ts`: thêm modifiers và ví dụ `{ id: "main-aside", title: { vi: "Cột chính và cột phụ", en: "Main and aside" } }`.
- [ ] **Step 4: Sửa React, viết ví dụ.** Chạy lại test và parity. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Grid: bố cục main / aside`.

### Task 6: Select trong hàng lọc (A5, ý 48)

**Files:**
- Modify: `packages/css/src/components/stack/stack.css`, `select/meta.ts`, `guides/ui-patterns/data-tables/{en,vi}.md`
- Test: `cloud-feedback-2.spec.ts`

**Interfaces:** chỉ CSS, không có API mới.

- [ ] **Step 1: Viết test đỏ.** Dựng hàng lọc bằng `page.setContent` trên harness `stack/basic.html`, hoặc thêm ví dụ vào `stack/examples/states.html` nếu ví dụ đó đã có hàng lọc. Hàng gồm:
  - một `at-field` chứa select có option dài 60 ký tự;
  - một `.at-select` đứng thẳng trong hàng.

  Các test:
  - `"filter-row select field stops at 16rem"`: field rộng đúng 256px.
  - `"a bare select in a row does not stretch"`: `.at-select` đứng thẳng rộng ≤ 256px.
  - `"a select field outside a row is still full width"`: form một cột không đổi, field rộng bằng khung chứa.
  - `"short selects keep their natural width"`: select có option 6 ký tự hẹp hơn 256px.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Thêm luật** vào `stack.css`, cạnh các luật `.at-stack--row > .at-field` có sẵn:
  - `.at-stack--row > .at-field:has(> .at-select)` và `.at-stack--row > * > .at-field:last-child:has(> .at-select)` có `max-inline-size: 16rem`;
  - `.at-stack--row > .at-select` có `width: auto; max-inline-size: 16rem`.

  Tài liệu:
  - `select/meta.ts`: thêm mistake, bad "A bare at-select in a filter row", good "Wrap it in at-field; in at-stack--row it stops at 16rem", why "A full-width select stretches across the row; a long option makes the field as wide as its text".
  - `data-tables` en / vi: thêm câu tương ứng vào mục Filter row.
- [ ] **Step 4: Chạy lại.** Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Stack: select trong hàng lọc tối đa 16rem`.

### Task 7: Skip link (A6, ý 11)

**Files:**
- Create: `packages/css/src/components/skip-link/{skip-link.css, meta.ts, examples/basic.html, examples/states.html, examples/longtext.html}`
- Modify: `packages/css/src/components/index.ts` (import và thêm `skipLinkMeta` vào mảng). `scripts/build.ts` tự gom `<name>/<name>.css` của mọi component trong registry, không cần sửa gì thêm.
- Modify: `packages/css/src/components/app-shell/examples/*.html` (thêm skip link làm con đầu tiên của `.at-shell`, `main` có `id="content"`)
- Create: `packages/react/src/components/skip-link.tsx`, `packages/react/examples/skip-link/*.tsx`
- Modify: `packages/react/src/components/app-shell.tsx`, `packages/react/examples/app-shell/*.tsx`, `packages/react/src/index.ts`
- Test: `cloud-feedback-2.spec.ts`, `components.test.tsx`

**Interfaces:**
- Produces:
  - class `at-skip-link`, nhóm `layout`, title en "Skip link", vi "Liên kết bỏ qua";
  - `SkipLink({ href = "#content", children = "Bỏ qua tới nội dung", ...AnchorHTMLAttributes })`;
  - `AppShellProps.skipLink?: string | false`: nhãn, hoặc `false` để tắt. Mặc định là `"Bỏ qua tới nội dung"`;
  - `AppShellProps.mainId?: string`, mặc định `"content"`;
  - `AppShell` in `<SkipLink href={"#" + mainId}>` trước `children`, và truyền `mainId` qua context để `AppShellMain` đặt `id` khi không có `id` riêng.

- [ ] **Step 1: Viết test đỏ:**
  - `"skip link is hidden until focused"`: kích thước ≤ 1px trước khi Tab. Sau khi nhấn Tab, nó là `document.activeElement`, rộng > 1px, nằm trong viewport, ở trên topbar (`elementFromPoint` tại tâm trả về chính link).
  - `"skip link focus ring reaches 3:1"`: `outline-color` so với `background-color` của `body` đạt ≥ 3 (dùng `contrastRatio` từ `packages/tokens/src/contrast`).
  - `"Enter on the skip link moves to main"`: Tab, Enter, rồi `location.hash === "#content"`.
  - React:
    - `<AppShell>` render ra `<a class="at-skip-link" href="#content">Bỏ qua tới nội dung</a>` làm con đầu tiên;
    - `<AppShell mainId="noi-dung"><AppShellMain/></AppShell>` có `href="#noi-dung"` và `<div class="at-shell__main" id="noi-dung"`;
    - `skipLink={false}` không in skip link.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Viết CSS:**
  - Lúc nghỉ dùng cùng khối thuộc tính như `.at-sr-only`.
  - `:focus` / `:focus-visible`: `position: fixed`, `inset-block-start` và `inset-inline-start` là `var(--at-space-2)`, `z-index: var(--at-z-toast)`, padding `var(--at-space-2) var(--at-space-3)`, nền `--at-color-surface`, chữ `--at-color-link`, `border-radius: var(--at-radius-md)`, `box-shadow: var(--at-shadow-md)`, `outline: 2px solid var(--at-color-focus-ring)`.
  - `meta.ts`: `noJs` "Fully static.", a11y "First focusable element of the page; href points at the main landmark's id".
- [ ] **Step 4: Viết React, ví dụ, sửa ví dụ app-shell cả HTML lẫn React.** Chạy lại test, parity và `pnpm vitest run packages/react/test`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Skip link và AppShell tự in skip link`.

### Task 8: Progress theo màu (A7, ý 21)

**Files:**
- Modify: `packages/css/src/components/progress/progress.css`, `progress/meta.ts`, `progress/examples/states.html`
- Modify: `packages/react/src/components/progress.tsx`, `packages/react/examples/progress/states.tsx`
- Test: `cloud-feedback-2.spec.ts`, `components.test.tsx`

**Interfaces:**
- Produces:
  - class `at-progress--success|warning|danger|info`;
  - `ProgressProps.color?: "success" | "warning" | "danger" | "info"`.

- [ ] **Step 1: Viết test đỏ:**
  - `"colored bars use the filled status color"`: với mỗi màu, `background-color` của `.at-progress--<c> .at-progress__bar` bằng giá trị tính được của `var(--at-color-<c>-filled)`.
  - `"each bar reaches 3:1 against its track in light and dark"`: chạy cả hai theme của harness. Tương phản giữa thanh và `background-color` của `.at-progress` ≥ 3.
  - React: `<Progress value={40} color="danger">` có class `at-progress at-progress--danger`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL. Nếu test 3:1 FAIL với một màu (ví dụ `warning-filled` trên `surface-subtle` ở chế độ sáng), **dừng lại và báo người dùng**. Không tự đổi token.
- [ ] **Step 3: Thêm 4 luật modifier.** Thêm 4 thanh vào `states.html` với `aria-label` tiếng Việt ("Tỉ lệ phát đúng lịch 92%"…). Thêm modifiers vào `meta.ts`.
- [ ] **Step 4: Sửa React, ví dụ.** Chạy lại test và parity. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Progress: màu trạng thái`.

### Task 9: Dòng list là link (A8, ý 29)

**Files:**
- Modify: `packages/css/src/components/list/list.css`, `list/meta.ts`
- Create: `list/examples/linked.html`, `packages/react/examples/list/linked.tsx`
- Modify: `packages/react/src/components/list.tsx`, `packages/react/src/index.ts`
- Test: `cloud-feedback-2.spec.ts`, `components.test.tsx`

**Interfaces:**
- Produces:
  - markup `<li class="at-list__item"><a class="at-list__body" href>…title/meta…</a><div class="at-list__actions">…</div></li>`;
  - `ListBodyLink = part("at-list__body", "a", "ListBodyLink")`.

- [ ] **Step 1: Viết test đỏ** trên `linked.html` (luồng sự kiện: 3 dòng, dòng 2 có nút "Xem log" trong actions):
  - `"linked body keeps text color and no underline"`: `color` của `a.at-list__body` bằng `--at-color-text`, `text-decoration-line` là `none`.
  - `"hovering the link highlights the row and underlines the title"`: hover vào `a`. `background-color` của `li` bằng `--at-color-surface-hover`, `.at-list__title` có `text-decoration-line: underline`.
  - `"focus ring is drawn on the row"`: Tab tới link. `outline-style` của `li` là `solid`.
  - `"tab order: row link then its action"`: Tab ba lần, thứ tự activeElement là link 1, link 2, nút "Xem log".
  - `"the link fills the row height"`: chiều cao của `a` bằng chiều cao nội dung của `li` (trừ padding), chênh ≤ 1px.
  - React: `ListBodyLink` render ra `<a class="at-list__body"`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa CSS:**
  - `a.at-list__body`: `color: inherit; text-decoration: none; align-self: stretch; justify-content: center`;
  - `.at-list__item:has(> a.at-list__body:hover)` có nền `surface-hover`;
  - `a.at-list__body:hover .at-list__title` có `text-decoration: underline`;
  - `.at-list__item:has(> a.at-list__body:focus-visible)` có outline như `.at-list__item:focus-visible`, còn `a.at-list__body:focus-visible` có `outline: none`.
  - `meta.ts`: thêm ví dụ `{ id: "linked", title: { vi: "Dòng là liên kết", en: "Linked rows" } }`, và mistake bad "at-list__link wrapping the whole row", good "a.at-list__body", why "at-list__link is a small text link for actions".
- [ ] **Step 4: Sửa React, ví dụ.** Chạy lại test và parity. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `List: dòng là liên kết (a.at-list__body)`.

### Task 10: Link thường trong `.at-root` và trong bảng (A9, ý 43)

**Files:**
- Modify: `packages/css/src/base.css:36`, `packages/css/src/components/table/table.css:98-113`
- Modify: `guides/foundations/content/{en,vi}.md` (mục về link; nếu trang khác hợp hơn thì đặt ở đó)
- Test: `cloud-feedback-2.spec.ts`

**Interfaces:**
- Selector "link không phải component": `a:not([class^="at-"]):not([class*=" at-"])`. Dùng trong `:where()` ở `base.css`. Trong `table.css` dùng đúng selector này thay cho `a:not([class])`, giữ nguyên độ ưu tiên hiện có của từng luật bảng.

- [ ] **Step 1: Viết test đỏ.** Dùng `page.setContent` trong harness có `.at-root`:
  - `"host-classed links use the link token"`: `<a class="active">`, `<a class="format-link">`, `<a class="cat-item">` đều có `color` bằng `--at-color-link`.
  - `"component links keep their own color"`: `<a class="at-btn at-btn--filled">` có `color` bằng `--at-color-primary-on-filled`, `<a class="x at-tabs__tab">` không có màu link.
  - `"paragraph links stay underlined"`: `<p><a class="active">` có `text-decoration-line: underline`.
  - `"host-classed links in table cells follow the table rule"`: `<td><a class="active">` không gạch chân, có màu `--at-color-text`. Khi hover thì có màu link và gạch chân.
  - `"specificity stays zero in .at-root"`: `.x a { color: rgb(1, 2, 3) }` của host vẫn thắng.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL ở 3 test đầu và test bảng.
- [ ] **Step 3: Đổi selector trong `base.css` và bốn luật trong `table.css`.** Docs content en / vi thêm mục "Links":
  - link trong đoạn văn giữ gạch chân (WCAG 1.4.1);
  - link trong bảng / list chỉ gạch chân khi hover;
  - link mang class của host cũng nhận màu `--at-color-link`.
- [ ] **Step 4: Chạy lại test và test ảnh** (`pnpm --filter @adtrue/css exec playwright test`). Nếu ảnh nào đổi, xem diff:
  - chỉ đổi màu của link có class host thì cập nhật baseline;
  - đổi khác thì dừng lại và báo.
- [ ] **Step 5: Commit** (khi được phép): `Link mang class của host nhận màu link token`.

### Task 11: Form actions dính đáy (A11, ý 26)

**Files:**
- Create: `packages/css/src/components/form-actions/{form-actions.css, meta.ts, examples/basic.html, examples/states.html, examples/longtext.html}`
- Modify: `packages/css/src/components/index.ts` (thêm `formActionsMeta`; bundle tự gom như Task 7)
- Create: `packages/react/src/components/form-actions.tsx`, `packages/react/examples/form-actions/*.tsx`
- Modify: `packages/react/src/index.ts`
- Test: `cloud-feedback-2.spec.ts`, `components.test.tsx`

**Interfaces:**
- Produces:
  - class `at-form-actions`, modifier `at-form-actions--sticky`; nhóm `forms`, title en "Form actions", vi "Hàng nút của form";
  - `FormActions({ sticky?: boolean } & HTMLAttributes<HTMLDivElement>)`.
- Task F1 của nhóm F dùng class này cho `form-actions` của Drupal.

- [ ] **Step 1: Viết test đỏ.** `states.html` là form dài (12 field) có `at-form-actions--sticky` chứa nút "Huỷ" và "Lưu lịch".
  - `"actions sit at the end, 8px apart"`: `justify-content` là `flex-end`, `gap` là `8px`.
  - `"sticky actions stay in view while the form scrolls"`: ở viewport 375×700, cuộn tới giữa form, nút "Lưu lịch" nằm trong viewport và đáy hàng nút bằng đáy viewport (chênh ≤ 1px).
  - `"sticky bar is opaque with a top border"`: `background-color` bằng `--at-color-surface`, `border-top-width` là `1px`.
  - `"inside at-shell--fit it sticks to the main area"`: dựng `at-shell--fit` có main cuộn, rồi kiểm tra như test 2 theo đáy của `at-shell__main`.
  - React: `<FormActions sticky>` có class `at-form-actions at-form-actions--sticky`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Viết CSS:**
  - `.at-form-actions`: `display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--at-space-2); margin: 0`.
  - `--sticky`: `position: sticky; bottom: 0; z-index: var(--at-z-sticky)`, padding `var(--at-space-3) 0`, nền `surface`, `border-top: 1px solid var(--at-color-border)`.
  - Viết meta, ví dụ. `basic.html` là form ngắn, không sticky.
- [ ] **Step 4: Viết React, ví dụ.** Chạy lại test và parity. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Form actions và biến thể dính đáy`.

### Task 12: Recipe Drupal: `page.tpl.php` bọc stack, có skip link (A12, A6 phần recipe, ý 8)

**Files:**
- Modify: `tools/ai-gen/templates/recipes/drupal7/page.tpl.php`
- Test: `tools/ai-gen/test/drupal7.test.ts`, `tools/ai-gen/test/drupal7/render-page.php` (chỉ sửa nếu cần thêm biến stub)

**Interfaces:**
- Consumes: class `at-skip-link` (Task 7).

- [ ] **Step 1: Viết test đỏ** `"page.tpl.php wraps the page head in at-stack and starts with a skip link"`. Render page qua `render-page.php` như test hiện có, rồi kiểm tra:
  - con đầu tiên của `.at-shell` là `a.at-skip-link[href="#content"]`;
  - `main#content > .at-stack:first-child` chứa theo thứ tự `.at-breadcrumb`, vùng messages, `.at-page-header`, `.at-tabs`;
  - `messages` rỗng thì không có phần tử trống trong stack.
- [ ] **Step 2: Chạy** `pnpm vitest run tools/ai-gen/test/drupal7.test.ts`. Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa template:**
  - thêm `<a class="at-skip-link" href="#content"><?php print t('Skip to content'); ?></a>`;
  - bọc 4 khối trong `<div class="at-stack">`, mỗi khối in có điều kiện như hiện tại.
- [ ] **Step 4: Chạy lại test**, gồm cả `"the shipped Drupal 7 samples pass check --migrate"`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Recipe Drupal 7: đầu trang bọc at-stack, skip link`.

### Task 13: Recipe Drupal: nút `<button>`, local action và page header (A13, A14, ý 35, 38)

**Files:**
- Modify: `tools/ai-gen/templates/recipes/drupal7/template.php` (`ADTRUE_THEME_button`, `ADTRUE_THEME_menu_local_action`)
- Modify: `packages/css/src/components/page-header/meta.ts` (mục `use` / `mistakes`)
- Modify: `tools/ai-gen/templates/recipes/drupal7-tabler.md` (đoạn mô tả `$action_links`)
- Test: `tools/ai-gen/test/drupal7.test.ts`

**Interfaces:**
- `#adtrue_icon` (string, tên Tabler) trên phần tử button: in `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="<sprite>#at-icon-<tên>"/></svg>` trước nhãn. Đường dẫn sprite lấy theo helper đang có trong `template.php`.
- `#adtrue_secondary = TRUE` trên một local action thì in link chữ.

- [ ] **Step 1: Viết test đỏ:**
  - Sửa test `"review: every button is type=submit, as in core"`: mọi nút là `button[type=submit]` có `name` và `value`, nhãn nằm trong `.at-btn__label`.
  - `"button label is escaped"`: `#value` bằng `Lưu <b>` thì ra chữ `Lưu &lt;b&gt;`, không có thẻ `<b>`.
  - `"#adtrue_icon prints a sprite icon before the label"`.
  - `"first local action is a filled button, the rest text links"`: hai action, cái đầu có class `at-btn at-btn--filled`, cái sau là `at-page-header__link`. `#adtrue_secondary` trên action đầu biến nó thành link chữ.
  - Test pre-1.0 variant (`"final review: pre-1.0 #adtrue_variant…"`) vẫn xanh với `<button>`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa hai hàm:**
  - `ADTRUE_THEME_button`:
    - in `<button` + `drupal_attributes($attributes)` + `>` + icon + `<span class="at-btn__label">` + `check_plain($element['#value'])` + `</span></button>`;
    - giữ `type="submit"`, `name`, `value`;
    - comment một dòng: Drupal 7 nhận nút bấm qua `name` / `value` trong `$_POST`, `<button>` gửi đủ.
  - `menu_local_action` biết action nào là đầu tiên bằng một `drupal_static` đếm trong một lần render trang.

  Tài liệu:
  - `page-header/meta.ts`: thêm mistake, bad "Every page action as at-page-header__link", good "One primary action as at-btn at-btn--filled; secondary actions (Export) as at-page-header__link", why "The page's main task must stand out; text links are for the rest".
  - `drupal7-tabler.md`: cập nhật câu về `$action_links`.
- [ ] **Step 4: Chạy lại toàn bộ `drupal7.test.ts`.** Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Recipe Drupal 7: nút <button>, local action đầu là nút chính`.

### Task 14: Recipe: bước gỡ Tabler (A15, ý 39)

**Files:**
- Modify: `tools/ai-gen/templates/recipes/migrate-from-tabler-bootstrap.md`, `tools/ai-gen/templates/recipes/drupal7-tabler.md`
- Test: `tools/ai-gen/test/recipes.test.ts`

**Interfaces:** chỉ tài liệu.

- [ ] **Step 1: Viết test đỏ** `"migrate recipe ends with Remove Tabler"`:
  - mục `## 5. Remove Tabler` là mục cuối cùng trước `## Checklist after each page` (hoặc `## Class map`);
  - mục đó chứa `adtrue-reset.css` và `adtrue-scheme.js`, và `adtrue-reset.css` xuất hiện trước `adtrue.css` trong khối code của mục;
  - `drupal7-tabler.md` chứa `drupal_add_css` với `weight`, `drupal_add_js` với `'scope' => 'header'`, và link tới mục 5.
- [ ] **Step 2: Chạy** `pnpm vitest run tools/ai-gen/test/recipes.test.ts`. Kỳ vọng: FAIL.
- [ ] **Step 3: Viết mục 5** theo spec A15:
  - điều kiện;
  - 5 bước, có khối code thẻ `<link>` / `<script>` đúng thứ tự;
  - danh sách kiểm tra: `body` margin, font `input` / `button`, margin `p` / `dl` / `ul`, màu `hr`, link mang class của host;
  - kiểm tra tương phản ở cả hai chế độ.

  `drupal7-tabler.md`: thêm đoạn trong mục Install, có đoạn PHP `drupal_add_css(path_to_theme() . '/adtrue-ui/adtrue-reset.css', array('group' => CSS_THEME, 'weight' => -100))` và `drupal_add_js(…'/adtrue-ui/adtrue-scheme.js', array('scope' => 'header', 'weight' => -100))`.

  Người làm kiểm tra lại tên file trong dist: `adtrue-scheme.js` và `adtrue-reset.css` có trong zip phát hành. Tên khác thì dùng đúng tên trong dist và báo lại.
- [ ] **Step 4: Chạy lại.** Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Recipe migrate: bước gỡ Tabler`.

### Task 15: Changeset, sinh tài liệu, kiểm tra toàn bộ

**Files:**
- Create: `.changeset/cloud-feedback-batch2-a.md`
- Generated: `ai/**`, docs (do `pnpm ai`)

- [ ] **Step 1: Viết changeset.** Minor cho `@adtrue/tokens`, `@adtrue/css`, `@adtrue/react`. Viết tiếng Việt, theo cấu trúc của `cloud-feedback-fixes.md`: mỗi ý một gạch đầu dòng, gồm tên class / prop.
  - Mục **"Thay đổi giao diện"**:
    - link mang class của host đổi sang màu link token (Task 10);
    - local action đầu tiên của recipe Drupal thành nút filled (Task 13);
    - nút của recipe Drupal là `<button>` (Task 13);
    - `AppShell` của React có thêm skip link (Task 7).
- [ ] **Step 2: Chạy** `pnpm ai`. Kỳ vọng: không lỗi. `git status` cho thấy `ai/` đổi đúng các component đã sửa.
- [ ] **Step 3: Chạy** `pnpm check`. Kỳ vọng: xanh. Nếu đỏ thì sửa ở task gây ra, không sửa `ai/` bằng tay.
- [ ] **Step 4: Báo người dùng.** Liệt kê các task, các điểm đã dừng hỏi (nếu có, ở Task 8 và Task 10), và các bản vá của pilot giờ gỡ được:

| Bản vá của pilot | Thay bằng |
|---|---|
| `.at-tabs--pills .at-tabs__tab[aria-pressed]` | Task 2 |
| `.cloud-split` | Task 5 |
| `--cloud-on-category` | Task 1 |
| giới hạn 16rem cho select | Task 6 |
| `cloud-skip-link` | Task 7 |
| `cloud-dash-feed-link` | Task 9 |
| luật link độ ưu tiên 0 | Task 10 |
| `adtrue-form-actions` sticky | Task 11 |
