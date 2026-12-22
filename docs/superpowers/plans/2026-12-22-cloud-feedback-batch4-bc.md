# Góp ý Cloud đợt 4, nhóm B và C (1.20.0) — kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bản minor 1.20.0: thanh Lưu dạng thẻ (97), chừa chỗ cho nút trợ lý nổi (98), danger zone (99), cây chọn đúng một nút hoặc cả nhánh như một giá trị (94, 95), chữ "Đã lưu" tuỳ chỉnh (96), ba điểm nhỏ từ lần rà PR 2.

**Architecture:** 97–99 là CSS, modifier và tài liệu; nút nổi báo chỗ của nó qua biến CSS đặt trên `:root` bằng `:has()`. 94–95 mở rộng giá trị của `data-at-tree-check` (`""` lá, `"node"`, `"single"`) trong behavior `tree`; behavior `tree-select` đọc cùng thuộc tính đó để dựng tag hoặc đường dẫn.

**Tech Stack:** CSS `@layer`, TypeScript, React, vitest, Playwright, changesets.

**Spec:** `docs/superpowers/specs/2026-12-21-cloud-feedback-batch4-design.md` (Nhóm B, C)

## Global Constraints

- Bắt đầu sau khi 1.19.1 đã phát hành (kế hoạch `2026-12-22-cloud-feedback-batch4-a.md`).
- Không đổi hành vi của `data-at-tree-check` không giá trị; không đổi tên hay bỏ class, token, prop, rule ID.
- Không có JS thì form vẫn gửi đúng dữ liệu.
- Tên component, tiêu đề ví dụ `en` là tiếng Anh; docs `/vi` tiếng Việt; `ai/` sinh bằng `pnpm ai`, không sửa tay.
- Mỗi ví dụ HTML mới phải khai trong `examples` của `meta.ts` và có bản React cùng tên ở `packages/react/examples/<component>/` (test parity bắt buộc).
- WCAG AA ở hai theme. TDD; `pnpm check` xanh. **Không commit khi chưa được yêu cầu.**
- **BUILD** = `pnpm -r --filter "!docs" build && pnpm --filter @adtrue/react build:harness`. Chạy `pnpm build` một lần đầu tiên.
- Test trình duyệt của mọi task nằm trong `packages/css/test/browser/cloud-feedback-4.spec.ts` (có từ 1.19.1). Lệnh **E2E** = BUILD, rồi `pnpm playwright test packages/css/test/browser/cloud-feedback-4.spec.ts`.

## Review Focus

1. **Server gửi cả cha lẫn con đã tick (chế độ node, dữ liệu cũ):** JS chuẩn hoá lúc attach, form chỉ gửi cha. Test ở Task 5.
2. **Behavior attach lại (React StrictMode, tìm từ xa):** con do JS khoá được mở lại khi destroy, con do server khoá vẫn khoá. Test ở Task 5.
3. **Giá trị rỗng `""` của "Mọi thư mục":** là một lựa chọn thật, trigger hiện nhãn, không hiện placeholder. Test ở Task 7.
4. **Trang không có launcher, hoặc launcher `hidden`:** padding của main, vị trí toast và Back to top y như trước. Test ở Task 2.
5. **Ô chỉ xem (`readOnly`) ở hai chế độ mới của `TreeSelect`:** nút nhóm đã chọn vẫn gửi đúng một giá trị. Test ở Task 6 và 7.

---

### Task 1: `at-form-actions--card` (97) và `data-at-saved-text` (96)

