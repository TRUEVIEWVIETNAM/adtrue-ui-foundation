# Trả nợ state, đợt 1 (1.20.0): kế hoạch triển khai

> **Cho agent thực thi:** BẮT BUỘC dùng superpowers:subagent-driven-development hoặc superpowers:executing-plans để làm theo từng task. Các bước dùng checkbox (`- [ ]`).

**Mục tiêu:** làm đợt 1 của spec bước 2:
- sửa lỗi `at-empty`;
- khai báo các state đã có CSS;
- read-only, invalid, warning, success, disabled cho họ ô nhập dùng chung (kèm hành vi JS);
- disabled và selected cho component điều hướng.

**Kiến trúc:** state được đặt một lần ở component nền (`at-input`, `at-textarea`, `at-select`, `at-field`). Component bọc ngoài chỉ ẩn phần tương tác bằng `:has()`. JS dùng chung một hàm `isLocked()` và một bộ chặn read-only cài khi `init`. Mỗi mục làm xong thì xoá mục tương ứng khỏi `state-debt.json` (test "debt only shrinks" bắt buộc việc này).

**Công nghệ:** CSS thuần, TypeScript, Vitest (happy-dom), Playwright, pnpm workspace.

**Spec:** `docs/superpowers/specs/2026-12-16-state-debt-design.md` (đã duyệt 2026-12-16), mục 1–5. Kế thừa `docs/superpowers/specs/2026-12-16-state-framework-design.md`.

## Ràng buộc chung

- Không commit, không push khi người dùng chưa yêu cầu (AGENTS.md). Viết test trước. `pnpm check` phải xanh trước khi báo xong.
- File trong `ai/` chỉ sinh bằng `pnpm ai`.
- Selector CSS của component bắt đầu bằng class của chính component đó (`registry.test.ts`), không nằm trong `@layer`.
- State là thuộc tính, không phải class. Read-only dùng `[readonly]` hoặc `[aria-readonly="true"]`, **không bao giờ dùng `:read-only`** (pseudo-class này khớp cả ô disabled và checkbox).
- Màu chỉ dùng token sẵn có cùng `--at-color-bg-readonly`. Chữ trên nền read-only đạt 4.5:1, viền focus đạt 3:1.
- `basic.html` không đổi, nên ảnh mẫu giao diện không được lệch. Có ảnh lệch là lỗi cần xem.
- Mục điều hướng bị khoá: link bỏ `href` và đặt `aria-disabled="true"`; nút dùng `disabled`.

## Điểm cần chú ý khi review

1. **Ô vừa `disabled` vừa `readonly`:** disabled phải thắng (mờ, `not-allowed`). Có test ở Task 3.
2. **Bỏ `readonly` sau khi trang đã chạy:** picker phải mở lại được, vì JS kiểm tra lúc người dùng bấm chứ không phải lúc init. Có test ở Task 4.
3. **Ô chỉ đọc có nút chép:** nút chép (`at-input__action[data-at-copy]`) vẫn hiện; nút hiện mật khẩu, tăng giảm, xoá thì ẩn. Có test ở Task 3.
4. **Phím mũi tên trong menu và command palette:** bỏ qua mục `aria-disabled`, kể cả khi mục đó nằm đầu hoặc cuối danh sách. Có test ở Task 6.
5. **Chế độ tối:** chữ trên `--at-color-bg-readonly` đạt 4.5:1 và nền khác nền disabled, kiểm trên trình duyệt thật. Có test ở Task 3.

## Quyết định thêm so với spec (đã cân nhắc, ghi vào ledger khi làm)

- Spec xếp hành vi JS của picker read-only (mục 4.2) vào đợt 2. Đợt 1 đã ẩn icon lịch bằng CSS, nên **làm luôn 4.2 cho các component dựa trên `at-input`**: các picker, combobox, number-input, password-input, pin-input, tags-input, search. Nếu không, ô read-only vẫn mở lịch khi bấm. Đợt 2 còn: control chọn, multi-select, file-upload, loading.
- `topbar`: `selected` vẽ bằng `at-topbar__current` nên ghi vào `STYLED_ELSEWHERE`; `disabled` được miễn, vì nút trên topbar là `icon-button` mang `disabled` riêng.
- `color-scheme`: miễn `disabled`, vì ba lựa chọn sáng / tối / theo hệ thống luôn khả dụng.

---

### Task 1: Sửa lỗi `at-empty`

