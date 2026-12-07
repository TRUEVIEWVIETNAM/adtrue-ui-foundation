# Enterprise Polish (Stripe Sail + Shopify Polaris) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nâng cấp ngôn ngữ thị giác AdTRUE UI lên chuẩn Enterprise tinh xảo (Phương án A: bảng màu trung tính cool-slate, thang bề mặt dark mode tăng dần sáng, contact shadow siêu mảnh, soft halo focus, bảng flush, topbar breadcrumb/`⌘K`/avatar, biểu đồ có lưới và trục Y) mà không phá vỡ tương thích ngược.

**Architecture:** Đổi từ gốc ở `@adtrue/tokens` (W3C JSON → CSS/Tailwind/TS/JSON) để mọi component và app hưởng đồng bộ; nâng cấp micro-craft trong `@adtrue/css` và xuất các wrapper mỏng tương ứng trong `@adtrue/react` kèm `meta.ts`; đồng bộ 13 màn demo app-shell (`apps/demo-html` và `apps/demo-next`), quy tắc (`AGENTS.md`, `guides/`, `packages/lint/`), sinh lại `ai/`, cập nhật visual snapshots và kiểm toàn bộ `pnpm check`.

**Tech Stack:** pnpm workspaces, Vitest (`culori` WCAG AA), PostCSS/Lightning CSS (`@adtrue/css`), React 19 + Next.js 15 (`@adtrue/react`, `apps/demo-next`), Playwright + axe-core (`tests/`), Astro Starlight (`apps/docs`), `@adtrue/lint`.

**Spec:** `docs/superpowers/specs/2026-12-07-enterprise-polish-design.md`

---

## Global Constraints

- Tiền tố `--at-` cho biến CSS, `at-` cho class; mọi màu, bóng, halo trong `packages/css` phải đi qua token `--at-*` (hoặc `color-mix` trên token `--at-*`), cấm mã màu rời và px rời ngoài token.
- Không gradient ngoài logo (chỉ cho phép `inset 0 1px 0` highlight 1px trên `--at-shadow-control-filled`).
- WCAG 2.1 AA: ≥ 4.5:1 cho mọi cặp chữ/nền, ≥ 3:1 cho focus/đồ hoạ (ngoại lệ duy nhất đã chốt: viền nghỉ `border-input` dưới 3:1 và không đổi khi hover).
- Chạy được không cần JavaScript; bản HTML và React trùng khớp DOM và pixel (`tests/screens.parity.spec.ts` & `packages/react/test/parity-static.test.tsx`); nhúng cạnh Tabler/Bootstrap không vỡ (`tests/coexist/tabler.spec.ts`); không tải tài nguyên ngoài lúc chạy.
- Giữ nguyên thang kích thước control (`28/32/36/44/52px`, mặc định `36px`) và thang bo góc (`4/6/8/12/16px`, mặc định `8px`), giữ sidebar navy Light `#1b1440`.
- Tiếng Việt cho docs/UI copy, giữ nguyên tên tiếng Anh cho tên component/nhóm/h1/thanh bên và toàn bộ `ai/` (sinh tự động bằng `pnpm ai`, không sửa tay).
- TDD (viết test trước), `pnpm check` phải xanh hoàn toàn trước khi báo xong. **Không commit, không push khi chưa được người dùng yêu cầu.**

## Review Focus

1. **Badge chữ dài (`longtext`) ở viewport `360px`:** bật `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` trên `.at-badge` không được làm tràn ngang (`scrollWidth > 360`) hoặc vỡ bố cục flex khi đặt trong ô bảng hay dòng filter *(pin bằng test ở Task 3)*.
2. **Focus halo trên ô nhập khi dùng High Contrast / Forced Colors:** thay `outline` cứng bằng `box-shadow: var(--at-shadow-focus)` nhưng phải giữ `outline: 2px solid transparent;` để hệ điều hành High Contrast vẫn vẽ khung focus *(pin bằng test ở Task 3)*.
3. **Topbar mới (`crumb` + `⌘K` search + avatar) ở `360px` và màn `assistant` fit-shell:** không được gây cuộn ngang ở `360px` và không được làm lệch chiều cao `56px` / bố cục `fitGeometry` của `assistant` *(pin bằng test ở Task 4 & Task 5)*.
4. **Bảng nằm trong `.at-card--flush` không bị cộng bóng hay viền kép:** `.at-table` đứng riêng có `--at-shadow-xs`, nhưng khi đặt trong `.at-card--flush` phải đặt lại `box-shadow: none` và bỏ viền kép ở cả desktop lẫn mobile `< 768px` *(pin bằng test ở Task 4)*.
5. **Thay đổi shadow và padding ngang nút `md` (16px) không phá cầu nối Tabler/Bootstrap:** `.btn.btn-primary.at-btn.at-btn--filled` đứng cạnh Tabler vẫn giữ đúng chiều cao `36px`, màu sắc và focus ring AdTRUE *(pin qua `tests/coexist/tabler.spec.ts` ở Task 2 & Task 6)*.

---

## File Structure