**Files:**
- Modify: `packages/css/src/components/form-actions/{form-actions.css,meta.ts}`, `packages/react/src/components/form-actions.tsx`
- Modify: `packages/js/src/behaviors/inline-edit.ts`, `packages/css/src/components/inline-edit/meta.ts`, `packages/react/src/components/inline-edit.tsx`
- Modify: `tools/ai-gen/templates/patterns/settings.md` (Structure mục 4)
- Create: `packages/css/src/components/form-actions/examples/cards.html`, `packages/react/examples/form-actions/cards.tsx`
- Test: `cloud-feedback-4.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Produces: modifier `card`; `FormActionsProps.card?: boolean`; `InlineEditProps.savedText?: string` → `data-at-saved-text`.

- [x] **Step 1: Test hỏng.**
  - `form-actions/cards.html`, thanh `--sticky --card` ở 1280px: `padding` là `12px 20px`; viền 1px cả bốn cạnh; `border-radius` 8px; `bottom` 12px; `box-shadow` khác `none`. Bỏ class `--sticky`: `position` là `static`, vẫn có viền.
  - Inline edit với `lang="en"` và `data-at-saved-text="保存しました"`: live region đọc `保存しました`.
  - React: `<FormActions sticky card />` có đủ ba class; `<InlineEdit savedText="保存しました" …/>` có `data-at-saved-text`.
  Run: E2E và `pnpm vitest run packages/react/test/components.test.tsx` — Expected: FAIL.
- [x] **Step 2: Cài đặt** với giá trị ở spec mục 97. `--card` viết sau `--sticky` trong file để thắng `padding`, `border`, `bottom`. Ví dụ `cards` (title en "Long form of cards", vi "Form dài nhiều thẻ"): một `<form>` với ba `at-card` trong `at-stack at-stack--gap-4`, cuối là thanh `--sticky --card` (Huỷ, Lưu cấu hình). Meta form-actions `use` nêu trường hợp này, `avoid` nêu `at-card__footer` và dialog.
- [x] **Step 3:** Chạy lại Step 1, thêm `pnpm vitest run packages/css/test packages/react/test` — Expected: PASS.

### Task 2: Chừa chỗ cho `at-chat__launcher` (98)

**Files:**
- Modify: `packages/css/src/components/chat/chat.css`, `app-shell/app-shell.css`, `toast/toast.css`, `back-to-top/back-to-top.css` (cùng thư mục components)
- Test: `cloud-feedback-4.spec.ts`

**Interfaces:**
- Produces: biến `--at-chat-launcher-offset`, `--at-shell-float-clearance` trên `:root`, chỉ có khi trang có `.at-chat__launcher:not([hidden])`.

- [x] **Step 1: Test hỏng.** Mở `app-shell/basic.html`, chèn launcher (markup trong `chat/examples/states.html`) vào cuối `.at-shell` bằng `page.evaluate`; chèn thêm phần tử theo từng dòng. `control-md` 36px.

| Trường hợp | Kết quả |
|---|---|
| Không có launcher, 1280px / 375px | main `padding-bottom` 24px / 16px; toaster `bottom` 16px; Back to top `bottom` 16px |
| Launcher có `hidden` | như dòng trên |
| Launcher, 1280px | launcher `bottom` 24px; main `padding-bottom`, toaster và Back to top `bottom` đều 76px |
| Thêm `at-form-actions--sticky` vào main | launcher `bottom` 88px; ba giá trị kia 140px |
| Như trên, main cao 3000px, chưa cuộn | khung của launcher và của thanh nút không giao nhau |
| Như trên, cuộn tới đáy | launcher không giao với thanh nút, cũng không giao với một nút đặt sau thanh, căn phải |
| 375px, shell có `at-shell--bottom-nav` và `at-bottom-nav` | launcher nằm trên thanh nav, không giao nhau |
| 1440px, `data-panel="open"` với `at-shell__panel` | cạnh phải launcher ở bên trái panel |

  Run: E2E — Expected: FAIL.
- [x] **Step 2: Cài đặt** trong `chat.css`:

```css
:root:has(.at-chat__launcher:not([hidden])) {
  --at-chat-launcher-offset: var(--at-space-6);
  --at-shell-float-clearance: calc(var(--at-chat-launcher-offset) + var(--at-size-control-md) + var(--at-space-4));
}
/* A one-row sticky bar (36px button, 12px paddings, 12px inset of --card) plus a gap: 88px. */
:root:has(.at-chat__launcher:not([hidden])):has(.at-form-actions--sticky) {
  --at-chat-launcher-offset: calc(var(--at-size-control-md) + 3 * var(--at-space-3) + var(--at-space-4));
}
```

  - Điện thoại có `.at-shell--bottom-nav`: offset là `calc(var(--at-size-control-xl) + var(--at-space-4) + env(safe-area-inset-bottom))`; khi có cả thanh dính đáy thì lấy `max()` của hai giá trị.
  - Launcher dùng `bottom: var(--at-chat-launcher-offset, var(--at-space-6))`. Khi panel mở, dùng lại công thức `inset-inline-end` của Back to top.
  - `app-shell.css`: `:root:has(.at-chat__launcher:not([hidden])) .at-shell__main { padding-block-end: var(--at-shell-float-clearance); }`, thắng cả luật bottom nav.
  - Toaster và Back to top (cả luật bottom nav của nó): `var(--at-shell-float-clearance, <giá trị cũ>)`.
- [x] **Step 3:** E2E cùng `packages/css/test/browser/{nav,layout,overlay,new-3c,new-3d,agent}.spec.ts` — Expected: PASS.

### Task 3: Tài liệu về nút nổi duy nhất (98)

**Files:**
- Modify: `guides/ui-patterns/navigation/{en,vi}.md`, `guides/ui-patterns/data-tables/{en,vi}.md`
- Modify: `packages/css/src/components/{back-to-top,chat}/meta.ts`
- Modify: `tools/ai-gen/templates/patterns/assistant.md`, `tools/ai-gen/templates/decision-tree.md`, `tools/ai-gen/templates/recipes/migrate-from-tabler-bootstrap.md`
- Test: `tools/ai-gen/test/patterns.test.ts`

- [x] **Step 1: Test hỏng.** `files["patterns/assistant.md"]` chứa cả `at-shell__panel` và `at-chat__launcher`; `files["components/back-to-top.md"]` chứa `at-chat__launcher`. Run: `pnpm vitest run tools/ai-gen` — Expected: FAIL.
- [x] **Step 2: Sửa** theo spec mục 98. Câu tiếng Anh dùng chung: "The only floating button is `at-chat__launcher`, one per page." Pattern assistant, mục Panel, tách hai cách:
  - "In an app shell with a topbar (default): a topbar button with `data-at-panel-toggle` opens `at-shell__panel`." Đây là cách màn `assistant-panel` đang làm.
  - "When the assistant must stay in reach while scrolling, or the page has no topbar: `at-chat__launcher` opens an `at-drawer`." Kèm "MUST NOT use both on one page" và "MUST NOT add your own offsets: main, toasts and back-to-top already clear the launcher".
- [x] **Step 3:** `pnpm vitest run tools/ai-gen packages/css/test && pnpm build` — Expected: PASS, build sạch.

### Task 4: Danger zone (99)

**Files:**
- Modify: `packages/css/src/components/card/{card.css,meta.ts}`, `packages/react/src/components/card.tsx`
- Create: `packages/css/src/components/card/examples/danger.html`, `packages/react/examples/card/danger.tsx`
- Modify: `tools/ai-gen/templates/patterns/settings.md`, `guides/ui-patterns/common-actions/{en,vi}.md`
- Modify: `apps/demo-html/screens/settings.html`, `apps/demo-next/app/screens/settings/page.tsx`
- Test: `cloud-feedback-4.spec.ts`, `packages/react/test/components.test.tsx`, `tests/screens.flows.spec.ts`

**Interfaces:**
- Produces: modifier `danger`; `CardProps.danger?: boolean`.

- [x] **Step 1: Test hỏng.**
  - `card/danger.html`, hai theme: màu viền thẻ bằng giá trị `--at-color-danger`; màu tiêu đề bằng màu tiêu đề của `card/basic.html`; nền là `surface`.
  - React `<Card danger flush />` có `at-card--danger`.
  - Màn settings: vùng "Vùng nguy hiểm" không nằm trong `form` nào; bấm nút của nó mở `[role="alertdialog"]`; Huỷ đóng và trả focus về nút.
  Run: E2E, vitest React, `pnpm playwright test tests/screens.flows.spec.ts` — Expected: FAIL.
- [x] **Step 2: Cài đặt.** Markup chuẩn: `<section class="at-card at-card--flush at-card--danger" aria-labelledby>`, header h2 "Vùng nguy hiểm", `at-list` với mỗi hàng `at-list__body` (tên, dòng hậu quả) và `at-list__actions` chứa `at-btn at-btn--outline at-btn--danger`, mở `at-confirm`. Nội dung mẫu: "Xoá nhật ký gọi playlist" / "Chạy riêng, không hoàn tác". Ở màn settings, đặt sau các tab, ngoài mọi form.
- [x] **Step 3: Pattern Settings:** thêm mục 6 "Danger zone" vào Structure, skeleton, và hai câu ở Mistakes, đúng nguyên văn: "MUST NOT put a destructive action inside the settings form or next to its save button" và "MUST NOT run a destructive action without Confirm". Thêm `list`, `confirm` vào front-matter. Common actions liên kết sang mục này.
- [x] **Step 4:** Chạy lại Step 1, thêm `pnpm vitest run tools/ai-gen` và `pnpm playwright test tests/screens.parity.spec.ts` — Expected: PASS.

### Task 5: Tree `data-at-tree-check="node"` (94)

**Files:**
- Modify: `packages/js/src/behaviors/tree.ts`, `packages/css/src/components/tree/{tree.css,meta.ts}`, `packages/react/src/components/tree.tsx`
- Create: `packages/css/src/components/tree/examples/node.html`, `packages/react/examples/tree/node.tsx`
- Test: `cloud-feedback-4.spec.ts`, `packages/react/test/components.test.tsx`, Create `packages/lint/test/cloud-feedback-4.test.ts`

**Interfaces:**
- Produces:
  - Thuộc tính `data-at-tree-check`: `""` | `"node"` (Task 7 thêm `"single"`). `data-at-included` do JS đặt trên checkbox của hậu duệ.
  - `at:change` ở chế độ node: `{ value: string[] }`, các nút đã tick ở mọi cấp, theo thứ tự trong cây.
  - `TreeProps.check?: boolean | "node"`; `TreeGroupProps.check?: { name?: string; value: string; defaultChecked?: boolean }`; `checkbox` giữ nguyên nghĩa.

- [x] **Step 1: Test hỏng.** Ví dụ `node.html` (title "Pick a node"): Toà A › Tầng 1 › {Sảnh, Thang máy}, Toà A › Tầng 2 (có một vị trí server khoá sẵn), `name="targets[]"`, bọc trong `<form>`. Đọc kết quả bằng `new FormData(form).getAll("targets[]")`.

| Thao tác | Kết quả |
|---|---|
| Tick Sảnh rồi tick Tầng 1 | gửi `["tang-1"]`; Sảnh và Thang máy có `data-at-included`, `disabled`; hàng của chúng `aria-checked="true"`, `aria-disabled="true"` |
| Bỏ tick Tầng 1 | gửi `[]`; hai con mở khoá, chưa tick, `aria-checked="false"`, không còn `aria-disabled` |
| Tick Sảnh và Thang máy | Tầng 1 không tick, không `indeterminate`; không hàng nào `aria-checked="mixed"` |
| Tick rồi bỏ tick Tầng 2 | vị trí server khoá vẫn `disabled`, không có `data-at-included` |
| Server gửi Toà A và Sảnh cùng `checked` | sau attach gửi `["toa-a"]` |
| Attach, `destroy`, attach lại | kết quả như attach một lần; sau `destroy` không còn `data-at-included` |
| `form.reset()` | trạng thái khoá khớp với giá trị ban đầu |
| Space trên hàng đã gồm | không đổi gì, không phát `at:change` |

  Lint: checkbox nhóm trong cây `node` thiếu `name` hoặc `value` → `AT-ARIA-01`; cây `data-at-tree-check` thường không bị báo.
  Run: E2E, `pnpm vitest run packages/lint/test/cloud-feedback-4.test.ts packages/react/test` — Expected: FAIL.
- [x] **Step 2: Cài đặt JS.** Chế độ node thay `rollUp` bằng một hàm `cover()` duyệt từ gốc xuống; nút có tổ tiên đã tick là "đã gồm". `cover()` chạy ở attach, change, reset. Để hiện dấu tích mà không gửi, nút đã gồm có `checked = true` cùng `disabled = true`; `checkedValues` và lúc bỏ tick loại các nút có `data-at-included`. `destroy` gỡ `data-at-included`, `disabled`, `checked` do JS đặt.
- [x] **Step 3: CSS, meta, React, lint.** `.at-tree__check[data-at-included]`: `accent-color: var(--at-color-text-muted)`, con trỏ mặc định. Luật lint là một mục `aria` trong meta tree: selector `.at-tree[data-at-tree-check="node"] .at-tree__check`, `requires: ["name", "value"]`. Mục `a11y` của meta ghi: không có JS thì server bỏ hậu duệ của nút đã chọn.
- [x] **Step 4:** Chạy lại Step 1, thêm `packages/css/test/browser/new-3b.spec.ts` — Expected: PASS (chế độ cũ không đổi).

### Task 6: Tree select ở chế độ node (94)

**Files:**
- Modify: `packages/js/src/behaviors/tree-select.ts`, `packages/css/src/components/tree-select/meta.ts`, `packages/react/src/components/tree-select.tsx`
- Create: `packages/css/src/components/tree-select/examples/node.html`, `packages/react/examples/tree-select/node.tsx`
- Test: `cloud-feedback-4.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Consumes: Task 5 (`data-at-tree-check="node"`, `data-at-included`).
- Produces: `TreeSelectProps.checkMode?: "leaf" | "node"` (mặc định `"leaf"`); trong `tree-select.ts`, `pickBoxes(): HTMLInputElement[]` thay mọi chỗ gọi `leafBoxes()`: chế độ lá trả các lá như cũ, chế độ khác trả mọi `.at-tree__check` không có `data-at-included`.

