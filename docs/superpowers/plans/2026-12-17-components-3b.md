# Component đợt 3b: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm bốn component (Inline edit, Transfer, Tree select, Cascader) và trang pattern Common actions, đồng thời sửa chỗ mâu thuẫn về sửa tại chỗ trong trang Forms.

**Architecture:** Mỗi component đi theo khuôn của đợt 3a:
- thư mục `packages/css/src/components/<name>/` gồm `meta.ts`, CSS và ví dụ;
- một behavior trong `packages/js/src/behaviors/`;
- bản React cùng các bản React của ví dụ.

Phần lõi được dùng lại, không viết mới:
- Tree select bọc `tree` (không sửa `tree.ts`) và lọc bằng thuộc tính `hidden` trên `.at-tree__item`. `tree` vốn chỉ đi qua các dòng đang hiện, nhờ `getClientRects`.
- Popup dùng `float`/`onOutside` từ `overlay.ts`.
- Phần lọc bỏ dấu tiếng Việt viết một lần trong helper `packages/js/src/filter.ts`, Tree select và Transfer dùng chung.

**Tech Stack:** CSS thuần (`@layer`), TypeScript, React 19, Astro/Starlight, vitest, Playwright, pnpm monorepo.

**Spec:** `docs/superpowers/specs/2026-12-17-components-3b-design.md`. Spec chung của bước 3: `2026-12-17-missing-components-design.md` (mục 3, định nghĩa xong).

## Global Constraints

- Giữ nguyên toàn bộ Global Constraints của `docs/superpowers/plans/2026-12-17-components-3a.md`:
  - tiền tố `at-` và `--at-`;
  - state viết bằng thuộc tính;
  - AA ở cả nền sáng và tối;
  - không tải tài nguyên ngoài;
  - tên giữ tiếng Anh;
  - `style` inline chỉ đặt biến tuỳ chỉnh;
  - dữ liệu ví dụ là dữ liệu AdTRUE thật, tiếng Việt;
  - mọi ví dụ HTML có bản React cùng tên;
  - thứ tự build trước khi chạy test trình duyệt;
  - `ai/` chỉ sinh bằng `pnpm ai`;
  - không commit khi chưa được yêu cầu.
- Cả bốn component thuộc nhóm `input`, nên state bắt buộc là `disabled`, `readonly`, `invalid`. `overflow` được đáp ứng bằng `longtext.html` (`longText: true`).
- Lint dựa trên thuộc tính thì viết thành luật `aria` trong meta (báo bằng `AT-ARIA-01`). Chỉ `AT-INLINE-EDIT-01` là luật riêng.
- Mọi component mới có `refs`, và tên được thêm vào `STEP3_COMPONENTS` trong `packages/css/src/registry/catalog.ts`. Dòng catalog tương ứng chuyển từ `3b` sang `have` ngay trong task của component đó (test `validateCatalog` buộc phải làm vậy).
- Sự kiện mới `at:search` (detail `{ query: string, pane?: "source" | "target" }`) được thêm vào kiểu của `emit` trong `packages/js/src/core.ts`.
- React của component có behavior là client component (`"use client"`), dùng `useBehaviorNode` và `useControlledValue` như `multi-select.tsx`. Control mà behavior dựng thì React render sẵn, và behavior "nhận" nó (`:scope > .at-<name>__control`), như `multiselect.ts` đang làm.
- Chạy toàn bộ test hiện có của `tree` trước Task 3 để ghi lại số test làm mốc; sau Task 3 số đó không được giảm.

## Review Focus