| Nhóm trách nhiệm | Files chính |
|---|---|
| **1. Tokens & WCAG AA** | `packages/tokens/tokens/{primitive,semantic}.tokens.json`, `packages/tokens/test/values.test.ts` |
| **2. Bề mặt, Typography, Nút & Sidebar** | `packages/css/src/base.css`, `packages/css/src/components/{page-header,card,stat-strip,auth-layout,button,icon-button,sidebar}/*.css`, `packages/css/src/components/card/meta.ts`, `packages/react/src/components/card.tsx` |
| **3. Focus halo ô nhập & viền tint `light`** | `packages/css/src/components/{input,textarea,select,search,multi-select,tags-input,composer,date-range-picker,badge,alert,chip}/*.css`, `packages/css/test/browser/inputs.spec.ts` |
| **4. Table, Topbar, Chart & Command** | `packages/css/src/components/{table,topbar,chart}/*.css`, `packages/css/src/components/{table,topbar,chart}/meta.ts`, `packages/react/src/components/{table,topbar,command-palette}.tsx`, `packages/react/src/index.ts` |
| **5. Màn demo HTML & Next.js** | 13 file app-shell trong `apps/demo-html/screens/*.html`, `apps/demo-next/app/screens/_ui/{shell,dashboard,bars}.tsx` và các route `apps/demo-next/app/screens/*/page.tsx`, `tests/screens.spec.ts` |
| **6. Quy tắc, Docs, AI & Visual Snapshots** | `AGENTS.md`, `docs/superpowers/specs/2026-12-01-card-flat-design.md`, `guides/foundations/principles/{vi,en}.md`, `packages/lint/src/{migrate-map.json,rules.ts}`, `ai/` (qua `pnpm ai`), `tests/visual/__screenshots__/` |

---

### Task 1: Token màu cool-slate, bóng slate & halo focus (`@adtrue/tokens`)

**Files:**
- Modify: `packages/tokens/tokens/primitive.tokens.json`
- Modify: `packages/tokens/tokens/semantic.tokens.json`
- Test: `packages/tokens/test/values.test.ts`

**Interfaces:**
- Produces CSS custom properties `--at-color-*`, `--at-color-sidebar-accent`, `--at-shadow-xs`…`xl`, `--at-shadow-control`, `--at-shadow-control-filled`, `--at-shadow-focus`, `--at-shadow-focus-danger` và Tailwind v4 theme tương ứng trong `packages/tokens/dist/`.

- [ ] **Step 1: Cập nhật test token trước (TDD)**

Trong `packages/tokens/test/values.test.ts`:
- Thêm `"color-sidebar-accent"`, `"shadow-control"`, `"shadow-control-filled"`, `"shadow-focus"`, `"shadow-focus-danger"` vào `SEMANTIC_NAMES`.
- Sửa block `shadows xs–xl differ between light and dark` (dòng 71–77) để regex kiểm tra chấp nhận cả base slate `rgb(15 23 42 / ...)` bên cạnh `rgb(0 0 0 / ...)`: `/rgb\((0 0 0|15 23 42) \/ /`.
- Sửa test `border-input is Mantine-light` (dòng 127–130):
  ```ts
  expect(get("color-border-input").light).toBe("#cbd5e1");
  expect(get("color-border-input").dark).toBe("#334155");
  ```
- Thêm test mới ghim bảng cool-slate & tính nhất quán Dark mode:
  ```ts
  it("Enterprise cool-slate palette and dark tonal ladder", () => {
    expect(get("color-bg").light).toBe("#f3f5f9");
    expect(get("color-text").light).toBe("#0f172a");
    expect(get("color-bg").dark).toBe("#0b0e14");
    expect(get("color-surface").dark).toBe("#131722");
    expect(get("color-surface-subtle").dark).toBe("#1a2030");
    expect(get("color-primary").dark).toBe("#8f77f0");
    expect(get("color-primary-filled").dark).toBe("#8f77f0");
    expect(get("color-focus-ring").dark).toBe("#8f77f0");
  });
  ```
- Thêm `["sidebar-accent", "sidebar-active-bg"]` (non-text ≥ 3:1) vào `graphicPairs`.

- [ ] **Step 2: Chạy test token để xác nhận đang FAIL**

Run: `pnpm --filter @adtrue/tokens test`
Expected: FAIL vì `primitive.tokens.json` và `semantic.tokens.json` vẫn giữ bảng Zinc cũ và chưa có 5 token mới.

- [ ] **Step 3: Cập nhật `primitive.tokens.json` và `semantic.tokens.json`**

- Trong `packages/tokens/tokens/primitive.tokens.json`:
  - Đổi bảng `neutral` sang cool-slate: `25: #f8fafc`, `50: #f3f5f9`, `100: #eef2f7`, `200: #e2e8f0`, `300: #cbd5e1`, `400: #94a3b8`, `500: #64748b`, `600: #526075`, `700: #334155`, `750: #242b3d`, `800: #1e2538`, `850: #1a2030`, `900: #131722`, `925: #0f172a`, `950: #0b0e14`.
  - Cập nhật `navy` thêm các bậc dark/active đục: `200: #cbd5e1`, `700: #2b2163`, `750: #261e57`, `950: #130e30` (giữ `900: #1b1440`).