- [x] **Step 1: Test hỏng.** Ví dụ `node.html` (title "Pick a node"), cùng dữ liệu Task 5:
  - tick Tầng 1 → đúng một tag "Tầng 1", không có "(2)"; `at:change` của tree select có `value: ["tang-1"]`;
  - bỏ tag → Tầng 1 bỏ tick, hai con mở khoá;
  - tìm "Sảnh" khi Tầng 1 đã chọn → tag và giá trị gửi không đổi;
  - `setValue(el, ["tang-2"])` → một tag "Tầng 2", form gửi `["tang-2"]`;
  - React `checkMode="node" readOnly defaultValue={["tang-1"]}` → đúng một `input[type=hidden]` có value `tang-1`.
  Run: E2E và vitest React — Expected: FAIL.
- [x] **Step 2: Cài đặt.** `collect()` ở chế độ node: một tag cho mỗi nút đã tick, không đi tiếp vào con của nó. `resync()` gọi `destroy(tree)` **trước** khi đặt `checked`, để không ghi đè lên trạng thái "đã gồm". React: ở chế độ node, checkbox nhóm có `name`, `value`, `defaultChecked`, và `row` thêm input ẩn cho nhóm khi `readOnly`. Meta `use` thêm câu về tầng / khu / vị trí ở spec.
- [x] **Step 3:** Chạy lại Step 1, thêm `new-3b.spec.ts` và `packages/react/test/browser` — Expected: PASS.