**Files:**
- Modify: `packages/css/src/registry/states.ts` (đổi `attrs` của `empty` và `error`; bỏ nhánh `__empty` trong `stateMarkupOk`)
- Modify: `packages/css/src/components/table/meta.ts`, `packages/css/src/components/chart/meta.ts` (khai báo `empty`)
- Modify: `packages/css/src/registry/state-debt.json` (xoá `empty` của table và chart)
- Modify: `docs/superpowers/specs/2026-12-16-state-framework-design.md` (thêm ghi chú: "Sửa ở bước 2: class là `at-empty`")
- Test: `packages/css/test/states.test.ts`

**Interfaces:**
- Produces: `stateSpec("empty").attrs` bằng `["at-empty"]`; `stateSpec("error").attrs` bằng `["at-alert", "at-empty"]`.

- [ ] **Bước 1: Viết test hỏng:**
  - `it("data-state attrs are real classes")`: với mỗi spec có `kind === "data"` và `id !== "overflow"`, mọi phần tử của `attrs` nằm trong `allClasses(components)`;
  - `it("table and chart declare empty")`: `declaredStates(table)` và `declaredStates(chart)` chứa `"empty"`.
- [ ] **Bước 2:** chạy `pnpm vitest run packages/css/test/states.test.ts`. Kỳ vọng: 2 FAIL.
- [ ] **Bước 3:** sửa `attrs` và các chữ "at-empty-state" trong `visual`, thêm khai báo `{ id: "empty", attr: "at-empty", meaning: … }` cho table và chart, rồi xoá mục nợ tương ứng.
- [ ] **Bước 4:** chạy `pnpm vitest run packages/css/test`. Kỳ vọng: PASS.

### Task 2: Khai báo các state đã có CSS

**Files:**
- Modify: `meta.ts` và nếu thiếu thì `examples/states.html` của:
  - `disabled`: icon-button, checkbox, radio, switch, slider, chip, range-slider, swatch, segmented, number-input, textarea, select;
  - `invalid`: tags-input, multi-select;
  - `selected`: pagination, command-palette.
- Modify: `packages/css/src/registry/state-debt.json`
- Test: `packages/css/test/states.test.ts`

- [ ] **Bước 1: Viết test hỏng** `it("states that already had CSS are declared (state-debt batch 1, §2)")`: với từng cặp (component, state) ở trên, `declaredStates(c)` chứa state đó.
- [ ] **Bước 2:** chạy test. Kỳ vọng: FAIL.
- [ ] **Bước 3:** thêm dòng state vào meta (`meaning` tiếng Anh, ngắn). Thêm markup vào `states.html` khi chưa có, theo đúng cách viết của ví dụ hiện có. Xoá các mục nợ tương ứng. Không viết CSS mới.
- [ ] **Bước 4:** chạy `pnpm vitest run packages/css/test`. Kỳ vọng: PASS, kể cả "declared states have CSS".

### Task 3: Read-only cho họ ô nhập (CSS)

**Files:**
- Modify CSS: `input/input.css`, `textarea/textarea.css`, `select/select.css`, `number-input/number-input.css`, `password-input/password-input.css`, `search/search.css`, `tags-input/tags-input.css`, `pin-input/pin-input.css`, `date-picker/date-picker.css`, `time-picker/time-picker.css`, `date-range-picker/date-range-picker.css`, `date-time-picker/date-time-picker.css`, `month-picker/month-picker.css`, `combobox/combobox.css` (đúng tên file theo từng thư mục)
- Modify: `meta.ts` và `examples/states.html` của 14 component trên (khai báo `readonly`)
- Modify: `state-debt.json`
- Test: `packages/css/test/browser/states.spec.ts` (tạo mới, chạy bằng Playwright, dùng `harnessUrl` như `test/browser/inputs.spec.ts`)

**Interfaces:**
- Produces: các selector `.at-input[readonly]`, `.at-input[aria-readonly="true"]`, `.at-textarea[readonly]`, `.at-select__control[aria-readonly="true"]`.
- Phần bị ẩn khi ô bên trong chỉ đọc (dạng `.<root>:has(.at-input[readonly], .at-input[aria-readonly="true"]) .<root>__<el> { display: none }`):

  | Component | Phần tử ẩn |
  |---|---|
  | number-input | `__steps` |
  | password-input | `__toggle` |
  | search | `__clear` |
  | tags-input | `__entry` |
  | date-picker, date-time-picker, month-picker, date-range-picker | `__toggle` |
  | combobox | mũi tên hoặc nút mở (theo CSS hiện có) |
  | select | mũi tên (`background-image` hoặc pseudo-element hiện có) |