- Trong `packages/tokens/tokens/semantic.tokens.json`:
  - Cập nhật toàn bộ bảng màu ngữ nghĩa theo §4.1 của spec (`bg`, `surface`, `surface-subtle`, `surface-hover`, `surface-selected`, `border`, `border-input`, `border-strong`, `focus-ring`, `text`, `text-muted`, `text-subtle`, `text-on-primary`, `link`, `primary*`, `sidebar-*`, `*-light*`, `*-filled*`, `*-on-filled`).
  - Thêm `color.sidebar-accent` (light `#a78bfa`, dark `#a78bfa`, `usage: "3px active bar and active icon tint in the sidebar"`).
  - Tinh chỉnh `shadow.xs`…`xl` theo slate (`rgb(15 23 42 / ...)`) ở Light và giữ base `rgb(0 0 0 / ...)` ở Dark (như `shadow-xs` dark: `0 1px 2px rgb(0 0 0 / 0.35), inset 0 1px 0 rgb(255 255 255 / 0.04)`).
  - Thêm `shadow.control`, `shadow.control-filled`, `shadow.focus`, `shadow.focus-danger` đúng giá trị §4.1 của spec.

- [ ] **Step 4: Build `@adtrue/tokens` và chạy lại test để xác nhận PASS**

Run: `pnpm --filter @adtrue/tokens build && pnpm --filter @adtrue/tokens test`
Expected: PASS tất cả test (bao gồm toàn bộ cặp contrast WCAG 2.1 AA sáng & tối).

---

### Task 2: Typography, chiều sâu tiếp xúc trên bề mặt & nút, Sidebar Navy (`@adtrue/css` + `<Card flat>`)

