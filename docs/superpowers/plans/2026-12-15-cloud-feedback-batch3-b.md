# Kế hoạch triển khai: góp ý AdTRUE Cloud đợt 3, nhóm B (thêm mới)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm 5 thứ pilot AdTRUE Cloud đang tự làm: số lớn (`at-metric`), `AdtrueUI.alert`, dòng trống của bảng, tô màu con số trong bảng, bảng màu phân loại cố định.

**Architecture:**
- token: `packages/tokens/tokens/semantic.tokens.json`, test `packages/tokens/test/values.test.ts`;
- CSS component: `packages/css/src/components/<c>/` (CSS, `meta.ts`, `examples/*.html`), đăng ký ở `packages/css/src/components/index.ts`;
- React: `packages/react/src/components/<c>.tsx`, `packages/react/examples/<c>/*.tsx`, export ở `packages/react/src/index.ts`;
- JS: `packages/js/src/confirm.ts`, export ở `packages/js/src/lib.ts`.

Ví dụ HTML và React giống nhau sau chuẩn hoá (`packages/react/test/parity-static.test.tsx`) và qua `adtrue-ui check`. Test trình duyệt mới trong `packages/css/test/browser/cloud-feedback-3.spec.ts` (file của nhóm A; nếu nhóm A chưa làm thì tạo với helper `open`, `css`, `token` chép từ `cloud-feedback-c.spec.ts`).

**Tech Stack:** TypeScript, Style Dictionary tokens, Vitest, Playwright, culori (`contrastRatio`), React SSR (`renderToStaticMarkup`).

**Spec:** `docs/superpowers/specs/2026-12-15-cloud-feedback-batch3-design.md`, mục "Nhóm B".

## Global Constraints

- Bản **minor 1.17.0**. Không đổi tên, không bỏ class / token / prop / rule ID.
- Biến CSS `--at-`, class `at-`. Không gradient, không tài nguyên ngoài.
- Chữ ≥ 4.5:1; viền focus / đồ hoạ ≥ 3:1, cả sáng và tối.
- Component mới có đủ: `meta.ts` (title en / vi, nhóm), ví dụ `basic`, `states`, `longtext` (HTML + React), docs en + vi sinh từ meta.
- Tên (component, ví dụ, h1) tiếng Anh; nội dung `/vi` tiếng Việt; `ai/` tiếng Anh, sinh bằng `pnpm ai`.
- Nhãn mặc định trong JS / React tiếng Việt, tiếng Anh khi `<html lang>` không phải `vi` (như `confirm`).
- TDD; cuối cùng `pnpm ai` và `pnpm check` xanh.
- **Không commit, không push khi người dùng chưa yêu cầu.**

## Review Focus

1. **`at-metric` có giá trị dài (số tiền 13 chữ số, "1.234.567.890 ₫") trong thẻ hẹp 280px:** không tràn thẻ (xuống dòng hoặc co), nhãn vẫn đọc được. Test ở Task 2 (`longtext`).
2. **`AdtrueUI.alert` gọi khi một `confirm` đang mở:** dialog sau nằm trên, đóng nó thì focus về dialog trước, không về trang. Test ở Task 3.
3. **`td.at-table__empty` trong bảng có cột chọn (`at-table__select`) ở 375px:** thẻ không in nhãn rỗng, không có viền trên của ô thao tác. Test ở Task 4.
4. **`at-table__num--danger` ở dòng đang chọn (`aria-selected` / nền `primary-light`) và dòng hover:** vẫn ≥ 4.5:1. Test ở Task 5.
5. **Màu phân loại trong chế độ tối, đặt trên `surface` tối:** chữ trắng vẫn ≥ 4.5:1 trên màu (giá trị cố định không đổi theo chế độ). Test ở Task 1.

---

### Task 1: Token cỡ chữ display và bảng màu phân loại (61, 42)

**Files:**
- Modify: `packages/tokens/tokens/semantic.tokens.json` (khối `font.size`, `line-height`, `color`)
- Test: `packages/tokens/test/values.test.ts`

**Interfaces:**
- Produces: `--at-font-size-display` (40px), `--at-line-height-display` (1.2), `--at-color-category-1` … `--at-color-category-8`, `--at-color-category-on`. Task 2 dùng `font-size-display`.

- [ ] **Step 1: Viết test đỏ:**
  - Thêm các tên mới vào `SEMANTIC_NAMES`.
  - `"font-size display is 40px, line-height 1.2"`.
  - `"category colours are the same in light and dark"`: với N = 1..8, giá trị resolve sáng === tối, và bằng đúng danh sách `#5b3cc4, #1d4ed8, #0e7490, #047857, #b45309, #be123c, #a21caf, #475569`.
  - `"category-on is white in both schemes and reaches 4.5:1 on every category colour"`.