- Giá trị CSS lấy từ spec §3.1: nền `--at-color-bg-readonly`, viền `transparent`, chữ `--at-color-text`, `cursor: default`, focus giữ nguyên viền focus. Disabled thắng: đặt luật read-only kèm `:not(:disabled)`.

- [ ] **Bước 1: Viết test hỏng** trong `states.spec.ts`, mỗi `test` dùng `page.evaluate` đọc `getComputedStyle`:
  - `"readonly input differs from normal and disabled"`: `backgroundColor` của `input[readonly]` khác ô thường và khác ô `disabled`; chạy với `theme: "light"` và `"dark"`;
  - `"readonly text passes 4.5:1"`: tính tỉ lệ tương phản từ `color` và `backgroundColor` (viết hàm luminance trong test), kết quả ≥ 4.5 ở cả hai chế độ;
  - `"disabled wins over readonly"`: ô có cả `disabled` lẫn `readonly` có `cursor` là `not-allowed`;
  - `"readonly hides steppers and reveal, keeps copy"`: `.at-number-input__steps` và `.at-password-input__toggle` có `display: none`; `.at-input__action[data-at-copy]` vẫn hiện;
  - `"readonly date picker hides its toggle"`.

  Trang test là HTML dựng trong `page.setContent` sau khi nạp `adtrue.css`. Theo cách các spec browser hiện có; nếu harness chỉ nhận file ví dụ thì dùng `states.html` của từng component.
- [ ] **Bước 2:** chạy `pnpm --filter @adtrue/css build && pnpm exec playwright test packages/css/test/browser/states.spec.ts --project=light`. Kỳ vọng: FAIL.
- [ ] **Bước 3:** viết CSS. Thêm `{ "id": "readonly", "attr": "readonly" }` (select dùng `aria-readonly`) vào meta. Thêm vào `states.html` một ô chỉ đọc có giá trị. Xoá mục nợ `readonly` của 14 component.
- [ ] **Bước 4:** chạy lại bước 2, rồi `pnpm vitest run packages/css/test`. Kỳ vọng: PASS.

### Task 4: JS tôn trọng read-only và disabled

**Files:**
- Modify: `packages/js/src/core.ts` (thêm `isLocked`)
- Create: `packages/js/src/readonly.ts`
- Modify: `packages/js/src/lib.ts` (gọi `installReadonlyGuard` một lần khi `init`)
- Modify: `packages/js/src/picker.ts` (`pickerPopover` không mở khi bị khoá), `behaviors/timepicker.ts`, `behaviors/daterange.ts`, `behaviors/combobox.ts`, `behaviors/number-input.ts`, `behaviors/pin-input.ts`, `behaviors/tags-input.ts`, `behaviors/search.ts`
- Test: `packages/js/test/readonly.test.ts` (happy-dom, theo kiểu `new-inputs.test.ts`)

**Interfaces:**
- Produces:
  ```ts
  /** core.ts: true when the control must not change: disabled, readonly or aria-readonly="true". */
  export function isLocked(el: Element | null): boolean;
  /** readonly.ts: one document-level guard; idempotent. Blocks value changes on [aria-readonly="true"] controls of the DS. */
  export function installReadonlyGuard(doc?: Document): void;
  ```
- Trong đợt 1, bộ chặn chỉ cần xử lý `select.at-select__control[aria-readonly="true"]`: chặn `mousedown` và `keydown` các phím ArrowUp, ArrowDown, Home, End, PageUp, PageDown, Space, ký tự chữ. Viết theo dạng bảng (selector → các sự kiện cần chặn) để đợt 2 chỉ việc thêm dòng cho checkbox, radio…
- Mỗi behavior gọi `isLocked(input)` **ngay lúc người dùng thao tác** (click, keydown, input), không phải lúc init.

- [ ] **Bước 1: Viết test hỏng:**
  - `isLocked`: trả `true` với `disabled`, với `readonly`, với `aria-readonly="true"`; trả `false` với `aria-readonly="false"`;
  - date-picker có `readonly`: click vào ô và click nút toggle đều không mở lịch (`aria-expanded` vẫn khác `"true"`); bỏ `readonly` rồi click thì mở (điểm review 2);
  - number-input có `readonly`: phím ArrowUp không đổi giá trị;
  - combobox có `readonly`: gõ không mở listbox;
  - tags-input có `readonly`: Enter không thêm tag;
  - select có `aria-readonly`: `keydown` ArrowDown bị `defaultPrevented`.