**Files:**
- Modify: `packages/css/src/base.css`
- Modify: `packages/css/src/components/page-header/page-header.css`
- Modify: `packages/css/src/components/card/card.css`
- Modify: `packages/css/src/components/card/meta.ts`
- Modify: `packages/css/src/components/stat-strip/stat-strip.css`
- Modify: `packages/css/src/components/auth-layout/auth-layout.css`
- Modify: `packages/css/src/components/button/button.css`
- Modify: `packages/css/src/components/icon-button/icon-button.css`
- Modify: `packages/css/src/components/sidebar/sidebar.css`
- Modify: `packages/react/src/components/card.tsx`
- Test: `tests/mantine/sizes.spec.ts`, `packages/css/test/browser/layout.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Consumes: `--at-shadow-xs`, `--at-shadow-sm`, `--at-shadow-control`, `--at-shadow-control-filled`, `--at-color-sidebar-accent` từ Task 1.
- Produces: modifier CSS `at-card--flat`; prop React `<Card flat?: boolean>`; contact shadow mặc định trên `.at-card`, `.at-stats`, `.at-auth__card`, `.at-btn`, `.at-icon-btn--default`; padding ngang `.at-btn` `md` = `16px`; active accent bar trên `.at-sidebar__item[aria-current="page"]`.

- [ ] **Step 1: Cập nhật và thêm test trước (TDD)**

- Trong `tests/mantine/sizes.spec.ts`:
  - Sửa test `button md` (dòng 28–31): `paddingInline: "16px"`, thêm kiểm tra `.at-btn` `shadow` bằng `--at-shadow-control` và `.at-btn--filled` `shadow` bằng `--at-shadow-control-filled`.
  - Sửa test `card` (dòng 57–70): `.at-card` mặc định có `shadow` = `--at-shadow-xs`; `.at-card--flat` có `shadow` = `"none"`; `.at-card--shadow` có `shadow` = `--at-shadow-sm` (cả khi kết hợp `--flush`); `.at-card__title` có `fontSize: "16px"`.
  - Sửa test `stat-strip` (dòng 184–189): `.at-stats` có `shadow` = `--at-shadow-xs`.
  - Thêm test trong `sidebar` (sau dòng 143): `.at-sidebar__item[aria-current="page"]` có `::before` `width: "3px"` và `backgroundColor` bằng `--at-color-sidebar-accent`.
- Trong `packages/css/test/browser/layout.spec.ts`:
  - Sửa dòng 211: `.at-auth__card` `box-shadow` bằng `await style(...)` khớp `--at-shadow-xs` (thay `"none"`).
  - Sửa dòng 221: kiểm `.at-auth__brand` dark mode bằng `--at-color-sidebar-bg` (`rgb(19, 14, 48)`).
- Trong `packages/react/test/components.test.tsx`:
  - Thêm test `Card flat renders at-card--flat` kiểm `renderToStaticMarkup(<Card flat aria-label="c">x</Card>)` chứa `class="at-card at-card--flat"` và `Card` mặc định không có `at-card--flat`.

- [ ] **Step 2: Build CSS/React hiện tại và chạy test để xác nhận FAIL**

Run: `pnpm --filter @adtrue/css build && pnpm --filter @adtrue/react test && npx playwright test tests/mantine/sizes.spec.ts packages/css/test/browser/layout.spec.ts`
Expected: FAIL ở các assertion mới/sửa (`paddingInline`, card shadow, stat-strip shadow, auth card shadow, `<Card flat>`).

- [ ] **Step 3: Triển khai CSS và `<Card flat>`**

- `packages/css/src/base.css`: `.at-root` đổi `font-feature-settings` thành `"tnum" 1, "cv02" 1, "cv03" 1, "cv04" 1, "cv11" 1;`.
- `packages/css/src/components/page-header/page-header.css`: `.at-page-header__title` đổi `letter-spacing: -0.025em;`.
- `packages/css/src/components/card/card.css` & `card/meta.ts`:
  - `.at-card`: thêm `box-shadow: var(--at-shadow-xs);`.
  - `.at-card__title`: nâng `font-size: var(--at-font-size-lg); line-height: var(--at-line-height-lg); letter-spacing: -0.015em;`.
  - `.at-card--shadow`: đổi thành `box-shadow: var(--at-shadow-sm);`.
  - Thêm `.at-card--flat { box-shadow: none; }` ở cuối file.
  - Cập nhật `card/meta.ts` thêm `"flat"` vào `modifiers` và cập nhật `summary`.
- `packages/react/src/components/card.tsx`: thêm `flat?: boolean` vào `CardProps` và `cx("at-card", flush && "at-card--flush", shadow && "at-card--shadow", flat && "at-card--flat", className)`.
- `packages/css/src/components/stat-strip/stat-strip.css`: thêm `box-shadow: var(--at-shadow-xs);` vào `.at-stats`; đổi `.at-stats__value` `letter-spacing: -0.02em;`.
- `packages/css/src/components/auth-layout/auth-layout.css`: thêm `box-shadow: var(--at-shadow-xs);` vào `.at-auth__card` (cập nhật comment dòng 104).
- `packages/css/src/components/button/button.css` & `icon-button/icon-button.css`:
  - `.at-btn`: đổi padding ngang mặc định thành `0 var(--at-space-4)` (`--xs`: `space-3`, `--sm`: `space-3`, `--lg`: `space-5`, `--xl`: `space-6`), thêm `box-shadow: var(--at-shadow-control);`.
  - `.at-btn--filled` & `.at-icon-btn--filled`: `box-shadow: var(--at-shadow-control-filled);`.
  - `.at-btn--light` & `.at-icon-btn--light`: `border-color: color-mix(in srgb, var(--at-tone-light-text) 20%, transparent); box-shadow: none;` (giữ `--at-btn-border: color-mix(...)`).
  - `.at-btn--subtle`, `.at-btn--outline`, `.at-btn:disabled`, `.at-icon-btn--subtle`, `.at-icon-btn--outline`, `.at-icon-btn:disabled`: `box-shadow: none;`.
  - `.at-icon-btn--default`: `box-shadow: var(--at-shadow-control);`.
- `packages/css/src/components/sidebar/sidebar.css`:
  - `.at-sidebar`: thêm `border-right: 1px solid color-mix(in srgb, var(--at-color-sidebar-active-bg) 70%, transparent);`.
  - `.at-sidebar__item[aria-current="page"]`: thêm `position: relative; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--at-color-sidebar-accent) 26%, transparent);`, `::before` thanh nhấn `3px` màu `var(--at-color-sidebar-accent)`, và `.at-sidebar__item[aria-current="page"] .at-icon { color: var(--at-color-sidebar-accent); }`.

- [ ] **Step 4: Build và chạy kiểm tra lại để xác nhận PASS**

Run: `pnpm --filter @adtrue/css build && pnpm --filter @adtrue/react build && pnpm --filter @adtrue/react test && npx playwright test tests/mantine/sizes.spec.ts packages/css/test/browser/layout.spec.ts tests/coexist/tabler.spec.ts`
Expected: PASS tất cả test (kể cả tương thích Tabler/Bootstrap).

---

### Task 3: Soft halo focus cho họ ô nhập liệu & viền tint 1px cho biến thể `light` (`@adtrue/css`)

**Files:**
- Modify: `packages/css/src/components/input/input.css`
- Modify: `packages/css/src/components/textarea/textarea.css`
- Modify: `packages/css/src/components/select/select.css`
- Modify: `packages/css/src/components/search/search.css`
- Modify: `packages/css/src/components/multi-select/multi-select.css`
- Modify: `packages/css/src/components/tags-input/tags-input.css`
- Modify: `packages/css/src/components/composer/composer.css`
- Modify: `packages/css/src/components/date-range-picker/date-range-picker.css`
- Modify: `packages/css/src/components/badge/badge.css`
- Modify: `packages/css/src/components/alert/alert.css`
- Modify: `packages/css/src/components/chip/chip.css`
- Test: `packages/css/test/browser/inputs.spec.ts`, `tests/mantine/sizes.spec.ts`

**Interfaces:**
- Consumes: `--at-shadow-focus`, `--at-shadow-focus-danger`, `--at-tone-light-text` từ Task 1.
- Giữ nguyên: `.at-notification` viền `var(--at-color-border)`; các nút action nhỏ trong input (`.at-input__action`, `.at-search__clear`, `.at-password-input__toggle`) vẫn dùng `:focus-visible { outline: 2px solid var(--at-color-focus-ring); }`.

- [ ] **Step 1: Cập nhật và thêm test trước (TDD)**

- Trong `packages/css/test/browser/inputs.spec.ts`:
  - Sửa dòng 42 resting border: `expect(resting, c).toBe("rgb(203, 213, 225)");`.
  - Thêm test `focusing text inputs shows --at-shadow-focus halo (and danger halo when invalid)`:
    - Focus `.at-input`, `.at-textarea`, `.at-select__control` → kiểm `boxShadow` = `--at-shadow-focus`, `borderTopColor` = `--at-color-primary`, `outlineStyle` = `"solid"`, `outlineColor` = `"rgba(0, 0, 0, 0)"`.
    - Focus `.at-input[aria-invalid="true"]` → kiểm `boxShadow` = `--at-shadow-focus-danger`, `borderTopColor` = `--at-color-danger`.
- Trong `tests/mantine/sizes.spec.ts`:
  - Thêm test `badge light has 1px tinted border, stays single-line, and truncates longtext at 360px`:
    - `.at-badge` có `borderTopWidth: "1px"`, `borderTopColor` khác `"rgba(0, 0, 0, 0)"`, `whiteSpace: "nowrap"`.
    - Khi đặt `<span class="at-badge">Rất nhiều chữ dài liên tục không khoảng trắng...</span>` trong vùng rộng `360px`, `scrollWidth <= 360` và chiều cao badge giữ đúng 1 dòng (`<= 24px`).
  - Thêm test `alert light and chip--light have 1px tinted border; notification keeps neutral border`:
    - Kiểm `.at-alert` và `.at-chip--light input:checked + .at-chip__label` có `borderTopColor` khác `"rgba(0, 0, 0, 0)"`; `.at-notification` giữ `borderTopColor` = `--at-color-border`.

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `npx playwright test packages/css/test/browser/inputs.spec.ts tests/mantine/sizes.spec.ts`
Expected: FAIL vì input đang dùng `outline` cứng, `border-input` đổi màu, và badge/alert/chip chưa có viền tint 1px.

- [ ] **Step 3: Cập nhật CSS cho 8 file input focus và 3 file light tint**

- Áp dụng cho các selector input-control: `.at-input:focus`, `.at-textarea:focus`, `.at-select__control:focus`, `.at-search__input:focus`, `.at-multiselect__native:focus`, `.at-multiselect__control:focus-within`, `.at-tags-input__control:focus-within`, `.at-composer:focus-within`, `.at-daterange[data-state="ready"]:focus-within::before`:
  ```css
  border-color: var(--at-color-primary);
  box-shadow: var(--at-shadow-focus);
  outline: 2px solid transparent;
  outline-offset: 0;
  ```
  Và trạng thái lỗi khi focus (cho `input`, `textarea`, `select`, `composer`, `multi-select`, `tags-input`):
  ```css
  border-color: var(--at-color-danger);
  box-shadow: var(--at-shadow-focus-danger);
  ```
- `badge.css`: đặt `--at-badge-border: color-mix(in srgb, var(--at-tone-light-text) 22%, transparent);` cho mặc định (`light`), đặt lại `--at-badge-border: transparent;` trong `.at-badge--filled`; đổi text wrapping từ `overflow-wrap: anywhere` sang `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` trên `.at-badge` (đặt `display: inline-block` hoặc bọc nội dung/đặt `line-height: 20px` sao cho vừa inline-flex có icon vẫn giữ `height <= 24px` và ellipsis hoạt động chuẩn không làm tràn 360px).
- `alert.css`: đặt `--at-alert-border: color-mix(in srgb, var(--at-tone-light-text) 22%, transparent);` mặc định, đặt lại `--at-alert-border: transparent;` trong `.at-alert--filled`.
- `chip.css`: đặt `--at-chip-on-border: color-mix(in srgb, var(--at-tone-light-text) 22%, transparent);` trong `.at-chip--light`.

- [ ] **Step 4: Build `@adtrue/css` và chạy toàn bộ browser tests của CSS**

Run: `pnpm --filter @adtrue/css build && npx playwright test packages/css/test/browser/ tests/mantine/sizes.spec.ts`
Expected: PASS tất cả test (bao gồm `no-js-forms.spec.ts`, `inputs.spec.ts`, `sizes.spec.ts`).

---

### Task 4: Data Table, Topbar (breadcrumb + `⌘K` search), Chart grid & React API (`@adtrue/css` + `@adtrue/react` + `meta.ts`)

**Files:**
- Modify: `packages/css/src/components/table/table.css`
- Modify: `packages/css/src/components/table/meta.ts`
- Modify: `packages/css/src/components/topbar/topbar.css`
- Modify: `packages/css/src/components/topbar/meta.ts`
- Modify: `packages/css/src/components/chart/chart.css`
- Modify: `packages/css/src/components/chart/meta.ts`
- Modify: `packages/css/src/components/card/card.css`
- Modify: `packages/react/src/components/table.tsx`
- Modify: `packages/react/src/components/topbar.tsx`
- Modify: `packages/react/src/components/command-palette.tsx`
- Modify: `packages/react/src/index.ts`
- Test: `tests/mantine/sizes.spec.ts`, `packages/react/test/components.test.tsx`, `packages/css/test/registry.test.ts`

**Interfaces:**
- Produces CSS + `meta.ts` elements:
  - `table`: `at-table__sub` (element `"sub"`)
  - `topbar`: `at-topbar__crumb`, `at-topbar__sep`, `at-topbar__current`, `at-topbar__search` (elements `"crumb"`, `"sep"`, `"current"`, `"search"`, `"search-label"`)
  - `chart`: `at-chart__grid` (element `"grid"`)
- Produces React exports (`packages/react/src/index.ts`):
  - `TableSub` (`part("at-table__sub", "span", "TableSub")`)
  - `TopbarCrumb` (`part("at-topbar__crumb", "span", "TopbarCrumb")`), `TopbarSep` (`part("at-topbar__sep", "span", "TopbarSep")`), `TopbarCurrent` (`part("at-topbar__current", "span", "TopbarCurrent")`), `TopbarSearch` (`TopbarSearchProps` với `href`, `target`, `label`, `shortcut`)
  - `CommandPalette`: thêm optional `hideTrigger?: boolean` (mặc định `false` để tương thích 100% với caller cũ, khi `true` chỉ render `<dialog class="at-command">` để gắn kèm `TopbarSearch`).

- [ ] **Step 1: Viết test trước (TDD)**

- Trong `tests/mantine/sizes.spec.ts`:
  - Thêm test `table: standalone has --at-shadow-xs; inside flush card has no shadow and no double border; uppercase header; record link un-underlined until hover`:
    - `.at-table` đứng riêng có `shadow` = `--at-shadow-xs`.
    - `.at-card--flush > .at-table` có `shadow: "none"`, `borderTopWidth: "0px"`.
    - `.at-table thead th` có `fontSize: "12px"`, `textTransform: "uppercase"`.
    - Link `.at-table td a` (không thuộc `.at-table__actions`) có `textDecorationLine: "none"`, `color` bằng `--at-color-text`, và khi `:hover` đổi sang `textDecorationLine: "underline"` + `--at-color-link`.
  - Thêm test `topbar search collapses to icon at 360px without horizontal overflow`:
    - Render `.at-topbar` với `.at-topbar__crumb`, `.at-topbar__search` (gồm `.at-topbar__search-label` và `<kbd class="at-kbd">⌘K</kbd>`), và `.at-avatar--sm` ở `360px` → `.at-topbar` height vẫn `56px`, `.at-topbar__search-label` và `.at-kbd` `display: "none"`, `scrollWidth <= 360`.
  - Thêm test `chart title is 16px and .at-chart__grid uses border stroke`:
    - `.at-chart__title` `fontSize: "16px"`; `<line class="at-chart__grid">` có `stroke` = `--at-color-border` và `strokeDasharray` = `"3px, 3px"` (hoặc `"3, 3"`).
- Trong `packages/react/test/components.test.tsx`:
  - Thêm test cho `TableSub`, `TopbarCrumb`, `TopbarSep`, `TopbarCurrent`, `TopbarSearch` và `<CommandPalette hideTrigger ... />` (đảm bảo render đúng `at-*` classes và không sinh trigger thừa khi `hideTrigger` bật).

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `pnpm --filter @adtrue/react test && npx playwright test tests/mantine/sizes.spec.ts`
Expected: FAIL vì chưa có rule/class/component mới.

- [ ] **Step 3: Triển khai CSS, `meta.ts` và React components**

- `packages/css/src/components/table/table.css` & `table/meta.ts`:
  - `.at-table`: thêm `box-shadow: var(--at-shadow-xs);`.
  - `.at-table th`: `font-size: var(--at-font-size-xs); text-transform: uppercase; letter-spacing: 0.035em;`.
  - `.at-table td:not(.at-table__actions) a:not([class])`: `color: var(--at-color-text); font-weight: var(--at-font-weight-medium); text-decoration: none;`, hover chuyển `color: var(--at-color-link); text-decoration: underline;`.
  - `.at-table td.at-table__actions a:not([class])`: `color: var(--at-color-link); text-decoration: none;`, hover `text-decoration: underline;`.
  - Thêm `.at-table__sub { display: block; color: var(--at-color-text-muted); font-size: var(--at-font-size-xs); font-weight: var(--at-font-weight-regular); }`.
  - `table/meta.ts`: thêm `"sub"` vào `elements`.
- `packages/css/src/components/card/card.css`: trong rule `.at-card--flush ... > .at-table` (dòng 69–75), bổ sung `box-shadow: none;`.
- `packages/css/src/components/topbar/topbar.css` & `topbar/meta.ts`:
  - Thêm `.at-topbar__crumb` (flex row, `min-width: 0`, `gap: var(--at-space-2)`, `color: var(--at-color-text-muted)`, `font-size: var(--at-font-size-sm)`), `.at-topbar__sep` (`opacity: 0.5`), `.at-topbar__current` (`min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--at-color-text); font-weight: var(--at-font-weight-medium);`).
  - Thêm `.at-topbar__search` (`display: inline-flex; align-items: center; gap: var(--at-space-2); height: var(--at-size-control-sm); padding: 0 var(--at-space-2) 0 var(--at-space-3); border: 1px solid var(--at-color-border); border-radius: var(--at-radius-md); background-color: var(--at-color-bg); color: var(--at-color-text-muted); font-size: var(--at-font-size-xs); text-decoration: none;`, hover đổi `border-color: var(--at-color-border-input); color: var(--at-color-text);`, focus-visible `outline: 2px solid var(--at-color-focus-ring); outline-offset: 2px;`).
  - `@media (max-width: 599px)`: ẩn `.at-topbar__search-label` và `.at-topbar__search .at-kbd`, thu padding `.at-topbar__search` thành vuông `32×32px` (và `44×44px` khi `pointer: coarse`).
  - `topbar/meta.ts`: thêm `"crumb"`, `"sep"`, `"current"`, `"search"`, `"search-label"` vào `elements`, và thêm `.at-topbar__search` cần `aria-label` (hoặc có chữ ẩn/hiển thị rõ) vào ghi chú a11y.
- `packages/css/src/components/chart/chart.css` & `chart/meta.ts`:
  - `.at-chart__title`: nâng `font-size: var(--at-font-size-lg); line-height: var(--at-line-height-lg); letter-spacing: -0.015em;`.
  - Thêm `.at-chart__grid { stroke: var(--at-color-border); stroke-width: 1; stroke-dasharray: 3 3; }` và `.at-chart__axis { font-feature-settings: "tnum" 1; }`.
  - `chart/meta.ts`: thêm `"grid"` vào `elements`.
- `packages/react/src/components/{table.tsx,topbar.tsx,command-palette.tsx}` & `packages/react/src/index.ts`:
  - Xuất `TableSub`, `TopbarCrumb`, `TopbarSep`, `TopbarCurrent`, `TopbarSearch` và prop `hideTrigger?: boolean` trên `CommandPalette`.

- [ ] **Step 4: Build và chạy toàn bộ test liên quan + lint**

Run: `pnpm --filter @adtrue/css build && pnpm --filter @adtrue/css test && pnpm --filter @adtrue/react build && pnpm --filter @adtrue/react test && npx playwright test tests/mantine/sizes.spec.ts && pnpm --filter @adtrue/lint build && pnpm lint:ui`
Expected: PASS toàn bộ, `pnpm lint:ui` không báo lỗi `AT-CLASS-01` hay `AT-ARIA-01`.

---

### Task 5: Đồng bộ 13 màn demo app-shell HTML & Next.js (`apps/demo-html` & `apps/demo-next`)

**Files:**
- Modify: 13 file app-shell trong `apps/demo-html/screens/` (`dashboard.html`, `list.html`, `detail.html`, `form.html`, `settings.html`, `report.html`, `media.html`, `empty.html`, `error-403.html`, `error-404.html`, `error-500.html`, `assistant.html`, `assistant-panel.html`)
- Modify: `apps/demo-next/app/screens/_ui/shell.tsx`, `apps/demo-next/app/screens/_ui/dashboard.tsx`, `apps/demo-next/app/screens/_ui/bars.tsx`, `apps/demo-next/app/screens/report/page.tsx`, và các page app-shell trong `apps/demo-next/app/screens/*/page.tsx` truyền prop `crumb` cho `DemoShell`
- Test: `tests/screens.spec.ts`, `tests/screens.parity.spec.ts`

**Interfaces:**
- Consumes: `at-card--flush`, `at-topbar__crumb`, `at-topbar__sep`, `at-topbar__current`, `at-topbar__search`, `at-avatar--sm`, `at-chart__grid`, `at-command` + `data-at-command-open="at-cmd"` từ Task 2 & Task 4.

- [ ] **Step 1: Cập nhật test kiểm tra màn demo (`tests/screens.spec.ts`)**

- Trong test `dashboard follows mockup E` (dòng 50–57): thêm assertion xác nhận card chứa bảng dùng `.at-card--flush` (không viền kép).
- Thêm test `demo topbar search opens command palette with JS and stays within 360px`:
  - Trên `dashboard.html` ở `1280px` với JS bật: click `.at-topbar__search` mở `<dialog class="at-command" id="at-cmd">` (`open` attribute), nhấn `Escape` đóng lại.
  - Trên `dashboard.html` khi không JS: `.at-topbar__search` có `href="list.html"`.

- [ ] **Step 2: Chạy test demo để xác nhận FAIL**

Run: `npx playwright test tests/screens.spec.ts`
Expected: FAIL vì màn demo chưa có `at-card--flush` và `.at-topbar__search` / `#at-cmd`.

- [ ] **Step 3: Cập nhật đồng bộ `apps/demo-html` và `apps/demo-next`**

- `apps/demo-next/app/screens/_ui/shell.tsx`:
  - `DemoShell` nhận thêm prop `crumb: string` (tên trang hiện tại trên breadcrumb).
  - Trong `<Topbar>`: dùng `<TopbarCrumb><TopbarTitle>Công ty ATT Việt Nam</TopbarTitle><TopbarSep aria-hidden="true">/</TopbarSep><TopbarCurrent>{crumb}</TopbarCurrent></TopbarCrumb>`, `<TopbarSpacer />`, `<TopbarSearch href="list" target="at-cmd" label="Tìm nhanh" shortcut="⌘K" />`, `<TopbarAction href="assistant" label="Trợ lý AI" icon="robot" />`, và `<a className="at-topbar__action" href="login" aria-label="Tài khoản"><Avatar size="sm" aria-hidden="true">DK</Avatar></a>`.
  - Truyền sẵn `<CommandPalette id="at-cmd" searchHref="list" triggerLabel="Tìm nhanh" hideTrigger items={[...]} />` vào cuối shell (hoặc sau `<AppShell>`), khớp 100% markup với HTML.
- Cập nhật đồng bộ phần `<header class="at-topbar">` và `<dialog class="at-command" id="at-cmd" ...>` trong 13 màn app-shell của `apps/demo-html/screens/*.html` (giữ `href="list.html"` và `href="login.html"` cho đường dẫn tĩnh; giữ nguyên 2 màn `login.html` và `login-id.html` không có topbar).
- Cập nhật `DashboardContent` (`apps/demo-next/app/screens/_ui/dashboard.tsx`), `report/page.tsx` và các file HTML tương ứng (`dashboard.html`, `assistant-panel.html`, `report.html`): card chứa bảng thêm class `at-card--flush` (React `<Card flush>`).
- Cập nhật `DemoBars` (`apps/demo-next/app/screens/_ui/bars.tsx`) và các biểu đồ SVG trong `dashboard.html`, `assistant-panel.html`, `report.html`: thêm 4 đường lưới ngang `.at-chart__grid` và nhãn trục Y (`0`, `500`, `1.000`, `1.500`), bo góc cột `rx="4"`.

- [ ] **Step 4: Build `demo-next` và chạy kiểm parity + axe + responsive + lint**

Run: `pnpm --filter demo-next build && npx playwright test tests/screens.spec.ts tests/screens.parity.spec.ts tests/demo-next.spec.ts && pnpm lint:ui`
Expected: PASS hoàn toàn (DOM + pixel HTML vs Next khớp, 0 lỗi axe, 0 cuộn ngang ở 360px và 1280px, 0 lỗi lint).

---

### Task 6: Quy tắc, Tài liệu, `ai/`, Visual Snapshots & `pnpm check`

**Files:**
- Modify: `AGENTS.md`
- Modify: `docs/superpowers/specs/2026-12-01-card-flat-design.md`
- Modify: `docs/superpowers/specs/2026-12-07-enterprise-polish-design.md`
- Modify: `guides/foundations/principles/vi.md`
- Modify: `guides/foundations/principles/en.md`
- Modify: `packages/lint/src/migrate-map.json`
- Modify: `packages/lint/src/rules.ts`
- Regenerate: `ai/` (qua `pnpm ai`), `tests/visual/__screenshots__/` (qua `--update-snapshots`)

- [ ] **Step 1: Lưu bản sao ảnh "trước" (5 màn chính Light & Dark) vào thư mục scratch để đối chiếu trước/sau**

Chép `screen-{dashboard,list,form,detail,report}-{light,dark}-1280.png` từ `tests/visual/__screenshots__/` vào thư mục scratch của phiên trước khi chạy `--update-snapshots`.

- [ ] **Step 2: Cập nhật quy tắc, docs và linter notes**

- `AGENTS.md`: đổi giá trị chốt nền `~#f3f5f9`, viền `~#e2e8f0`, ghi rõ card/stat-strip/table đứng riêng dùng contact shadow siêu mảnh `--at-shadow-xs` (`at-card--flat` để tắt), mô tả phong cách là "Mantine scale + Enterprise craft lấy cảm hứng Stripe Sail & Shopify Polaris".
- `docs/superpowers/specs/2026-12-01-card-flat-design.md`: thêm ghi chú đầu tài liệu là đã được thay thế một phần bởi `2026-12-07-enterprise-polish-design.md`.
- `docs/superpowers/specs/2026-12-07-enterprise-polish-design.md`: đổi Trạng thái thành **Đã duyệt**.
- `guides/foundations/principles/{vi,en}.md`: cập nhật đoạn "Bề mặt phẳng" / "Flat surfaces" cho khớp quy tắc mới (contact shadow `--at-shadow-xs`, `at-card--flat` khi cần phẳng, giữ đồng bộ khoá mục và thứ tự ví dụ giữa `vi.md` và `en.md`).
- `packages/lint/src/migrate-map.json` và `packages/lint/src/rules.ts`: cập nhật ghi chú `"cards are flat"` sang contact shadow `--at-shadow-xs` (`at-card--flat` opt-out, overlays `--at-shadow-md` trở lên).

- [ ] **Step 3: Build toàn bộ monorepo (gồm `pnpm ai` và Astro docs)**

Run: `pnpm build`
Expected: PASS, thư mục `ai/` và `apps/docs/dist/` build sạch, các file test guide song ngữ (`apps/docs/test/`) khớp khoá mục.

- [ ] **Step 4: Cập nhật visual snapshots**

Run: `npx playwright test tests/visual --update-snapshots`
Expected: PASS và sinh đủ bộ ảnh mới trong `tests/visual/__screenshots__/`.

- [ ] **Step 5: Chạy full gate `pnpm check`**

Run: `pnpm check`
Expected: `pnpm build && pnpm test && playwright test && pnpm lint:ui` đều PASS 100%, không lỗi axe, không lỗi parity, không lỗi lint. Giữ nguyên trạng thái working tree sạch đẹp theo yêu cầu, **không commit/push**.