- [ ] **Step 2: Chạy** `pnpm vitest run packages/tokens/test/values.test.ts`. Kỳ vọng: FAIL.
- [ ] **Step 3: Thêm token.** `display` vào `font.size` (`$description`: "Large figures inside a card (at-metric--display)"), `display` vào `line-height`. Khối `color.category` với `1`…`8` và `on`, cùng giá trị cho hai chế độ (theo cách token `white` cố định đang làm); `usage`: "colours a user picks for their own data (schedule categories, labels); store the index 1–8, not the hex", `avoid`: "charts (use chart-N)".
- [ ] **Step 4: Chạy lại** và `pnpm --filter @adtrue/tokens build`. Kỳ vọng: PASS; `dist/tokens.css` có `--at-color-category-on: #ffffff` trong cả khối sáng lẫn tối (hoặc chỉ ở `:root` nếu cơ chế cố định in một lần).
- [ ] **Step 5: Commit** (khi được phép): `Token: font-size display, bảng màu phân loại cố định (61, 42)`.

### Task 2: Component `at-metric` (61)

**Files:**
- Create: `packages/css/src/components/metric/{metric.css, meta.ts, examples/basic.html, examples/states.html, examples/longtext.html}`
- Modify: `packages/css/src/components/index.ts`
- Create: `packages/react/src/components/metric.tsx`, `packages/react/examples/metric/{basic,states,longtext}.tsx`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/css/src/components/stat-strip/meta.ts` (mục `avoid` trỏ sang `at-metric`)
- Test: `cloud-feedback-3.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Consumes: `--at-font-size-display`, `--at-line-height-display` (Task 1).
- Produces:
  - class `at-metric`, `at-metric--display`, `at-metric__label`, `at-metric__value`, `at-metric__total`, `at-metric__delta`, `at-metric__delta--up`, `at-metric__delta--down`; nhóm `data`; title en "Metric", vi "Chỉ số".
  - React: `Metric({ label: ReactNode; value: ReactNode; total?: ReactNode; delta?: ReactNode; trend?: "up" | "down"; display?: boolean } & HTMLAttributes<HTMLDivElement>)`. Markup: `<div class="at-metric[ at-metric--display]"><p class="at-metric__label">…</p><p class="at-metric__value">…[<span class="at-metric__total">…</span>]</p>[<p class="at-metric__delta at-metric__delta--up">…</p>]</div>`.

- [ ] **Step 1: Viết test đỏ:**
  - `"metric value is 2xl by default and 40px with --display"`: `font-size` của `.at-metric__value` là `24px`; với `--display` là `40px`, `line-height` `48px`.
  - `"metric draws no frame"`: `border-top-width` `0px`, `box-shadow` `none`, `padding` `0px` (đặt trong `at-card__body`).
  - `"delta colours match the stat strip"`: `color` của `--up` / `--down` bằng `--at-color-success-light-text` / `--at-color-danger-light-text`.
  - `"long value wraps inside a 280px card"` (`longtext.html`): `scrollWidth <= clientWidth` của `.at-card`.
  - React: `<Metric label="Tổng lượt phát" value="12.480" trend="up" delta="+8%" display />` render đúng markup ở Interfaces.