### Task 7: Tree select chọn một (95)

**Files:**
- Modify: `packages/js/src/behaviors/{tree.ts,tree-select.ts}`, `packages/css/src/components/tree-select/{tree-select.css,meta.ts}`, `packages/css/src/components/cascader/meta.ts`, `packages/react/src/components/tree-select.tsx`, `packages/lint/src/components.ts`
- Create: `packages/css/src/components/tree-select/examples/single.html`, `packages/react/examples/tree-select/single.tsx`
- Test: `cloud-feedback-4.spec.ts`, `packages/react/test/components.test.tsx`, `packages/react/test/browser/controlled.spec.ts`, `packages/lint/test/cloud-feedback-4.test.ts`

**Interfaces:**
- Consumes: `pickBoxes()` (Task 6).
- Produces:
  - Markup: `.at-tree-select[data-at-tree-select="single"]` bọc `.at-tree[data-at-tree-check="single"]`, mỗi nút một `input.at-tree__check[type="radio"]`. Phần tử `at-tree-select__value` trong trigger.
  - `at:change`: `{ value: string }`. `setValue(el, value: string)`.
  - `TreeSelectProps` là union: `{ single: true; value?: string; defaultValue?: string; onValueChange?: (v: string) => void }` hoặc dạng nhiều giá trị hiện nay (`single?: false`).
  - Lint: `checkTreeRadios(document, pos, out)` trong `components.ts`, báo `AT-ARIA-01`.