1. **Lọc ẩn cả nhánh cha:** khi tìm "Royal" trong Tree select, nhánh "Hà Nội" phải hiện và mở, còn "TP.HCM" bị ẩn. Xoá ô tìm thì mọi mục hiện lại, và các nhánh trở về trạng thái mở/đóng trước khi tìm. Test ở Task 3.
2. **Transfer giữ đúng giá trị form sau khi chuyển qua lại nhiều lần,** kể cả mục `disabled` (không chuyển được và vẫn giữ trạng thái). Test ở Task 2: `FormData` sau khi Thêm rồi Bỏ.
3. **Inline edit đặt trong `<form>` lớn:** lint báo AT-INLINE-EDIT-01. Ngoài ra, Enter trong ô nhập không được gửi form ngoài, kể cả khi lint bị bỏ qua: behavior chỉ gọi `requestSubmit()` trên form của chính nó. Test ở Task 1.
4. **Cascader đổi tầng cha thì xoá các tầng con đã chọn:** chọn lại Ngành khác thì giá trị Nhóm và Loại bị xoá, không gửi kèm đường dẫn cũ. Test ở Task 4.
5. **Tree select hay Transfer khi dữ liệu thay đổi qua `data-at-remote`:** app thay nội dung, và behavior phải gắn lại mà giữ mục đã chọn (theo `value`). Test ở Task 3 với Tree select (thay `innerHTML` của cây sau `at:search`).

---

### Task 1: Inline edit

**Files:**
- Create:
  - `packages/css/src/components/inline-edit/{inline-edit.css,meta.ts,examples/basic.html,examples/states.html,examples/longtext.html,examples/in-table.html}` (`in-table.html`: Inline edit trong ô bảng, không nằm trong form nào);
  - `packages/js/src/behaviors/inline-edit.ts`;
  - `packages/react/src/components/inline-edit.tsx`;
  - `packages/react/examples/inline-edit/*.tsx`.
- Modify:
  - `packages/css/src/components/index.ts`;
  - `packages/css/src/registry/catalog.ts` (dòng `Typography (editable)` thành `have` / `inline-edit`, và `STEP3_COMPONENTS`);
  - `packages/js/src/lib.ts`;
  - `packages/lint/src/components.ts` và `rules.ts` (AT-INLINE-EDIT-01);
  - `packages/react/src/index.ts`;
  - `guides/ui-patterns/forms/{en,vi}.md` (thay câu khuyên dùng dialog);
  - `guides/scenarios/edit/{en,vi}.md` (thêm link).
- Test:
  - `packages/css/test/browser/new-3b.spec.ts` (tạo mới);
  - `packages/lint/test/components-3b.test.ts` (tạo mới);
  - `packages/react/test/components.test.tsx`;
  - `packages/react/test/browser/controlled.spec.ts` cùng fixture `inline-edit-save.tsx`;
  - `apps/docs/test/build.test.ts`.

**Interfaces:**
- Produces:
  - behavior `inlineEdit`: name `inline-edit`, selector `[data-at-inline-edit]`;
  - controller `setValue(value: string)`: ghi chữ mới, đóng form, không phát `at:change`;
  - sự kiện `at:submit` (cancelable) với detail `{ value: string }`; nếu không bị huỷ thì gọi `form.requestSubmit()`;
  - `at:change` với `{ value }` sau khi `setValue` từ phía người dùng thành công.
- React: `InlineEdit({ value, label, editHref, formAction, name, onSave?: (v: string) => Promise<void> | void, maxLength, required, disabled, readOnly, className })`.

- [ ] **Step 1: Viết test hỏng.**
  - `new-3b.spec.ts` "inline-edit":
    - bấm bút chì thì form hiện, ô nhập được focus và chọn sẵn chữ (`selectionStart === 0`, `selectionEnd === value.length`);
    - Esc trả giá trị cũ, form ẩn, focus về bút chì;
    - Enter phát `at:submit`; nếu bị `preventDefault` thì không điều hướng;
    - khi JS tắt, bút chì là `a[href]` và form ẩn.
  - Review Focus 3: trên trang `basic.html`, dùng `page.evaluate` bọc root trong một `<form id="outer">` có listener `submit` đếm số lần; mở form sửa, nhấn Enter; form ngoài không được gửi (đếm bằng 0). Ca sai này chỉ có trong test, không đưa vào ví dụ của docs.
  - `components-3b.test.ts`:
    - AT-INLINE-EDIT-01 báo khi `.at-inline-edit` nằm trong `form`, và im lặng khi không nằm trong form;
    - thiếu `aria-label` trên `.at-inline-edit__edit` thì báo AT-ARIA-01.
  - `controlled.spec.ts`: `onSave` reject thì ô nhập có `aria-invalid="true"`, form vẫn mở, nút Lưu không còn `aria-busy`.
  - `build.test.ts`: trang `ui-patterns/forms` (en và vi) không còn chữ "rather than turning text into an input in place", và có link tới `/components/inline-edit/`.

  Run: `pnpm vitest run packages/lint/test/components-3b.test.ts` và `pnpm exec playwright test packages/css/test/browser/new-3b.spec.ts -g inline-edit`
  Expected: FAIL, vì component chưa có.

