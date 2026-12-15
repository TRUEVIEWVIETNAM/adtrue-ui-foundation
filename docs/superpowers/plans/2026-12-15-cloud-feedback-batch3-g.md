# Kế hoạch triển khai: góp ý AdTRUE Cloud đợt 3, nhóm G (component `at-preset`)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm `at-preset`, một hàng nút điền sẵn giá trị cho ô của form (khoảng ngày, khung giờ, thứ). Đây là đề xuất của pilot, có 9 điểm chỉnh.

**Architecture:** Theo khuôn component của nhóm E (xem `quick-filter`).
- CSS và meta: `packages/css/src/components/preset/{preset.css,meta.ts,examples/*.html}`, đăng ký trong `components/index.ts`.
- Behavior: `packages/js/src/behaviors/preset.ts`, đăng ký trong `src/lib.ts`.
- React: `packages/react/src/components/preset.tsx`, ví dụ ở `packages/react/examples/preset/*.tsx`, parity từng ký tự với HTML.
- Test trình duyệt: `packages/css/test/browser/cloud-feedback-3g.spec.ts` (file mới).

**Tech Stack:** CSS, TypeScript, React, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-15-cloud-feedback-batch3g-design.md`.

## Global Constraints

- Phát hành **1.18.0**. Changeset `.changeset/cloud-feedback-batch3-g.md`: minor cho `@adtrue/css`, `@adtrue/js`, `@adtrue/react`.
- Tên component, `title.en` và tên ví dụ bằng tiếng Anh. Nội dung `/vi` tiếng Việt. `ai/` chỉ sinh bằng `pnpm ai`.
- Thang kích thước:
  - control cao 28/32/36/44/52px; khoảng cách bội 4px (`var(--at-space-*)`, lint AT-SPACE-01);
  - bo góc bằng `--at-radius-*`;
  - không gradient.
- Tương phản:
  - chữ trên nền ≥ 4.5:1;
  - viền focus và đồ hoạ ≥ 3:1;
  - đạt ở cả chế độ sáng và tối.
- Icon Tabler qua sprite (`check`). Không tải tài nguyên ngoài.
- TDD. Cuối cùng `pnpm ai` và `pnpm check` phải xanh. **Không commit, không push khi người dùng chưa yêu cầu.**

## Review Focus

1. **Date picker đã nâng cấp:** `name` nằm ở input ẩn ISO, input hiển thị là `type="text"`. Bấm nút phải đổi cả chữ hiển thị (`15/12/2026`), không chỉ input ẩn. Test ở Task 2.
2. **Date range picker có hai khoá trong một nút:** gom thành một lần `setValue(root, { from, to })`. Nút chỉ có khoá `end` thì giữ nguyên `from`. Test ở Task 2.
3. **Người dùng sửa tay một ô:** `aria-pressed` tắt. Sửa về đúng giá trị của nút thì bật lại. Nhóm checkbox được tick theo thứ tự khác vẫn tính là khớp. Test ở Task 2.
4. **Hai khối preset cùng trỏ một ô trong một form:** bấm khối này thì `aria-pressed` của khối kia cũng được tính lại. Test ở Task 2.
5. **Ô React có kiểm soát** (`value` + `onChange`): bấm nút thì state React nhận giá trị mới. Test ở Task 3.

---

### Task 1: CSS, meta và ví dụ HTML

**Files:**
- Create:
  - `packages/css/src/components/preset/preset.css`
  - `packages/css/src/components/preset/meta.ts`
  - `packages/css/src/components/preset/examples/{basic,states,tiles,inline,longtext}.html`
- Modify:
  - `packages/css/src/components/index.ts`
  - `packages/css/test/spec-coverage.test.ts`: thêm `cloudBatch3G: ["preset"]`
  - `packages/css/test/registry.test.ts`: chặn "→" trong ví dụ của preset
- Test: `packages/css/test/browser/cloud-feedback-3g.spec.ts`

**Interfaces:**
- Produces:
  - root `at-preset`;
  - modifiers `sm`, `tiles`, `inline`;
  - elements `label`, `list`, `item`, `body`, `hint`, `check`;
  - state `aria-pressed="true"` trên `__item`;
  - group `input`; behavior `preset`.

**Ví dụ:**
- `basic`: form có hai date picker `start` / `end` cùng 4 nút (7 ngày tới, Hết tháng này, Tháng sau, 30 ngày tới), mỗi nút có `__hint` dạng `15/12 – 21/12`.
- `states`: nút đang khớp, nút khoá có lý do ở `__hint`, và hàng `--sm`.
- `tiles`: Giờ phát (Cả ngày, Sáng, Chiều, Tối) điền hai time picker `from_time` / `to_time`.
- `inline`: `--sm --inline` "Ngày:" (Mọi ngày, T2–T6, T7, CN) điền nhóm checkbox `days`.
- `longtext`: chữ dài.

Khối nào cũng có `data-at-preset data-at-js-only hidden`.

- [ ] **Step 1: Viết test đỏ** trong `cloud-feedback-3g.spec.ts`. Trong các test ở bước này, khối được bỏ `hidden` bằng `evaluate` (chạy không JS).
  - **Chiều cao `__item`:**
    - 36px ở 1280px;
    - 32px với `--sm`;
    - ≥ 52px với `--tiles`;
    - 44px ở 375px.
  - **Bo góc** `__item` bằng `--at-radius-md`.
  - **Mục chưa khớp:**
    - viền là `--at-color-border-input`, nền là `--at-color-surface`;
    - hover thì nền thành `--at-color-surface-hover`.
  - **Mục đang khớp:**
    - viền là `--at-color-primary`, nền là `--at-color-primary-light`;
    - nền khác `--at-color-primary-filled`;
    - `__check` có `display` khác `none`; ở mục chưa khớp `__check` là `display: none`.
  - **Tương phản** `contrastRatio` ≥ 4.5 cho chữ và `__hint`, ở mục thường và mục đang khớp, cả `theme: light` và `dark`.
  - **`--tiles`:** list là `display: grid`.
  - **`--inline`:** nhãn và nút đầu tiên cùng một hàng (chênh `top` ≤ 8px).
  - **375px, `basic`:** không tràn ngang trang.
  - **Registry (vitest):** không ví dụ nào của preset chứa "→".
- [ ] **Step 2: Chạy** `pnpm exec playwright test cloud-feedback-3g` và `pnpm vitest run packages/css/test`. Kỳ vọng: FAIL vì chưa có component.
- [ ] **Step 3: Viết CSS, meta và ví dụ** theo spec. Nội dung meta:
  - `use`: "Filling one or two form fields with a common value (7 ngày tới, Sáng, T2–T6)".
  - `avoid`:
    - "Changing the range or view of a page (segmented)"
    - "Filtering a list (quick-filter)"
    - "A value that is saved as a choice (radio, chip)"
  - `a11y`:
    - role=group named by the label;
    - real buttons with aria-pressed;
    - the hint is part of the button's name;
    - the disabled reason goes in the hint.
  - `aria`: `.at-preset` cần `aria-labelledby` hoặc `aria-label`.
  - `noJs`: "Hidden without JS (data-at-js-only); the fields are still typed by hand."
  - `mistakes`:
    - bad "at-tabs--pills or at-btn--subtle as fill buttons", good "at-preset";
    - bad "→ in the hint", good "an en dash (15/12 – 21/12)".
- [ ] **Step 4: Chạy lại** Step 2, cùng `examples.spec -g preset` và visual. Visual: xem ảnh chuẩn mới (light 1280, dark 360) bằng mắt trước khi chấp nhận. Kỳ vọng: PASS.

### Task 2: Behavior `preset`

**Files:**
- Create: `packages/js/src/behaviors/preset.ts`
- Modify:
  - `packages/js/src/lib.ts`: `define(preset)`
  - `packages/js/src/core.ts`: thêm `"at:apply"` vào kiểu `type` của `emit`
- Test: `cloud-feedback-3g.spec.ts` (với JS)

**Interfaces:**
- Consumes: `controllers`, `setValue`, `setInputValue`, `emit` từ `../core`.
- Produces: behavior `preset`, selector `[data-at-preset]`. Sự kiện `at:apply`, `detail: { values: Record<string, string | string[]> }`, bubbles.

**Cách làm:**
- Phạm vi là `el.closest("form") ?? document`.
- Tìm ô bằng `scope.querySelectorAll('[name="<key>"]')` (dùng `CSS.escape`).
- Gốc picker là `closest("[data-at-datepicker], [data-at-timepicker], [data-at-daterange], [data-at-monthpicker], [data-at-datetimepicker]")`, và phải có trong `controllers`.
  - `at-daterange`: ô `.at-daterange__from` là `from`, ô còn lại là `to`.
- Nghe `input` và `change` trên phạm vi (capture) để tính lại `aria-pressed`.

- [ ] **Step 1: Viết test đỏ** (với JS):
  - **Gắn behavior:** khối mất `hidden`; nút nào cũng có `aria-pressed`; nút khớp giá trị ban đầu là `"true"`.
  - **`basic`:**
    - bấm "Tháng sau" thì ô hiển thị `start` là `01/01/2027`, input ẩn `name="start"` là `2027-01-01`, và tương tự với `end` (Review Focus 1);
    - nút đó `aria-pressed="true"`, các nút khác `"false"`;
    - focus vẫn ở nút;
    - nhận `at:apply` với `detail.values` đúng JSON của nút;
    - ô `name="start"` phát cả `input` lẫn `change`.
  - **Date range picker:** chèn `at-daterange` có `from` / `to` cùng một khối preset hai khoá.
    - bấm thì cả hai ô đổi;
    - nút chỉ có khoá `to` giữ nguyên `from` (Review Focus 2).
  - **`tiles`:** bấm "Sáng" thì hai time picker là `06:00` và `12:00`.
  - **`inline`:**
    - bấm "T2–T6" thì đúng 5 checkbox `days` được tick;
    - tick tay theo thứ tự khác thì nút vẫn `true`;
    - bỏ một ô thì nút thành `false` (Review Focus 3).
  - **Sửa tay ô `start` của `basic`** sang ngày khác thì nút đang khớp thành `"false"` (Review Focus 3).
  - **Hai khối trong một form cùng khoá `start`:** bấm khối 1 thì `aria-pressed` của khối 2 được tính lại (Review Focus 4).
  - **Không JS:** khối vẫn `hidden`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Viết `preset.ts`** theo spec và phần "Cách làm" ở trên. `attach` trả hàm gỡ listener.
- [ ] **Step 4: Chạy lại** Step 1, cùng `pnpm vitest run packages/js` và `playwright test -g "date|time|picker|preset"`. Kỳ vọng: PASS.

### Task 3: React

**Files:**
- Create:
  - `packages/react/src/components/preset.tsx`
  - `packages/react/examples/preset/{basic,states,tiles,inline,longtext}.tsx`
- Modify: `packages/react/src/index.ts`
- Test:
  - `packages/react/test/components.test.tsx`
  - `packages/react/test/browser/controlled.spec.ts` (Review Focus 5)

**Interfaces:**
- Produces:
  - `Preset({ label, icon?, size?: "sm", tiles?, inline?, onApply?, className, children })`. Render `div.at-preset` với `role="group"`, `aria-labelledby` (id từ `useId`), `data-at-preset`, `data-at-js-only`, `hidden`. Gắn behavior bằng `useBehavior`; `onApply` nghe `at:apply`.
  - `PresetItem({ values, hint?, disabled?, children })`. Render `button.at-preset__item` với `type="button"`, `aria-pressed="false"`, `data-at-preset-values={JSON.stringify(values)}`, có `__check`, `__body`, `__hint`.

- [ ] **Step 1: Viết test đỏ:**
  - `renderToStaticMarkup` của `Preset` + `PresetItem` ra đúng markup của `basic.html`.
  - `size="sm" tiles inline` cho ra đủ ba modifier.
  - Trong `controlled.spec.ts`: một `<input value={v} onChange>` có kiểm soát; bấm `PresetItem` thì `v` đổi (Review Focus 5) và `onApply` nhận `values`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Viết `preset.tsx`** cùng ví dụ React parity, và export từ `index.ts`.
- [ ] **Step 4: Chạy lại** Step 1, cùng `pnpm --filter @adtrue/react build && pnpm --filter @adtrue/react build:harness` và `playwright test react-examples parity -g preset`. Kỳ vọng: PASS.

### Task 4: Tài liệu, tài liệu AI, changeset và kiểm tra

**Files:**
- Modify:
  - `tools/ai-gen/templates/decision-tree.md`
  - `packages/css/src/components/{tabs,segmented,quick-filter,chip}/meta.ts` (thêm dòng `avoid`)
  - `guides/ui-patterns/forms/{en,vi}.md`
- Create: `.changeset/cloud-feedback-batch3-g.md`
- Test: `tools/ai-gen/test/components.test.ts`

- [ ] **Step 1: Viết test đỏ (ai-gen):**
  - decision tree có một dòng khớp `/fill[^\n]*preset\.md/i`;
  - có một dòng loại D khớp `/slot[^\n]*segmented\.md[^\n]*quick-filter\.md/i`;
  - `avoid.en` của tabs, segmented, quick-filter, chip đều chứa "preset";
  - `guides/ui-patterns/forms/en.md` và `vi.md` đều chứa `at-preset`.
- [ ] **Step 2: Chạy** `pnpm vitest run tools/ai-gen`. Kỳ vọng: FAIL.
- [ ] **Step 3: Sửa** các file trên theo spec:
  - Mục "Picking a value": "Fill form fields with a common value (7 ngày tới, Sáng, T2–T6) → [preset](./components/preset.md)".
  - Mục "Navigating": "Pick one slot of a schedule to view: up to 5 → [segmented](./components/segmented.md), more → [quick-filter](./components/quick-filter.md) `--scroll`".
  - Dòng `avoid` en: "Filling form fields with a common value (use preset)"; vi: "Điền sẵn giá trị cho ô trong form (dùng preset)".
  - Guide forms: thêm quy tắc vào mục Extending, trang tiếng Anh viết tiếng Anh.
- [ ] **Step 4: Viết changeset** bằng tiếng Việt: nêu `at-preset` cùng các điểm đã chỉnh so với đề xuất, decision tree, và loại D.
- [ ] **Step 5: Chạy** `pnpm ai`, rồi `pnpm check`. Kỳ vọng: xanh.
- [ ] **Step 6: Đối chiếu** với đề xuất của pilot: điểm chỉnh 1–7 và 9 đều có task; điểm 8 nằm ngoài phạm vi, ghi trong spec.