- [x] **Step 1: Test hỏng.** Ví dụ `single.html` (title "Single node"): "Mọi thư mục" (value `""`, checked), Media › 2026 › Tết, `name="folder"`, bọc trong `<form>`.

| Thao tác | Kết quả |
|---|---|
| Tắt JS, chọn 2026 | cây hiện trên trang; `FormData.getAll("folder")` là `["2026"]` |
| Mới mở trang | trigger hiện "Mọi thư mục"; placeholder ẩn; không có `.at-tag` |
| Mở, bấm chữ "Media" | nhánh mở / đóng, popup vẫn mở, giá trị không đổi |
| Bấm radio của 2026 | popup đóng; focus ở trigger; trigger hiện "Media › 2026"; `at:change` có `value: "2026"` |
| Mũi tên tới hàng nhóm, Space | chọn nhóm đó, popup đóng |
| Enter trên lá Tết | trigger hiện "Media › 2026 › Tết" |
| Tìm "tết" | Media và 2026 vẫn hiện, radio của chúng chọn được |
| Backspace trong ô tìm trống, Esc | giá trị không đổi |
| Hàng đã chọn | `aria-selected="true"`, các hàng khác `"false"`; không hàng nào có `aria-checked` |
| `setValue(el, "tet")` | trigger và form đổi theo |

  React: `single value="2026"` đổi sang `"tet"` từ ngoài thì trigger đổi theo; `single readOnly defaultValue="2026"` có đúng một input ẩn.
  Lint: radio thiếu `name` hoặc `value` → lỗi; hai `name` khác nhau trong một cây → một lỗi; `value=""` không lỗi.
  Run: E2E, `pnpm vitest run packages/lint/test packages/react/test` — Expected: FAIL.