- [ ] **Bước 2:** chạy `pnpm vitest run packages/js/test/readonly.test.ts`. Kỳ vọng: FAIL.
- [ ] **Bước 3:** cài đặt theo mô tả trên.
- [ ] **Bước 4:** chạy `pnpm vitest run packages/js`. Kỳ vọng: PASS, không test cũ nào đỏ.

### Task 5: Invalid, warning, success, disabled cho họ ô nhập

**Files:**
- Modify CSS: `input/input.css`, `textarea/textarea.css`, `select/select.css`, `form-field/form-field.css`, `fieldset/fieldset.css`, `tags-input/tags-input.css`, `pin-input/pin-input.css`, `search/search.css`, cùng các file CSS picker và combobox nếu phần bọc ngoài cần làm mờ khi disabled
- Modify: `meta.ts` và `examples/states.html` của:
  - `invalid`: search, number-input, password-input, pin-input, date-picker, time-picker, date-range-picker, date-time-picker, month-picker, combobox, form-field, fieldset;
  - `disabled`: search, pin-input, password-input, tags-input, date-picker, time-picker, date-range-picker, date-time-picker, month-picker, combobox, fieldset.
- Modify: `meta.ts` của input, textarea, select, form-field: thêm `warning` và `success` (`attr: "data-validation"`, `values: ["warning"]` / `["success"]`)
- Modify: `state-debt.json`
- Test: `packages/css/test/browser/states.spec.ts`

**Interfaces:**
- CSS mới:
  - `.at-input[data-validation="warning"]` (cùng cho textarea và select control): `border-color: var(--at-color-warning)`; `success` dùng `--at-color-success`;
  - `.at-field__message[data-validation="warning"]`: `color: var(--at-color-warning-light-text)`; `success` dùng `--at-color-success-light-text`;
  - `.at-fieldset[aria-invalid="true"]`: viền `--at-color-danger`;
  - `.at-fieldset[disabled] .at-fieldset__legend`: `color: var(--at-color-text-muted)`;
  - `.at-pin-input__cell[aria-invalid="true"]`: viền danger, nếu `at-input` chưa phủ.

- [ ] **Bước 1: Viết test hỏng:**
  - `"warning and success borders use status colours"`: `borderColor` khớp giá trị của `--at-color-warning` và `--at-color-success`, đọc từ `getComputedStyle(document.documentElement)`;
  - `"field message warning passes 4.5:1"` ở cả hai chế độ;
  - `"disabled fieldset mutes its legend"`.
  - Phía vitest: test độ phủ hiện có tự đỏ khi khai báo `data-validation` mà chưa có CSS.
- [ ] **Bước 2:** chạy Playwright như Task 3. Kỳ vọng: FAIL.
- [ ] **Bước 3:** viết CSS, khai báo state, thêm ví dụ, xoá mục nợ.
- [ ] **Bước 4:** chạy Playwright và `pnpm vitest run packages/css/test`. Kỳ vọng: PASS.

### Task 6: Điều hướng: disabled và selected

**Files:**
- Modify: `packages/css/src/registry/types.ts` (`AriaRequirement` thêm `forbids?: string[]`), `packages/css/src/registry/load.ts` (`satisfies` tính cả `forbids`)
- Modify: `packages/lint/src/components.ts` (dùng `satisfies` mới, không đổi gì khác)
- Modify CSS: `sidebar`, `quick-filter`, `section-nav`, `dropdown-menu`, `tabs`, `bottom-nav`, `pagination`, `stepper`, `command-palette`
- Modify: `meta.ts` và `examples/states.html` của 9 component trên, cùng `topbar` và `color-scheme`
- Modify: `packages/js/src/behaviors/details-overlay.ts` hoặc behavior của menu (chỗ đang xử lý phím mũi tên), `behaviors/command.ts`
- Modify: `packages/css/src/registry/states.ts` (`STYLED_ELSEWHERE.topbar`)
- Modify: `state-debt.json`
- Test: `packages/css/test/states.test.ts`, `packages/lint/test/components.test.ts`, `packages/js/test/readonly.test.ts`

