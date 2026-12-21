# Trả nợ state, đợt 2 (1.21.0): control chọn, lớp nổi, loading

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xoá 30 mục nợ của 16 component trong `state-debt.json`: readonly và invalid cho control chọn, readonly/disabled cho multi-select, disabled/invalid/loading cho file-upload, loading cho icon-button và các ô tìm/gợi ý.

**Architecture:** Mở rộng bộ chặn read-only của `@adtrue/js` (`packages/js/src/readonly.ts`, bảng `GUARDED`) để phủ control chọn, kể cả khoá theo nhóm `role="radiogroup"`. CSS mỗi state nằm trong file của component, theo họ (hộp tích, nhóm radio, thanh trượt). Mỗi ví dụ `states.html` mới có bản React tương ứng, vì test parity trình duyệt so DOM và ảnh.

**Tech Stack:** CSS thuần (không `@layer` trong component), TypeScript (`@adtrue/js`, `@adtrue/react`), Vitest (happy-dom), Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-12-16-state-debt-design.md` (mục 4.1, 6, 7). Kết quả đợt 1: commit `ee51b9f`, ledger `.superpowers/sdd/2026-12-16-state-debt-batch1/progress.md` (các ruling đợt 1 vẫn áp dụng).

## Global Constraints

- Class `at-`, biến `--at-`. Mỗi selector CSS của component bắt đầu bằng class của chính component đó và nằm ngoài `@layer` (`packages/css/test/registry.test.ts`).
- Không dùng `:read-only`. Dùng `[readonly]` hoặc `[aria-readonly="true"]`.
- `disabled` thắng `readonly` (`:not(:disabled)` hoặc luật disabled đặt sau).
- Read-only của control chọn: giữ đúng trạng thái đang chọn, không mờ. Phần tô (box, track, nền chip, card) dùng `--at-color-bg-readonly`, viền `--at-color-border`; dấu tích, chấm radio, núm giữ màu primary khi đang chọn. Không hover. Dấu tích hoặc núm đạt 3:1 trên nền read-only ở cả hai chế độ màu.
- Invalid của control chọn: viền box, track hoặc card dùng `--at-color-danger`; thông báo nằm trong `at-field__error`, nối bằng `aria-describedby`.
- **ARIA:** `aria-readonly` chỉ hợp lệ trên checkbox, switch (role checkbox), slider, radiogroup. Vì vậy:
  - control dạng checkbox (checkbox, switch, checkbox-card, chip checkbox) và slider, range-slider: `aria-readonly="true"` đặt **trên từng input**;
  - control dạng radio (radio, radio-card, segmented, swatch): `aria-readonly="true"` đặt **trên nhóm**, và nhóm phải có `role="radiogroup"` (fieldset mặc định là `group`, không nhận `aria-readonly`).
- Loading: `aria-busy="true"`. Spinner 16px (`--at-space-4`), viền 2px `currentColor`, hở cạnh phải, quay 0.8s, như `.at-btn[aria-busy="true"]::before` trong `button/button.css`; `prefers-reduced-motion: reduce` thì chậm lại 2.4s. Mỗi component tự khai báo `@keyframes at-<component>-spin` trong file của nó.
- WCAG AA: chữ 4.5:1, viền và đồ hoạ 3:1.
- Không commit khi chưa được yêu cầu. `pnpm check` phải xanh. Ảnh mẫu `basic.html` không được lệch; nếu lệch, dừng lại xem nguyên nhân.
- Tên trong docs giữ tiếng Anh; mô tả tiếng Việt. File `ai/` chỉ sinh bằng `pnpm ai`.

## Review Focus

1. **Radio chỉ đọc vẫn đổi được bằng phím mũi tên.** Trình duyệt đổi radio khi bấm mũi tên mà không qua sự kiện `click`. Test Playwright bấm ArrowRight trong nhóm radio chỉ đọc: giá trị không đổi. Thuộc Task 1.
2. **Bấm vào nhãn (label) của checkbox chỉ đọc.** Click nhãn gửi click tới input; vẫn phải bị chặn. Test click vào `.at-checkbox__label`. Thuộc Task 1.
3. **Kéo núm slider chỉ đọc bằng chuột.** Kéo từ núm sang phải: `value` không đổi. Thuộc Task 1.
4. **axe trên nhóm radio chỉ đọc.** `role="radiogroup"` trên `fieldset` vẫn lấy tên từ `legend`; không có lỗi `aria-allowed-attr`. Test axe sẵn có của `examples.spec.ts` phủ, khi ví dụ đã có trong `states.html`. Thuộc Task 2.
5. **Multi-select bị khoá vẫn gỡ được tag.** Nút `at-tag__remove` phải không bấm được khi select gốc `disabled` hoặc `aria-readonly`. Test bấm nút gỡ: số tag không đổi. Thuộc Task 3.

---

### Task 1: Bộ chặn read-only cho control chọn (JS)

**Files:**
- Modify: `packages/js/src/readonly.ts`
- Modify: `packages/js/src/core.ts` (`isLocked` nhận cả khoá theo nhóm)
- Test: `packages/js/test/readonly.test.ts`, `packages/css/test/browser/states.spec.ts`
- Tạm dùng fixture HTML ngay trong test trình duyệt (`page.setContent` sau khi nạp harness) vì ví dụ `states.html` đến ở Task 2.

**Interfaces:**
- Consumes: `installReadonlyGuard(doc)`, `GUARDED: { selector; keys }[]`, `isLocked(el)` từ đợt 1.
- Produces:
  - `lockedBy(el: Element): Element | null` trong `core.ts`: trả `el` nếu `el` có `aria-readonly="true"`, hoặc nhóm gần nhất `[role="radiogroup"][aria-readonly="true"]` chứa `el`; ngược lại `null`.
  - `isLocked(el)` trả `true` khi `disabled`, `readOnly`, hoặc `lockedBy(el) !== null`.
  - Bảng `GUARDED` mới, mỗi dòng `{ selector; keys: RegExp; pointer: boolean }`:
    - `select.at-select__control` (giữ như đợt 1);
    - `input[type="checkbox"], input[type="radio"]` thuộc DS (`.at-checkbox__input, .at-switch__input, .at-chip__input, .at-radio__input, .at-radio-card__input, .at-checkbox-card__input, .at-segmented__input, .at-swatch__input`): chặn `click` (gồm cả click qua label và Space); chặn keydown `ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End`;
    - `input[type="range"]` thuộc DS (`.at-slider, .at-range-slider__input`): chặn `pointerdown`, `mousedown`, `touchstart` và keydown `Arrow*|Home|End|PageUp|PageDown`.
  - Tab, Shift+Tab, Escape không bao giờ bị chặn.

- [ ] **Bước 1: Viết test hỏng (vitest, happy-dom)** trong `readonly.test.ts`, describe `"choice controls (state-debt §6)"`:
  - `lockedBy`: input trong `<fieldset role="radiogroup" aria-readonly="true">` trả về fieldset; input có `aria-readonly="true"` trả về chính nó; không có gì thì `null`.
  - checkbox `aria-readonly="true"`: sự kiện `click` bị `defaultPrevented`; checkbox thường thì không.
  - radio trong nhóm khoá: keydown `ArrowRight` bị `defaultPrevented`; `Tab` thì không.
  - slider `aria-readonly="true"`: `pointerdown` và keydown `ArrowRight`, `PageUp` bị `defaultPrevented`.
- [ ] **Bước 2:** `pnpm vitest run packages/js/test/readonly.test.ts`. Kỳ vọng: FAIL (`lockedBy` chưa có).
- [ ] **Bước 3:** cài đặt theo Interfaces. Listener vẫn là một bộ cho mỗi document, chạy ở pha capture.
- [ ] **Bước 4: Viết test hỏng (Playwright)** trong `states.spec.ts`, describe `"read-only choice controls (JS)"`. Nạp harness `checkbox/basic.html` với `js: true` (bộ chặn được cài khi `AdtrueUI.init` chạy và nghe ở cấp document), rồi dùng `page.evaluate` thay nội dung `main` bằng fixture; không cần init lại. Các test:
  - click checkbox và click nhãn của nó: `checked` không đổi; Space khi đang focus: không đổi;
  - nhóm radio khoá, focus radio đang chọn, ArrowRight: radio đang chọn không đổi;
  - slider khoá: kéo núm 100px sang phải bằng `page.mouse`, ArrowRight: `value` không đổi;
  - Tab vẫn đi qua checkbox khoá (nhận focus).
- [ ] **Bước 5:** build `@adtrue/js` rồi `@adtrue/css` (harness lấy `adtrue.js` từ `packages/css/dist`), chạy `pnpm exec playwright test packages/css/test/browser/states.spec.ts --project=light`. Kỳ vọng: PASS. Nếu ArrowRight vẫn đổi radio dù keydown bị chặn, chặn thêm sự kiện `change` bằng cách khôi phục giá trị cũ (ghi ruling).

### Task 2: Control chọn: readonly và invalid (CSS, ví dụ, meta, React)

**Files:**
- Modify CSS: `checkbox`, `switch`, `chip`, `checkbox-card`, `radio`, `radio-card`, `segmented`, `swatch`, `slider`, `range-slider`
- Modify: `meta.ts`, `examples/states.html` của 10 component trên; `packages/css/src/registry/state-debt.json`
- Modify React: `packages/react/examples/<c>/states.tsx` của 10 component; component React khi cần (dưới đây)
- Test: `packages/css/test/states.test.ts`, `packages/css/test/browser/states.spec.ts`

**Interfaces:**
- Consumes: bộ chặn của Task 1.
- Produces, theo họ (swatch chỉ làm `readonly`):
  - **Dạng checkbox** (checkbox, switch, checkbox-card, chip): `readonly` = `{ id: "readonly", attr: "aria-readonly", values: ["true"] }` trên input; `invalid` = `aria-invalid="true"` trên input. CSS ví dụ: `.at-checkbox__input[aria-readonly="true"]:not(:disabled) + .at-checkbox__box`, `.at-checkbox__input[aria-invalid="true"] + .at-checkbox__box`.
  - **Dạng radio** (radio, radio-card, segmented, swatch): `readonly` và `invalid` đặt trên nhóm (`.at-radio__group`, `.at-radio-card__group`, `.at-segmented`, `.at-swatch`), nhóm có `role="radiogroup"`. CSS ví dụ: `.at-radio__group[aria-readonly="true"] .at-radio__box`.
  - **Thanh trượt** (slider, range-slider): `aria-readonly` / `aria-invalid` trên input range; track dùng nền read-only hoặc viền danger qua `::-webkit-slider-runnable-track` và `::-moz-range-track`.
  - Luật ARIA mới trong meta (dùng `forbids` của đợt 1):
    - `{ selector: ".at-radio__input", requires: [], forbids: ["aria-readonly"], message: "aria-readonly goes on the radio group (role=\"radiogroup\"), not on a radio" }`, tương tự cho `.at-radio-card__input`, `.at-segmented__input`, `.at-swatch__input`;
    - `{ selector: ".at-radio__group[aria-readonly=\"true\"]", requires: ["role"], message: "a read-only radio group needs role=\"radiogroup\"" }`, tương tự cho `.at-radio-card__group`, `.at-swatch`.
  - React:
    - `Checkbox`, `Switch`, `Chip`, `CheckboxCard`, `Slider`: prop `readOnly?: boolean` viết `aria-readonly="true"` lên input và **không** truyền `readOnly` xuống (thuộc tính HTML vô nghĩa với checkbox); `invalid?: boolean` viết `aria-invalid`.
    - `RadioGroup`, `RadioCardGroup`, `SegmentedControl`, `SwatchPicker`: `readOnly?: boolean` viết `role="radiogroup"` và `aria-readonly="true"` lên nhóm; `invalid?: boolean` viết `aria-invalid="true"` lên nhóm.
    - `RangeSlider`: `readOnly`, `invalid` áp lên cả hai input.

- [ ] **Bước 1: Viết test hỏng:**
  - `states.test.ts`, trong describe mới `"state debt batch 2 (spec 2026-12-16-state-debt-design.md)"`: các cặp (component, state) `readonly` và `invalid` của 10 component được khai báo hoặc miễn, và không còn trong nợ. Swatch chỉ có cặp `readonly` (`invalid` đã được miễn ở bước 1).
  - `registry.test.ts`: một `.at-radio__input` có `aria-readonly` không qua `satisfies` với luật mới.
  - `states.spec.ts`, describe `"read-only choice controls (CSS)"`, ở cả hai chế độ màu: checkbox chỉ đọc đang chọn có nền box khác checkbox đang chọn thường, không bằng màu disabled, dấu tích đạt 3:1 trên nền box; radio trong nhóm chỉ đọc tương tự; slider chỉ đọc có track nền read-only.
  - `states.spec.ts`: viền box của checkbox `aria-invalid` bằng `--at-color-danger`; viền card của radio-card trong nhóm invalid cũng vậy.
- [ ] **Bước 2:** `pnpm vitest run packages/css/test` và Playwright `states.spec.ts`. Kỳ vọng: FAIL.
- [ ] **Bước 3:** viết CSS, luật ARIA, khai báo state, ví dụ (mỗi component: một mục chỉ đọc đang chọn, một mục chỉ đọc chưa chọn khi có nghĩa, một nhóm invalid kèm `at-field__error`), xoá nợ. Sửa React và `states.tsx` cho từng component.
- [ ] **Bước 4:** `pnpm vitest run packages/css/test packages/react packages/lint`, rồi build js, css, react harness (`pnpm --filter @adtrue/react build:harness`) và chạy `pnpm exec playwright test packages/css/test/browser packages/react/test/browser -g "checkbox|switch|chip|radio|segmented|swatch|slider|read-only"`. Kỳ vọng: PASS, gồm axe và parity.

### Task 3: Multi-select: readonly và disabled

**Files:**
- Modify: `packages/css/src/components/multi-select/multi-select.css`, `meta.ts`, `examples/states.html`
- Modify: `packages/js/src/behaviors/multiselect.ts`
- Modify: `packages/react/src/components/multi-select.tsx`, `packages/react/examples/multi-select/states.tsx`
- Modify: `state-debt.json`
- Test: `packages/js/test/readonly.test.ts`, `packages/css/test/browser/states.spec.ts`

**Interfaces:**
- Consumes: `isLocked` (Task 1).
- Produces:
  - markup: `disabled` hoặc `aria-readonly="true"` trên `<select class="at-multiselect__native">` (select gốc không có `readonly`);
  - behavior: chép `disabled` sang ô gõ và mọi nút `at-tag__remove`; chép `aria-readonly` thành `readOnly` của ô gõ; không mở listbox, không thêm, không gỡ tag khi `isLocked(native)`; nút gỡ tag ẩn khi chỉ đọc (`hidden`);
  - CSS: `.at-multiselect__control:has(.at-multiselect__input[readonly])` nền read-only, viền trong suốt; `.at-multiselect__control:has(.at-multiselect__input:disabled)` như `at-input:disabled`;
  - React `MultiSelect`: prop `disabled?: boolean`, `readOnly?: boolean` đặt lên select gốc (`aria-readonly` cho readOnly).

- [ ] **Bước 1: Viết test hỏng (vitest):** select gốc `aria-readonly="true"`: ô gõ `readOnly`, click ô gõ không mở listbox, nút gỡ tag ẩn; select gốc `disabled`: ô gõ `disabled`, click nút gỡ tag không giảm số tag (Review Focus 5).
- [ ] **Bước 2:** chạy vitest. Kỳ vọng: FAIL.
- [ ] **Bước 3:** cài đặt JS, CSS, ví dụ (một chỉ đọc, một bị khoá), meta, React, xoá nợ `disabled`, `readonly` của multi-select.
- [ ] **Bước 4:** vitest, rồi Playwright `-g "multi-select|read-only"` sau khi build. Kỳ vọng: PASS.

### Task 4: File-upload: disabled, invalid, loading; readonly được miễn

**Files:**
- Modify: `packages/css/src/components/file-upload/file-upload.css`, `meta.ts`, `examples/states.html`
- Modify: `packages/js/src/behaviors/upload.ts`
- Modify: `packages/react/src/components/file-upload.tsx`, `packages/react/examples/file-upload/states.tsx`
- Modify: `state-debt.json`
- Test: `packages/js/test/readonly.test.ts`, `packages/css/test/browser/states.spec.ts`

**Interfaces:**
- Produces:
  - `disabled` trên `.at-upload__input`: vùng thả mờ như `at-input:disabled` (`.at-upload:has(.at-upload__input:disabled) .at-upload__zone`), con trỏ not-allowed, không đổi kiểu khi kéo file vào; behavior bỏ qua `dragover`, `drop`, `change` khi `isLocked(input)`;
  - `aria-invalid="true"` trên `.at-upload__input`: viền vùng thả `--at-color-danger` (`.at-upload:has(.at-upload__input[aria-invalid="true"]) .at-upload__zone`);
  - `loading`: `aria-busy="true"` trên `.at-upload__file` (dòng file đang tải lên): spinner 16px trước tên file, nút xoá ẩn; `at-progress` có sẵn vẫn hiện. Khai báo `{ id: "loading", attr: "aria-busy", values: ["true"] }`; vì dòng file do JS tạo, thêm `"file-upload": ["aria-busy"]` vào `SET_BY_SCRIPT`, đồng thời ví dụ tĩnh trong `states.html` có một `<ul class="at-upload__list">` dựng sẵn với một dòng `aria-busy="true"`;
  - `readonly`: `stateExemptions` với lý do (vi/en): "Ô chọn file không có chế độ chỉ đọc (HTML bỏ qua readonly với type=file, ARIA không cho aria-readonly). File đã có thì hiển thị bằng danh sách hoặc description-list, không kèm vùng thả." Đây là khác biệt so với spec mục 7, xem mục "Quyết định cần duyệt" cuối kế hoạch;
  - React `FileUpload`: prop `disabled?: boolean`, `invalid?: boolean`, `"aria-describedby"` đặt lên input.

- [ ] **Bước 1: Viết test hỏng:** vitest: `drop` một file vào upload có input `disabled` không thêm dòng nào vào `at-upload__list`, không gán `data-state="dragover"`. Playwright: vùng thả của input `aria-invalid` có viền danger; dòng `aria-busy` có spinner (pseudo-element `display` khác `none`) và nút xoá bị ẩn.
- [ ] **Bước 2:** chạy. Kỳ vọng: FAIL.
- [ ] **Bước 3:** cài đặt, ví dụ, meta (state + exemption), React, xoá nợ 4 mục của file-upload.
- [ ] **Bước 4:** vitest và Playwright `-g "file-upload|states"`. Kỳ vọng: PASS.

### Task 5: Loading cho icon-button, search, combobox, multi-select, tags-input

**Files:**
- Modify CSS: `icon-button`, `search`, `combobox`, `multi-select`, `tags-input`
- Modify: `meta.ts`, `examples/states.html` của 5 component; `state-debt.json`
- Modify React: `icon-button.tsx`, `search.tsx`, `combobox.tsx`, `multi-select.tsx`, `tags-input.tsx` và `states.tsx` tương ứng
- Test: `packages/css/test/browser/states.spec.ts`, `packages/react/test/*.test.tsx` (nếu có test props)

**Interfaces:**
- Produces:
  - `icon-button`: `.at-icon-btn[aria-busy="true"]` ẩn icon bên trong (`> .at-icon { display: none }`), hiện spinner ở `::before`, `pointer-events: none`, `cursor: progress`;
  - `search`, `combobox`, `multi-select`, `tags-input`: `aria-busy="true"` trên phần bọc (`.at-search`, `.at-combobox`, `.at-multiselect`, `.at-tags-input`), không trên `<input>`; spinner ở `::after` của phần bọc, đặt tuyệt đối ở mép phải, canh giữa theo chiều dọc với ô; nút xoá của search bị ẩn khi đang tải. Phần bọc chưa có `position: relative` thì thêm (tags-input);
  - meta: `{ id: "loading", attr: "aria-busy", values: ["true"] }` cho cả 5;
  - React: prop `loading?: boolean` sinh `aria-busy="true"` trên đúng phần tử trên, cho `IconButton`, `Search`, `Combobox`, `MultiSelect`, `TagsInput`.

- [ ] **Bước 1: Viết test hỏng (Playwright):**
  - icon-button `aria-busy`: icon không hiện, spinner hiện, `elementFromPoint` ở tâm nút không trả về nút (không bấm lại được);
  - với mỗi phần bọc trong 4 component còn lại: `::after` có `animation-name` khác `none` khi `aria-busy="true"`; search đang tải không hiện nút xoá;
  - `prefers-reduced-motion: reduce` (dùng `page.emulateMedia`): thời gian quay của icon-button là 2.4s.
- [ ] **Bước 2:** chạy. Kỳ vọng: FAIL.
- [ ] **Bước 3:** cài đặt CSS, ví dụ, meta, React, xoá nợ `loading` của 5 component.
- [ ] **Bước 4:** `pnpm vitest run packages/css/test packages/react` và Playwright `-g "icon-button|search|combobox|multi-select|tags-input|states"`. Kỳ vọng: PASS.

### Task 6: Ghi chú không JS, AI, changeset, kiểm tra toàn bộ

**Files:**
- Modify: mục `noJs` trong `meta.ts` của 10 control chọn và multi-select: "Read-only needs @adtrue/js to block changes; without it the control still changes on screen, so the server must ignore the submitted value. On pages without JS, show the value as text (description-list) instead of a control."
- Regenerate: `ai/` (`pnpm ai`)
- Create: `.changeset/state-debt-batch2.md` (minor cho `@adtrue/css`, `@adtrue/js`, `@adtrue/react`; thêm `@adtrue/lint` nếu luật ARIA mới làm đổi kết quả lint)

- [ ] **Bước 1:** `pnpm ai`, rồi `pnpm vitest run tools/ai-gen apps/docs/test`. Kỳ vọng: PASS. Nếu test bước 1 dùng `checkbox` × `readonly` làm ví dụ "còn nợ" (đặt ở đợt 1), đổi sang một cặp của đợt 3 như `table` × `skeleton`.
- [ ] **Bước 2:** viết changeset tiếng Việt: state mới theo họ; quy tắc đặt `aria-readonly` (input hay nhóm `radiogroup`); luật ARIA mới; file-upload được miễn readonly và lý do; props React mới; số mục nợ còn lại (đếm từ `state-debt.json`, kỳ vọng 26 mục ở 10 component).
- [ ] **Bước 3:** `pnpm check` chạy nền. Kỳ vọng: xanh.
- [ ] **Bước 4:** báo cáo: nợ trước và sau, các ruling, ảnh trang States. Không commit; hỏi người dùng.

## Quyết định cần duyệt

1. **`aria-readonly` của nhóm radio đặt trên nhóm, kèm `role="radiogroup"`.** Spec mục 6 ghi "trên input", nhưng ARIA không cho `aria-readonly` trên radio, axe sẽ báo lỗi. Checkbox, switch, slider vẫn đặt trên input như spec.
2. **File-upload được miễn `readonly`** thay vì làm như spec mục 7. `type=file` không nhận `readonly`, và không phần tử nào của upload được phép mang `aria-readonly`. Danh sách file đã có cũng chỉ do JS dựng. Cách đúng là hiển thị file đã có bằng danh sách thường.
3. **Mũi tên trong nhóm radio chỉ đọc bị chặn**, nên người dùng chỉ Tab tới radio đang chọn rồi đi tiếp, không duyệt các lựa chọn khác bằng mũi tên. Trình đọc màn hình vẫn đọc nhóm là "read only".