- [ ] **Step 2: Làm.**
  - CSS:
    - `.at-inline-edit` là `inline-flex`, căn giữa, `gap: var(--at-space-1)`, `max-width: 100%`;
    - `__value` dùng chung cách cắt chữ với `at-text--truncate` (khai trực tiếp, không bắt buộc thêm class);
    - `__form` là flex, ô nhập `flex: 1`, `min-width: 120px`;
    - ở chế độ sửa, `.at-inline-edit[data-state="editing"] > .at-inline-edit__value, … > .at-inline-edit__edit` có `display: none`.
  - Meta:
    - group `input`, `behavior: "inline-edit"`;
    - state: `disabled` (`disabled` trên bút chì dạng button), `readonly` (`data-readonly` trên root, không có bút chì), `invalid` (`aria-invalid`);
    - các luật `aria` theo spec §4;
    - `refs: { ant: "Typography (editable)", carbon: "—" }`;
    - `avoid` trỏ sang `form-field` và `dialog`.
  - Behavior:
    - khi gắn, đổi thẻ `a.at-inline-edit__edit` thành hành vi nút: chặn `click`, thêm `role="button"`, và giữ `href` để mở tab mới bằng chuột giữa vẫn chạy;
    - bỏ `hidden` khỏi form;
    - xử lý Esc và `[data-at-close]`;
    - có vùng live `generated(<span class="at-sr-only" aria-live="polite">)` để báo "Đã lưu".
  - Lint `checkInlineEdit`: dùng `closest("form")` trên phần tử cha của root. Level error, category `style`.
  - Sửa các trang guide theo spec §4.

  Run: lệnh của Step 1, cộng với `pnpm vitest run packages/react tools/guides apps/docs/test`.
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual và kiểm bằng mắt.** Chạy `tests/visual -g inline-edit` hai lần, xem ảnh `inline-edit-light-1280.png`.

### Task 2: Transfer

**Files:**
- Create:
  - `packages/js/src/filter.ts`;
  - `packages/css/src/components/transfer/{transfer.css,meta.ts,examples/basic.html,examples/states.html,examples/longtext.html}`;
  - `packages/js/src/behaviors/transfer.ts`;
  - `packages/react/src/components/transfer.tsx`;
  - `packages/react/examples/transfer/*.tsx`.
- Modify: `components/index.ts`, `catalog.ts`, `js/src/lib.ts`, `js/src/core.ts` (`at:search`), react `index.ts`.
- Test: `packages/js/test/filter.test.ts` (tạo mới), `new-3b.spec.ts`, `components.test.tsx`, `controlled.spec.ts`.

**Interfaces:**
- Produces `filter.ts`:

  ```ts
  /** Hides items whose text does not contain the folded query; returns how many stay visible. */
  export function filterItems(items: HTMLElement[], query: string, text?: (el: HTMLElement) => string): number;
  /** A role=status line ("Không tìm thấy") shown when count is 0; returns an update function. */
  export function emptyNote(container: HTMLElement, label: string): (count: number) => void;
  ```

  `filterItems` dùng `fold` từ `text.ts` và đặt `hidden` lên từng item.
- Behavior `transfer`: name `transfer`, selector `[data-at-transfer]`.
  - controller `setValue(values: string[])`;
  - `at:change` với `{ value: string[] }`;
  - `at:search` với `{ query, pane }` khi có `data-at-remote`.
- React: `Transfer({ name, label, items: { value: string; label: string; description?: string; disabled?: boolean }[], value, defaultValue, onValueChange, titles?: [string, string], disabled, readOnly, invalid, remote, onSearch })`.