**Interfaces:**
- `AriaRequirement`: `{ selector; requires: string[]; forbids?: string[]; message }`. `satisfies(el, requires, forbids = [])` trả `false` khi `el` có bất kỳ thuộc tính nào trong `forbids`.
- Mỗi component điều hướng có mục là link thêm vào `aria` một luật: `{ selector: ".at-sidebar__item[aria-disabled=\"true\"]", requires: [], forbids: ["href"], message: "a disabled link has no href (state-debt §5)" }`. Áp dụng cho: `sidebar__item`, `sidebar__subitem`, `quick-filter__item`, `section-nav__link`, `tabs__tab`, `bottom-nav__item`, `pagination__prev`, `pagination__next`, `pagination__page`, `menu__item`.
- CSS cho mục bị khoá: `color: var(--at-color-text-subtle)`, `cursor: not-allowed`, không hover (`:not([aria-disabled="true"]):hover` thay cho `:hover` hiện có, hoặc luật disabled đặt sau luật hover).
- `dropdown-menu` selected: `.at-menu__item[aria-checked="true"]` có dấu tích bằng icon `check` của sprite, theo đúng cách `color-scheme` đang vẽ (`at-scheme__check`). Khai báo `{ id: "selected", attr: "aria-checked" }`.
- `topbar`: khai báo `{ id: "selected", attr: "aria-current", values: ["page"] }` (đặt trên `at-topbar__current`); `STYLED_ELSEWHERE.topbar.selected = "The current page is drawn by at-topbar__current."`; miễn `disabled` kèm lý do.
- `color-scheme`: miễn `disabled` kèm lý do.

- [ ] **Bước 1: Viết test hỏng:**
  - vitest css: `satisfies(el có href, [], ["href"])` bằng `false`; mọi ví dụ có `aria-disabled` trên các selector trên đều không có `href`, lấy từ test ARIA hiện có cộng điều kiện `forbids`;
  - lint: `<nav class="at-sidebar"><a class="at-sidebar__item" aria-disabled="true" href="/x">X</a></nav>` cho đúng 1 finding `AT-ARIA-01`, và message chứa `no href`;
  - js: menu có 3 mục, mục giữa `aria-disabled="true"`; ArrowDown từ mục 1 tới thẳng mục 3; mục cuối bị khoá thì ArrowDown từ mục 2 quay về mục 1 hoặc dừng, theo hành vi vòng hiện có (điểm review 4). Command palette làm tương tự;
  - vitest states: các cặp (component, state) của task này đều được khai báo hoặc miễn.
- [ ] **Bước 2:** chạy `pnpm vitest run packages/css/test packages/lint packages/js/test/readonly.test.ts`. Kỳ vọng: FAIL.
- [ ] **Bước 3:** cài đặt theo mô tả trên. Thêm vào `states.html` của từng component một mục bị khoá (không có `href`). Xoá mục nợ.
- [ ] **Bước 4:** chạy lại bước 2. Sau đó build lint và chạy `pnpm lint:ui`. Kỳ vọng: PASS, 0 lỗi.

### Task 7: AI, docs, changeset và kiểm tra toàn bộ

**Files:**
- Regenerate: `ai/` (`pnpm ai`)
- Modify: mục "Without JavaScript" (`noJs`) trong meta của select: "Read-only select needs @adtrue/js; without it, render the value as read-only text (at-input readonly)."
- Modify: các `noJs` liên quan tới picker: ghi "read-only blocks opening only with @adtrue/js; the native input stays read-only without it."
- Create: `.changeset/state-debt-batch1.md` (minor cho `@adtrue/css`, `@adtrue/js`, `@adtrue/lint`)

- [ ] **Bước 1:** chạy `pnpm ai`, rồi `pnpm vitest run tools/ai-gen`. Kỳ vọng: PASS; `ai/foundations/states.md` mục "Missing today" ngắn đi.
- [ ] **Bước 2:** viết changeset bằng tiếng Việt, gồm:
  - sửa lỗi `at-empty`;
  - các state mới, tóm theo họ;
  - **thay đổi hiển thị:** ô `readonly` đang có (ví dụ URL, stream key) giờ có nền read-only;
  - `forbids` trong luật ARIA;
  - số mục nợ còn lại (đếm từ `state-debt.json`).
- [ ] **Bước 3:** chạy `pnpm check` ở chế độ chạy nền. Kỳ vọng: xanh. Nếu ảnh mẫu giao diện lệch thì dừng lại, xem nguyên nhân, không cập nhật ảnh mẫu.
- [ ] **Bước 4:** báo cáo cho người dùng:
  - số mục nợ trước và sau đợt;
  - các ruling;
  - ảnh chụp trang States sau đợt.

  Không commit; hỏi người dùng có muốn commit không.