- [ ] **Step 2: Chạy** các test. Kỳ vọng: FAIL.
- [ ] **Step 3: Viết CSS + meta + ví dụ.** Giá trị theo `at-stats` (`__label` xs muted medium; `__value` semibold, `letter-spacing: -0.02em`, `tnum`, `overflow-wrap: anywhere`; `__total` sm muted; `__delta` xs). `basic.html`: lưới 3 `at-card`, mỗi thẻ một `at-metric`, thẻ đầu `--display`. `states.html`: up, down, không delta, có total ("/ 142"). `longtext.html`: số tiền dài trong thẻ 280px. Meta: `whenToUse` "A big figure with its label inside a card body (dashboard cards, chart headers)", `avoid` "A row of several figures sharing one frame (use stat-strip)".
- [ ] **Step 4: Viết React + ví dụ, export.** Chạy lại test và `pnpm vitest run packages/react/test/parity-static.test.tsx`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Component Metric: số lớn kèm nhãn trong thẻ (61)`.

### Task 3: `AdtrueUI.alert` (62)

**Files:**
- Modify: `packages/js/src/confirm.ts`, `packages/js/src/lib.ts`
- Modify: `packages/css/src/components/confirm/meta.ts` (dòng "From code" thêm `alert` và thời điểm resolve)
- Test: `packages/css/test/browser/cloud-feedback-3.spec.ts` (`test.describe("AdtrueUI.alert() (62)")`, theo mẫu `"AdtrueUI.confirm() (C8)"` ở `cloud-feedback-c.spec.ts:348`)

**Interfaces:**
- Produces: `export interface AlertOptions { title: string; text?: string; danger?: boolean; ok?: string }` và `export function alert(opts: AlertOptions): Promise<void>`; có trên `window.AdtrueUI.alert`. `confirm` giữ nguyên chữ ký.
- Nội bộ: `confirm` và `alert` cùng gọi một hàm dựng `openDialog(opts, buttons: "ok" | "ok-cancel"): Promise<boolean>` trong `confirm.ts`.

- [ ] **Step 1: Viết test đỏ:**
  - `"alert shows one OK button, focuses it and resolves after closing"`: gọi `AdtrueUI.alert({ title: "Đã lưu" })` từ một nút đang focus; dialog `[data-at-generated]` có đúng một `.at-btn`, nhãn "Đồng ý", `role="alertdialog"`, nút được focus; bấm → Promise resolve, lúc đó dialog đã khỏi DOM; focus về nút ban đầu.
  - `"Esc also resolves"`.
  - `"lang en uses OK"`: `<html lang="en">` → nhãn "OK".
  - `"danger alert shows the warning icon"`: có `.at-confirm__icon`; nút OK `at-btn--danger`.
  - `"alert over an open confirm returns focus to the confirm"`.
- [ ] **Step 2: Chạy** `pnpm --filter @adtrue/css exec playwright test cloud-feedback-3 -g alert`. Kỳ vọng: FAIL (`alert` không có).
- [ ] **Step 3: Tách `openDialog` từ `confirm`, viết `alert`, export trong `lib.ts`.** Khi `"ok"`: không tạo nút Huỷ, OK luôn nhận focus (kể cả `danger`).
- [ ] **Step 4: Chạy lại** cùng test confirm C8. Kỳ vọng: PASS.
- [ ] **Step 5: Meta confirm:** thêm "await AdtrueUI.alert({ title, text, ok }) shows one OK button and replaces window.alert(). Both promises settle after the dialog has closed (its exit animation included)."
- [ ] **Step 6: Commit** (khi được phép): `AdtrueUI.alert: hộp thông báo một nút (62)`.

### Task 4: Dòng trống của bảng `td.at-table__empty` (63)

**Files:**
- Modify: `packages/css/src/components/table/table.css`, `table/meta.ts` (selector aria, ví dụ mới, element)
- Create: `table/examples/empty.html`, `packages/react/examples/table/empty.tsx`
- Modify: `packages/react/src/components/table.tsx` (chỉ nếu table có component ô riêng; nếu React dùng `<td className>` trực tiếp thì không sửa)
- Test: `cloud-feedback-3.spec.ts`, `packages/lint/test/components.test.ts`

**Interfaces:**
- Produces: class `at-table__empty` trên `<td colspan>`.

- [ ] **Step 1: Viết test đỏ:**
  - Lint: `<table class="at-table"><tbody><tr><td class="at-table__empty" colspan="5">Chưa có dữ liệu</td></tr></tbody></table>` không ra AT-ARIA-01; một `<td>` thường thiếu `data-label` cạnh đó vẫn ra.
  - `"empty cell is centred and muted"` (1024px, `empty.html`): `text-align` `center`, `color` bằng `--at-color-text-muted`, `padding-top` `32px`.
  - `"phones show the empty cell without a label or card chrome"` (375px): `::before` `content` là `none`; `display` của ô là `block`.
  - `"empty cell can hold an at-empty"`: ví dụ có biến thể chứa `.at-empty`, không tràn ở 375px.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: CSS + meta:**
  - `.at-table td.at-table__empty`: `padding: var(--at-space-8) var(--at-space-4)`, `text-align: center`, `color: var(--at-color-text-muted)`, `height: auto`.
  - Trong khối xếp thẻ (< 768px): `td.at-table__empty { display: block; text-align: center }`, `::before { content: none }`, dòng chứa nó không có khung thẻ (`tr:has(> .at-table__empty)` bỏ viền, nền, padding).
  - Meta: selector aria thành `.at-table:not(.at-table--no-stack) tbody td:not(.at-table__empty)`; thêm ví dụ `{ id: "empty", title: { vi: "Bảng chưa có dữ liệu", en: "Empty table" } }`; một dòng a11y "An empty table keeps its header row; the empty cell spans every column (colspan)".
  - `empty.html`: bảng có `thead` 5 cột và một dòng `td.at-table__empty colspan="5"` chứa `at-empty` ("Chưa có màn hình nào", nút "Thêm màn hình").
- [ ] **Step 4: Ví dụ React; chạy lại** test, parity và `pnpm vitest run packages/lint/test/components.test.ts`. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Bảng: dòng trống at-table__empty (63)`.