- [ ] **Step 1: Viết test hỏng.**
  - `filter.test.ts`: "ha noi" khớp "Hà Nội"; "  " (chỉ có khoảng trắng) hiện tất cả; giá trị trả về là số mục còn hiện.
  - `new-3b.spec.ts` "transfer":
    - đánh dấu 3 mục bên trái, "Thêm (3)" bật; bấm thì "Đã chọn (n+3)" đúng và vùng live có "Đã thêm 3";
    - `FormData` của form sau khi Thêm rồi Bỏ chỉ chứa các mục bên phải (Review Focus 2);
    - mục `disabled` không chuyển được;
    - "Chọn tất cả" chỉ đánh dấu các mục đang hiện sau khi lọc;
    - ↓ và ↑ di chuyển focus giữa các checkbox;
    - viewport 480px: hai ô xếp dọc (`top` của ô phải lớn hơn `bottom` của ô trái);
    - khi JS tắt: một danh sách checkbox, gửi form đúng.
  - `controlled.spec.ts`: `Transfer` có `value` điều khiển, cha không nhận thay đổi thì giữ giá trị cũ.

  Run: `pnpm vitest run packages/js/test/filter.test.ts` và `pnpm exec playwright test packages/css/test/browser/new-3b.spec.ts -g transfer`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §3.**
  - Giá trị form: behavior giữ các checkbox gốc (cùng `name[]`) trong DOM. Mỗi mục chuyển ô bằng cách di chuyển `<li>` của nó sang ô kia, và `checked` của checkbox gốc thể hiện "đã chọn". Checkbox dùng để đánh dấu là checkbox `generated` riêng, không có `name`.
  - CSS:
    - lưới 3 cột (`1fr auto 1fr`), ô `__pane` cao 320px và cuộn;
    - `@container` hoặc `@media (max-width: 640px)` thì xếp dọc;
    - nút chuyển có nhãn "Thêm (n) →" và "← Bỏ (n)", ở màn hẹp đổi thành "Thêm ↓" và "↑ Bỏ".
  - Meta:
    - state `disabled`, `readonly` (`aria-readonly` trên fieldset), `invalid` (`aria-invalid`), `loading` (`aria-busy` trên `__pane`);
    - luật `aria`: `.at-transfer` cần `aria-labelledby`, hoặc là fieldset có legend. Vì luật `aria` chỉ kiểm thuộc tính, ca fieldset được miễn bằng selector `div.at-transfer`;
    - `refs: { ant: "Transfer", carbon: "—" }`.

  Run: các lệnh của Step 1, cộng `pnpm vitest run packages/react packages/css/test`.
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual và kiểm bằng mắt** (`-g transfer`).

### Task 3: Tree select

**Files:**
- Create:
  - `packages/css/src/components/tree-select/{tree-select.css,meta.ts,examples/basic.html,examples/states.html,examples/longtext.html}`;
  - `packages/js/src/behaviors/tree-select.ts`;
  - `packages/react/src/components/tree-select.tsx`;
  - `packages/react/examples/tree-select/*.tsx`.
- Modify: `components/index.ts`, `catalog.ts`, `js/src/lib.ts`, react `index.ts`; `avoid` trong meta của `tree` và `multi-select` trỏ sang `tree-select` và `transfer`.
- Test: `new-3b.spec.ts`, `components.test.tsx`, `controlled.spec.ts`, `packages/react/test/browser/parity.spec.ts` (thêm cách mở popup cho `tree-select`, như `multi-select`).

**Interfaces:**
- Consumes: `filterItems` và `emptyNote` từ Task 2; behavior `tree` (không sửa); `float`, `onOutside`, `restoreFocus`.
- Produces: behavior `treeSelect`, name `tree-select`, selector `[data-at-tree-select]`.
  - `setOpen`, `setValue(values: string[])`;
  - `at:change` với `{ value: string[] }` (các lá được chọn);
  - `at:openchange`, `at:search`.
- React: `TreeSelect({ id, name, label, items: TreeSelectItem[], value, defaultValue, onValueChange, disabled, readOnly, invalid, remote, onSearch })`, với `TreeSelectItem = { value: string; label: string; children?: TreeSelectItem[] }`.
  - React render sẵn `at-tree-select__control` và `__content`;
  - cây nằm trong `__content`.