- [x] **Step 2: Cài đặt `tree.ts`.** `data-at-tree-check="single"`: không `rollUp`, không `cover`; đồng bộ `aria-selected` theo radio, `aria-multiselectable="false"`; Enter trên lá chọn radio; `at:change` phát chuỗi.
- [x] **Step 3: Cài đặt `tree-select.ts`.** Đường dẫn là nhãn các tổ tiên nối bằng `" › "`; dài quá thì cắt bằng ellipsis và đặt `title` đủ. Có lựa chọn hay không xét bằng `picked.size`, không xét chuỗi rỗng. `picked` chỉ giữ một mục. Đóng popup qua `setOpen(false, true)` chỉ khi thay đổi đến từ người dùng, không khi `setValue`. Backspace không xoá lựa chọn ở chế độ này. `setValue` nhận chuỗi.
- [x] **Step 4: Meta, React, lint.** Theo spec mục 95. `useControlledValue` đã nhận mọi kiểu giá trị, không phải sửa.
- [x] **Step 5:** Chạy lại Step 1, thêm `new-3b.spec.ts`, `packages/react/test/browser` — Expected: PASS.

### Task 8: Ba điểm nhỏ từ lần rà PR 2

**Files:**
- Modify: `packages/css/src/components/table/table.css`, `packages/css/src/components/preset/preset.css`
- Create: `packages/js/src/lang.ts`; Modify: mọi file trong `packages/js/src` và `packages/react/src` đang dùng `startsWith("vi")`, `packages/js/src/lib.ts`
- Test: `cloud-feedback-4.spec.ts`, Create `packages/js/test/lang.test.ts`