### Task 5: Tô màu con số trong bảng (65)

**Files:**
- Modify: `packages/css/src/components/table/table.css`, `table/meta.ts`
- Create: `table/examples/num-tones.html`, `packages/react/examples/table/num-tones.tsx`
- Test: `cloud-feedback-3.spec.ts`

**Interfaces:**
- Produces: modifier `at-table__num--success`, `at-table__num--warning`, `at-table__num--danger` (dùng cùng `at-table__num`).

- [ ] **Step 1: Viết test đỏ:**
  - `"toned numbers use the light-text colour, medium weight"`: `color` bằng `--at-color-<c>-light-text`, `font-weight` `500`.
  - `"toned numbers reach 4.5:1 on every row background"`: với sáng và tối (`harnessUrl(…, { theme })`), ở dòng thường, dòng chẵn (nếu bảng `--striped`), dòng `aria-selected="true"` và dòng hover: tính tỉ lệ giữa `color` và nền thực của ô (đi ngược lên tới phần tử có nền không trong suốt) ≥ 4.5.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: CSS:** ba luật `.at-table__num--<c> { color: var(--at-color-<c>-light-text); font-weight: var(--at-font-weight-medium) }`. Nếu test tương phản đỏ ở dòng chọn, dùng `--at-color-<c>` cho dòng đó và ghi lý do trong comment.
- [ ] **Step 4: Meta + ví dụ:** cột "Vượt (điểm)" với `+12` (`--danger`), `0`, `-3` (`--success`); tiêu đề cột nói nghĩa. Mistake: bad "`<span class=\"at-badge at-badge--danger\">+12</span>` in a number cell", good "`<td class=\"at-table__num at-table__num--danger\">+12</td>`", why "Badges are short status labels; a coloured figure keeps the column aligned and reads as a number". Dòng a11y: "Colour never carries the meaning alone: keep the sign or say it in the header".
- [ ] **Step 5: Chạy lại** test và parity. Kỳ vọng: PASS.
- [ ] **Step 6: Commit** (khi được phép): `Bảng: tô màu con số at-table__num--success|warning|danger (65)`.

### Task 6: Hướng dẫn dùng màu phân loại (42)

**Files:**
- Modify: `packages/css/src/components/schedule/meta.ts` (khối dùng màu do người dùng chọn), `guides/foundations/content/{en,vi}.md` hoặc trang Color của docs (nơi đang mô tả `chart-N-on`)
- Modify: `packages/css/src/components/schedule/examples/states.html` + React tương ứng: thêm một khối `style="--at-schedule-block: var(--at-color-category-5); --at-schedule-block-on: var(--at-color-category-on)"` (hai biến `schedule.css` đã nhận, dòng ~69)
- Test: `cloud-feedback-3.spec.ts`

- [ ] **Step 1: Test đỏ** `"a schedule block in a category colour keeps white text at 4.5:1 in dark mode"`: mở ví dụ schedule ở theme tối, khối dùng `category-5`: `color` là `rgb(255, 255, 255)` và tỉ lệ với nền ≥ 4.5.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL (ví dụ chưa có khối đó).
- [ ] **Step 3: Thêm khối vào ví dụ (HTML + React); thêm dòng tài liệu:** "Colours a user picks for their own data come from `--at-color-category-1…8` with text in `--at-color-category-on`; the values do not change with the colour scheme. Store the index, not the hex."
- [ ] **Step 4: Chạy lại** cùng parity. Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Schedule: khối theo màu phân loại (42)`.

### Task 7: Changeset, sinh lại tài liệu, kiểm tra toàn bộ

- [ ] `.changeset/cloud-feedback-batch3-b.md`: **minor** cho `@adtrue/tokens`, `@adtrue/css`, `@adtrue/js`, `@adtrue/react`, `@adtrue/ui`; nội dung tiếng Việt theo thứ tự task.
- [ ] `pnpm ai`, rồi `pnpm check`. Kỳ vọng: xanh; trang `/components/metric/` và `/vi/components/metric/` có h1 "Metric"; thanh bên hai ngôn ngữ khớp (`apps/docs/test/build.test.ts`).
- [ ] Commit (khi được phép): `Góp ý AdTRUE Cloud đợt 3, nhóm B: metric, alert, bảng, màu phân loại`.