- [ ] **Step 1: Ghi mốc và viết test hỏng.**
  - Chạy `pnpm exec playwright test packages/css/test/browser packages/react/test/browser -g tree` và ghi số test pass vào ledger.
  - `new-3b.spec.ts` "tree-select":
    - control có `role="combobox"`, `aria-haspopup="tree"`;
    - Enter mở, focus vào ô tìm; ↓ đi vào dòng đầu của cây; Space tick; Esc đóng và trả focus;
    - tick nhánh "Hà Nội" thì control có đúng một tag "Hà Nội (2)";
    - chọn 5 lá ở nhánh khác nhau thì thấy 3 tag và "+2";
    - Backspace trong ô tìm rỗng bỏ tag cuối;
    - tìm "royal" (Review Focus 1): "Royal City" hiện, "Aeon Tân Phú" ẩn, nhánh "Hà Nội" mở; xoá ô tìm thì các nhánh về trạng thái mở/đóng ban đầu;
    - `data-at-remote` (Review Focus 5): gõ phát `at:search`; thay cây xong, mục đã chọn vẫn được tick;
    - JS tắt: cây checkbox nằm trên trang; `FormData` chứa các lá được tick;
    - popup rộng ít nhất 280px và cao nhiều nhất 360px.
  - `controlled.spec.ts`: `TreeSelect` có `value` điều khiển.

  Run: `pnpm exec playwright test packages/css/test/browser/new-3b.spec.ts -g tree-select`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §1.**
  - Lọc: đặt `hidden` lên `.at-tree__item`. Mục khớp thì bỏ `hidden` cho mọi `.at-tree__item` tổ tiên, và mở các `<details>` tổ tiên đó. Trạng thái `open` của các `<details>` được ghi lại trước khi lọc lần đầu và trả lại khi ô tìm rỗng.
  - Tag:
    - đi từ trên xuống; nhánh có checkbox `checked` và không `indeterminate` thì là một tag, và không đi vào con của nó;
    - tag là `at-tag` có nút × (`aria-label="Bỏ Hà Nội"`), bấm thì `click()` checkbox của nhánh đó.
  - Meta:
    - state `disabled`, `readonly`, `invalid` (thuộc tính trên root, behavior chép sang control), `loading` (`aria-busy` trên `__content`);
    - luật `aria`: `.at-tree-select > .at-tree` cần `aria-label|aria-labelledby`;
    - `refs: { ant: "TreeSelect", carbon: "—" }`.

  Run: lệnh của Step 1, toàn bộ `-g tree` (số test ít nhất bằng mốc), và `pnpm vitest run packages/react packages/css/test packages/js`.
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual và kiểm bằng mắt** (`-g tree-select`, chụp cả lúc popup mở bằng `zz-shot`).

### Task 4: Cascader

**Files:**
- Create:
  - `packages/css/src/components/cascader/{cascader.css,meta.ts,examples/basic.html,examples/states.html,examples/longtext.html}`;
  - `packages/js/src/behaviors/cascader.ts`;
  - `packages/react/src/components/cascader.tsx`;
  - `packages/react/examples/cascader/*.tsx`.
- Modify: `components/index.ts`, `catalog.ts`, `js/src/lib.ts`, react `index.ts`; `avoid` của `select` và `combobox` trỏ sang `cascader`.
- Test: `new-3b.spec.ts`, `components.test.tsx`, `parity.spec.ts`.

**Interfaces:**
- Consumes: `float`, `onOutside`, `restoreFocus`, `fold`.
- Produces: behavior `cascader`, name `cascader`, selector `[data-at-cascader]`.
  - `setOpen`, `setValue(path: string[])`;
  - `at:change` với `{ value: string[] }`.
- Markup tầng: `<select>` thứ k chứa mọi `<option>` của tầng k. Option tầng k > 0 có `data-parent="<value tầng k-1>"`. Không JS thì server chỉ render option khớp tầng cha đã chọn.
- React: `Cascader({ id, name, label, levels: string[], items: CascaderItem[], value, defaultValue, onValueChange, disabled, readOnly, invalid })`, với `CascaderItem = { value: string; label: string; children?: CascaderItem[] }`. `levels` là nhãn của từng tầng ("Ngành", "Nhóm", "Loại").