**Interfaces:**
- Produces: `isVi(lang: string): boolean` (đúng khi `lang` là `vi` hoặc bắt đầu bằng `vi-`, không phân biệt hoa thường) và `langOf(el: Element): string` (chuyển từ `datepicker.ts`, vẫn export lại ở đó).

- [x] **Step 1: Test hỏng.**
  - Bảng, 1280px: ẩn cột cuối (`hidden` trên `th` và mọi `td` của cột) → `th` hiện cuối bo góc trên phải 8px, ô hiện cuối của dòng cuối bo góc dưới phải 8px. Làm tương tự với cột đầu (hai góc trái) và với `summary.html` (dòng tổng). Trong thẻ flush: mọi góc vẫn 0px.
  - Preset `tiles.html`, danh sách rộng 282px và 1206px: chiều cao danh sách không đổi khi từng ô chuyển `aria-pressed` sang `true`; mép trái của chữ cũng không đổi. Ô có nhãn dài hai dòng: khung dấu tích không giao với khung chữ.
  - `isVi`: `vi`, `VI`, `vi-VN`, `VI-VN` đúng; `en`, `vic`, `""` sai. Inline edit với `lang="VI"` đọc "Đã lưu"; `lang=""` vẫn đọc "Đã lưu".
  Run: E2E và `pnpm vitest run packages/js/test/lang.test.ts` — Expected: FAIL.
- [x] **Step 2: Bảng.** Thay `:first-child` / `:last-child` trong các luật bo góc (thead, tbody, dòng tổng) bằng `:where(:nth-child(1 of :not([hidden])))` và `:where(:nth-last-child(1 of :not([hidden])))`. Giữ `:where()`: không có nó thì độ ưu tiên tăng và luật của `at-card--flush` thua. Không đổi các luật cột ghim.
- [x] **Step 3: Preset.** Chỉ ở `at-preset--tiles`: dấu tích đặt tuyệt đối ở góc trên phải của ô; `at-preset__body` là `display: block` và luôn chừa chỗ cho dấu tích ở dòng nhãn bằng một `::before` `float: inline-end`, rộng 24px, cao một dòng nhãn. Dòng phụ dùng hết chiều rộng ô. Preset thường không đổi.
- [x] **Step 4: Ngôn ngữ.** Thay mọi `startsWith("vi")` bằng `isVi()`. Giữ nguyên nơi mỗi behavior lấy ngôn ngữ (`[lang]` gần nhất hay `<html lang>`). Các chỗ `closest("[lang]")…?? "vi"` chuyển sang `langOf()`, nên `lang=""` cũng là tiếng Việt như inline edit.
- [x] **Step 5:** Chạy lại Step 1, thêm `pnpm vitest run packages/js packages/react/test` và `packages/css/test/browser/{table,new-3b,new-3c}.spec.ts` — Expected: PASS. `grep -rn 'startsWith("vi")' packages/*/src` không còn kết quả.

### Task 9: Changeset, ảnh visual, kiểm toàn bộ

- [x] **Step 1:** `pnpm ai`. Viết `.changeset/cloud-feedback-4bc.md`, **minor** cho `@adtrue/css`, `@adtrue/js`, `@adtrue/react`, `@adtrue/lint`. Mục "Thay đổi giao diện": trang có `at-chat__launcher` chừa chỗ ở đáy; toast và Back to top đứng trên nút; nút nâng lên khi có thanh dính đáy. Preset dạng ô: dấu tích ở góc trên phải, ô không cao lên khi bấm; bảng ẩn cột đầu / cuối vẫn bo góc. Ghi rõ: sản phẩm đã tự chừa chỗ thì xoá rule của mình.
- [x] **Step 2:** `pnpm playwright test tests/visual`. Mở từng ảnh lệch; chỉ cập nhật (`--update-snapshots`) màn settings và ví dụ mới. Khác chỗ khác là lỗi, phải sửa.
- [x] **Step 3:** `pnpm check; echo "exit $?"` (chạy nền) — Expected: `exit 0`.
- [x] **Step 4:** Đưa người dùng phần "Gửi lại cho pilot" ở cuối spec, đối chiếu lại với những gì đã làm. Không sửa file trong repo `adtrue.cloud`.