- [ ] **Step 1: Viết test hỏng.**
  - `new-3b.spec.ts` "cascader":
    - các `<select>` bị ẩn và `.at-cascader__next` bị ẩn khi có JS;
    - control hiện đường dẫn đã chọn;
    - Enter mở, ↓ đi trong cột, → mở cột con và focus vào mục đầu, ← quay lại;
    - Enter trên lá ghi giá trị vào cả ba `<select>`, đóng popup, focus về control;
    - đổi tầng cha (Review Focus 4): chọn Ngành khác thì `<select>` của Nhóm và Loại rỗng;
    - typeahead "si" nhảy tới "Siêu thị";
    - đường dẫn dài bị cắt ở đầu: chữ cuối nhìn thấy được (`scrollWidth > clientWidth`, và `direction` hoặc mask cho thấy phần cuối);
    - JS tắt: ba `<select>` và nút "Nạp tầng tiếp" hiện.

  Run: `pnpm exec playwright test packages/css/test/browser/new-3b.spec.ts -g cascader`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §2.**
  - Cắt ở đầu: `__path` có `direction: rtl; text-align: left; text-overflow: ellipsis`, và nội dung bọc trong `<bdi>` để chữ không bị đảo. Người làm được chọn cách khác nếu test vẫn giữ.
  - Cột: `role="listbox"`, mỗi mục `role="option"`, `aria-selected`; mục có con có icon `chevron-right` và `aria-haspopup="listbox"`.
  - Meta:
    - state `disabled`, `readonly`, `invalid` trên fieldset, behavior chép sang control;
    - luật `aria`: `.at-cascader select` cần `aria-label|aria-labelledby`;
    - `refs: { ant: "Cascader", carbon: "—" }`.

  Run: lệnh của Step 1, cộng `pnpm vitest run packages/react packages/css/test`.
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual và kiểm bằng mắt** (`-g cascader`, chụp lúc popup mở).

### Task 5: Pattern Common actions

**Files:**
- Create:
  - `guides/ui-patterns/common-actions/{meta.ts,en.md,vi.md}`;
  - `guides/ui-patterns/common-actions/examples/*.html`: ít nhất 3 `do` và 2 `dont`.
- Modify:
  - `guides/index.ts`;
  - `guides/order.ts`: `common-actions` ngay sau `data-tables`;
  - `packages/icons/icons.json` và `src/names.ts`: thêm `refresh` nếu ví dụ dùng.
- Test: `apps/docs/test/build.test.ts`, `tools/guides/test/*`.

**Interfaces:** `GuideMeta` như `guides/ui-patterns/overflow-content/meta.ts`. `components`: `button`, `icon-button`, `button-group`, `dropdown-menu`, `form-actions`, `page-header`, `confirm`, `popconfirm`.

- [ ] **Step 1: Viết test hỏng.** Trong `build.test.ts`: h1 "Common actions" có ở cả hai thứ tiếng; trong thanh bên, trang đứng ngay sau "Data tables".

  Run: `pnpm vitest run apps/docs/test`
  Expected: FAIL.

- [ ] **Step 2: Viết trang theo spec §5.**
  - Bảng nhãn chuẩn có đủ 17 hành động, mỗi hành động có nhãn tiếng Việt, icon Tabler, khi nào dùng và bị nhầm với gì.
  - Bảng "chọn component nào" cho `multi-select`, `tree-select`, `transfer`, `checkbox` đặt trong mục Mở rộng của trang này (spec §8).
  - Trong bản tiếng Anh, nhãn tiếng Việt phải nằm trong ngoặc kép (test "no Vietnamese prose").

  Run: `pnpm vitest run tools/guides apps/docs/test`
  Expected: PASS.

### Task 6: Sinh `ai/`, changeset, kiểm toàn bộ

- [ ] **Step 1:** `pnpm ai`. Viết `.changeset/components-3b.md` (minor cho `css`, `js`, `lint`, `react`, cộng `icons` nếu có đổi), liệt kê component, sự kiện `at:search`, AT-INLINE-EDIT-01, và trang pattern.
- [ ] **Step 2:** Xoá `packages/css/test/browser/zz-shot.spec.ts` nếu có. Chạy `pnpm check` ở nền.
  Expected: exit 0.
- [ ] **Step 3:** Kiểm catalog: `grep -c '"3b"' packages/css/src/registry/catalog.ts`.
  Expected: chỉ còn dòng khai kiểu (1).
