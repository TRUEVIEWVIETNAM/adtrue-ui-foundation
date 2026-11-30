# M1 (Token, tài liệu cho AI, khung docs): kế hoạch triển khai

> **Cho agent thực thi:** BẮT BUỘC dùng sub-skill superpowers:subagent-driven-development (khuyến nghị) hoặc superpowers:executing-plans để làm theo kế hoạch này từng task. Các bước dùng checkbox (`- [ ]`) để theo dõi.

**Mục tiêu:** Dựng monorepo `adtrue-ui-foundation`. Chặng này có token sáng/tối sinh ra CSS, Tailwind v4, JSON, TS; font và icon tự host; khung `adtrue-ui check` với các quy tắc màu, chữ, khoảng cách; bộ file `ai/` sinh tự động; và trang docs Astro Starlight song ngữ hiển thị đủ token.

**Kiến trúc:**
- Token viết bằng JSON theo chuẩn W3C Design Tokens (DTCG). Một script TypeScript đọc, kiểm, phân giải alias rồi xuất ra 4 định dạng.
- Quy tắc của linter được định nghĩa một lần trong `@adtrue/lint`. Chính định nghĩa đó vừa dùng để kiểm code, vừa sinh ra `ai/rules.md`.
- Trang docs đọc `tokens.json` và thư mục `ai/` đã build sẵn, không chép lại giá trị nào.

**Công nghệ:**
- Node 22, pnpm 9 (workspaces, qua corepack), TypeScript 5, Vitest
- `culori` (màu và tương phản), `postcss` (đọc CSS khi lint)
- `@fontsource-variable/inter`, `@material-symbols/svg-400`
- Astro 5 + Starlight, Playwright + `@axe-core/playwright`

**Spec:** `docs/superpowers/specs/2026-11-30-adtrue-ui-foundation-design.md` (đã duyệt 30/11/2026). Kế hoạch này chỉ phủ **M1** trong §10. Mỗi chặng M2 đến M5 sẽ có kế hoạch riêng, viết khi chặng trước xong.

## Quyết định thay builder (theo §11 của spec)

- **Monorepo:** chỉ dùng pnpm workspaces và script `pnpm -r`. **Không dùng Turborepo** ở M1 (YAGNI), có thể thêm khi build chậm.
- **Build token:** script TypeScript tự viết (`packages/tokens/src/build.ts`), không dùng Style Dictionary. Cần xuất light/dark trong cùng một biến và một khối `@theme` cho Tailwind, mà hai thứ đó Style Dictionary phải viết plugin mới làm được.
- **Icon:** Material Symbols **Outlined**, weight 400, không fill. Nét mảnh của bản này hợp với Inter và hướng "tiết chế" đã duyệt.
- **Logo:** dùng file ảnh `logo.png` (lấy từ `ATT-MCP/services/mcp-hub/internal/hubweb/static/logo.png`). Vì vậy **không đóng gói font Montserrat**. Spec chỉ cho Montserrat xuất hiện trong logo, mà logo đã là ảnh. Khi có SVG gốc từ thiết kế thì thay vào.
- **Breakpoint:** `sm` 600, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1440 (px). Các mốc này trùng với các cỡ phải kiểm trong spec §3.
- **Stylelint/ESLint config** và **Changesets** để sang M2 và M5. M1 chỉ có CLI `adtrue-ui check`.

## Ràng buộc chung

- Mọi biến CSS có tiền tố `--at-`. Mọi class có tiền tố `at-`.
- Token và reset nằm trong `@layer at.tokens` / `at.reset`. Chế độ tối theo `prefers-color-scheme`, và ép được bằng `data-theme="light|dark"` trên `<html>`.
- Không tải tài nguyên ngoài lúc chạy. Trong mọi file thuộc `packages/*/dist` và trang docs đã build, **không được có** `http://` hay `https://` trong `url(...)`, `@import`, `src=` hay `href=` của font hoặc icon.
- Font giao diện: `Inter` (biến thiên, có subset `vietnamese`, `latin`, `latin-ext`), bật `font-feature-settings: "tnum"` cho số. Chuỗi font dự phòng phải có font Nhật của hệ thống: `"Hiragino Sans", "Yu Gothic", "Noto Sans JP"`.
- Giá trị đã chốt: `primary` = `#5b3cc4`, navy thanh bên = `#1b1440`, nền trang khoảng `#fafafa`, bề mặt `#fff`, viền khoảng `#e4e4e7`, bo góc 6 / 8 / 12px. Thang khoảng cách là bội của 4px. Chữ thân 14px, chữ bảng 13px, tiêu đề trang 20 đến 24px.
- Không đổ bóng ở trạng thái tĩnh. Bóng chỉ dùng cho lớp nổi (menu, hộp thoại). Gradient chỉ dùng cho logo.
- Mọi cặp chữ/nền được khai báo phải đạt WCAG AA: ≥ 4.5:1 cho chữ thường, ≥ 3:1 cho viền focus và thành phần đồ hoạ.
- File trong `ai/` viết tiếng Anh. Trang docs: tiếng Việt ở `/`, tiếng Anh ở `/en/`.
- Giấy phép đóng. Mọi trang docs có chân trang `© <năm> ATT Việt Nam. Bảo lưu mọi quyền.` (bản tiếng Anh: `© <year> ATT Vietnam. All rights reserved.`). Mọi `package.json` có `"private": true` và `"license": "UNLICENSED"`.
- **Không commit** khi PO chưa yêu cầu. Bước "Commit" trong mỗi task chỉ được làm khi PO đã cho phép commit. Nếu chưa, bỏ qua bước đó và ghi vào báo cáo.

## Chỗ cần soi kỹ khi review

1. **Chế độ tối khi trang chủ nhà ép sáng:** máy để tối nhưng `<html data-theme="light">` thì phải ra màu sáng. Test nằm ở Task 3.
2. **Tiếng Việt chồng dấu** (`Ữ`, `Ặ`, `ỹ`) bị cắt ở chữ 13px trong bảng: line-height token của cỡ `sm` phải ≥ 1.4. Test nằm ở Task 2.
3. **Linter bắt nhầm:** `#` trong URL hay anchor (`href="#top"`), mã hex nằm trong comment, `var(--at-…)` có fallback hex. Fallback hex vẫn là lỗi; anchor và comment thì không. Test nằm ở Task 6.
4. **Alias vòng tròn hoặc alias trỏ tới token không có** trong JSON nguồn: build phải dừng và báo đúng đường dẫn token. Test nằm ở Task 1.
5. **Đổi base URL của docs** (host dưới đường dẫn con như `/ui/`): link tới `llms.txt` và các trang token không được vỡ. Test nằm ở Task 8.

---

### Task 1: Dựng monorepo, định dạng nguồn token và bộ phân giải

**Files:**
- Tạo: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `vitest.workspace.ts`, `.nvmrc` (`22`), `.gitignore` (thêm `dist/`, `node_modules/`, `.astro/`, `test-results/`)
- Tạo: `AGENTS.md` và `CLAUDE.md` (chứa `@AGENTS.md`) cho chính repo này. Nội dung lấy từ phần "Ràng buộc chung" ở trên, cộng thêm: "trả lời và viết docs cho người bằng tiếng Việt; file `ai/` bằng tiếng Anh; không commit khi chưa được yêu cầu"
- Tạo: `packages/tokens/package.json` (`@adtrue/tokens`), `packages/tokens/src/types.ts`, `packages/tokens/src/load.ts`
- Test: `packages/tokens/test/load.test.ts`, kèm fixture trong `packages/tokens/test/fixtures/`

**Giao diện:**
- Tạo ra:
  - `type TokenType = "color" | "dimension" | "fontFamily" | "fontWeight" | "number" | "duration" | "cubicBezier" | "shadow"`
  - `interface ResolvedToken { path: string[]; name: string; type: TokenType; light: string; dark: string; description?: string; usage?: string; avoid?: string; tier: "primitive" | "semantic" | "component" }`. Trong đó `name` là các phần của `path` nối bằng `-`, ví dụ `color-text-muted`.
  - `function loadTokens(dir: string): ResolvedToken[]`

**Định dạng nguồn:**
- Mỗi file `*.tokens.json` theo chuẩn DTCG: `$value`, `$type`, `$description`.
- Giá trị tối nằm ở `$extensions["at"].dark`.
- Gợi ý dùng / tránh nằm ở `$extensions["at"].usage` và `$extensions["at"].avoid`.
- Alias viết dạng `{color.violet.600}`.
- Tầng của token suy ra từ khoá cấp đầu của file: `primitive`, `semantic`, `component`. Ví dụ `{"semantic": {"color": {"text": {...}}}}`. `path` không chứa khoá tầng.

- [ ] **Bước 1: Dựng workspace.** `package.json` ở gốc có `"packageManager": "pnpm@9.15.0"`, `"private": true` và các script `build` = `pnpm -r build`, `test` = `vitest run`, `check` = `pnpm build && pnpm test`. Chạy `corepack enable && pnpm install`. Kết quả mong đợi: cài xong, không lỗi.

- [ ] **Bước 2: Viết test (phải đỏ)** trong `load.test.ts`:
  - `"resolves alias to primitive value"`: fixture `semantic.color.primary = {color.violet.600}`, `violet.600 = #5b3cc4` → `light === "#5b3cc4"`.
  - `"semantic token without dark falls back to light only for non-color types"`: token màu ngữ nghĩa mà thiếu `dark` thì `loadTokens` ném lỗi có chứa chuỗi `semantic.color.text: missing dark value`. Token `dimension` thiếu `dark` thì `dark === light`.
  - `"dark alias resolves too"`: `dark: "{color.violet.400}"` → ra hex của `violet.400`.
  - `"throws on unknown alias with path"`: thông báo lỗi chứa `semantic.color.bg` và `{color.nope.1}`.
  - `"throws on circular alias"`: `a → b → a`, thông báo lỗi chứa `circular`.
  - `"semantic color requires usage"`: token màu ngữ nghĩa thiếu `usage` → ném lỗi chứa `missing usage`.

- [ ] **Bước 3: Chạy test.** Lệnh: `pnpm vitest run packages/tokens/test/load.test.ts`. Kết quả mong đợi: FAIL (chưa có `loadTokens`).

- [ ] **Bước 4: Cài đặt `loadTokens(dir)`** trong `load.ts`. Đọc mọi `*.tokens.json` trong `dir`, gộp lại thành cây, đi theo chiều sâu để phân giải alias (giữ một tập "đang đi qua" để phát hiện vòng tròn). Kết quả sắp theo `name`.

- [ ] **Bước 5: Chạy lại test.** Kết quả mong đợi: PASS hết.

- [ ] **Bước 6: Commit** (chỉ khi PO đã cho phép): `chore: scaffold monorepo and token loader`.

---

### Task 2: Giá trị token sáng/tối của AdTRUE và kiểm tương phản

**Files:**
- Tạo: `packages/tokens/tokens/primitive.tokens.json`, `packages/tokens/tokens/semantic.tokens.json`
- Tạo: `packages/tokens/src/contrast.ts`
- Test: `packages/tokens/test/values.test.ts`

**Giao diện:**
- Dùng lại: `loadTokens` (Task 1).
- Tạo ra:
  - `function contrastRatio(fg: string, bg: string): number` (dùng `culori`, `wcagContrast`)
  - **Tên token ngữ nghĩa cố định.** Mọi task sau và M2 đều dùng đúng các tên này:

| Nhóm | Tên (`name`) |
|---|---|
| Nền / bề mặt | `color-bg`, `color-surface`, `color-surface-subtle`, `color-surface-hover`, `color-surface-selected` |
| Viền | `color-border`, `color-border-strong`, `color-focus-ring` |
| Chữ | `color-text`, `color-text-muted`, `color-text-subtle`, `color-text-on-primary`, `color-link` |
| Thương hiệu | `color-primary`, `color-primary-hover`, `color-primary-active`, `color-primary-subtle` |
| Thanh bên | `color-sidebar-bg`, `color-sidebar-text`, `color-sidebar-text-muted`, `color-sidebar-active-bg`, `color-sidebar-active-text` |
| Trạng thái (× `success`, `warning`, `danger`, `info`) | `color-<s>`, `color-<s>-subtle`, `color-<s>-text` |
| Biểu đồ | `color-chart-1` … `color-chart-8` |
| Chữ | `font-sans`, `font-mono`; `font-size-xs` 12 / `sm` 13 / `md` 14 / `lg` 16 / `xl` 20 / `2xl` 24 / `3xl` 30 (px); `line-height-<cùng các cỡ>`; `font-weight-regular` 400 / `medium` 500 / `semibold` 600 / `bold` 700 |
| Khoảng cách | `space-0` 0, `space-1` 4, `space-2` 8, `space-3` 12, `space-4` 16, `space-5` 20, `space-6` 24, `space-8` 32, `space-10` 40, `space-12` 48, `space-16` 64 (px) |
| Bo góc | `radius-sm` 6, `radius-md` 8, `radius-lg` 12, `radius-full` 9999 (px) |
| Bóng | `shadow-overlay`, `shadow-dialog` |
| Chuyển động | `duration-fast` 120ms, `duration-normal` 200ms, `easing-standard` |
| Breakpoint | `breakpoint-sm` 600 … `breakpoint-2xl` 1440 (px) |
| Lớp | `z-dropdown` 1000, `z-sticky` 1100, `z-overlay` 1300, `z-toast` 1400 |

Thang gốc gồm `color.violet.25…950`, `color.neutral.25…950`, `color.navy.{700,800,900}`, `color.green|amber|red|blue.{50,100,500,600,700,900}`. Builder tự sinh các giá trị, nhưng phải khớp những điểm đã chốt:
- `violet.600 = #5b3cc4` và `navy.900 = #1b1440`.
- Ở chế độ sáng, `color-primary` dùng `violet.600`.
- `color-bg` (sáng) khoảng `#fafafa`, `color-surface` (sáng) là `#ffffff`, `color-border` (sáng) khoảng `#e4e4e7`.

- [ ] **Bước 1: Viết test (phải đỏ)** trong `values.test.ts`:
  - `"pinned values"`: `color-primary.light === "#5b3cc4"`, `color-sidebar-bg.light === "#1b1440"`, `color-surface.light === "#ffffff"`, `radius-sm === "6px"`, `radius-md === "8px"`, `radius-lg === "12px"`, `font-size-md === "14px"`, `font-size-sm === "13px"`.
  - `"all semantic names exist"`: so với danh sách cố định ở trên (viết thành mảng hằng trong test).
  - `"AA text contrast"`: với mỗi chế độ (`light`, `dark`), mỗi cặp sau phải ≥ 4.5:
    - `text` / `bg`, `text` / `surface`, `text-muted` / `surface`, `link` / `surface`
    - `text-on-primary` / `primary`, `text-on-primary` / `primary-hover`
    - `<s>-text` / `<s>-subtle` (cho mọi `s`)
    - `sidebar-text` / `sidebar-bg`, `sidebar-active-text` / `sidebar-active-bg`
  - `"AA non-text contrast"`: `focus-ring` / `surface` ≥ 3 và `border-strong` / `surface` ≥ 3 ở cả hai chế độ.
  - `"spacing is multiple of 4"`: mọi `space-*` chia hết cho 4.
  - `"vietnamese line height"`: `line-height-sm` ≥ 1.4 và `line-height-md` ≥ 1.4.
  - `"font stack includes Japanese fallback"`: `font-sans` chứa `Inter`, `"Hiragino Sans"`, `"Yu Gothic"`, `"Noto Sans JP"`.
  - `"every semantic color has usage"`: kiểm `usage` khác rỗng.

- [ ] **Bước 2: Chạy test.** Lệnh: `pnpm vitest run packages/tokens/test/values.test.ts`. Kết quả mong đợi: FAIL (chưa có file token).

- [ ] **Bước 3: Viết hai file token.** Thang violet và neutral sinh trong không gian OKLCH quanh điểm đã chốt (viết một lần bằng script tạm rồi dán giá trị vào JSON; script tạm không cần giữ lại). Mỗi token ngữ nghĩa phải có `$description`, `usage`, `avoid`. Ví dụ:
  - `color-primary`: usage "primary button, selected nav item, links, focus"; avoid "large backgrounds, cards, headings".
  - Màu trạng thái: avoid "filled cards or large blocks; use dot or text".
  - Chế độ tối dùng nền khoảng neutral-950, bề mặt khoảng neutral-900, primary sáng hơn (violet khoảng 400) sao cho vẫn đạt AA với `text-on-primary`.
  - `color-chart-1…8`: 8 màu phân biệt được, đều đạt 3:1 trên `surface` ở cả hai chế độ (thêm cặp này vào test "AA non-text").

- [ ] **Bước 4: Chạy lại test.** Kết quả mong đợi: PASS. Cặp nào chưa đạt thì chỉnh giá trị thang màu, không được hạ ngưỡng test.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `feat(tokens): AdTRUE light/dark token values with AA checks`.

---

### Task 3: Xuất token ra CSS, Tailwind v4, JSON, TS

**Files:**
- Tạo: `packages/tokens/src/emit-css.ts`, `emit-tailwind.ts`, `emit-json.ts`, `emit-ts.ts`, `build.ts`
- Sửa: `packages/tokens/package.json`: script `build` = `tsx src/build.ts`; `exports` gồm `./tokens.css`, `./tailwind.css`, `./tokens.json`, và `.` (trỏ tới `dist/tokens.js` + `.d.ts`)
- Test: `packages/tokens/test/emit.test.ts`, `packages/tokens/test/browser/theme.spec.ts` (Playwright)

**Giao diện:**
- Dùng lại: `loadTokens`, `ResolvedToken`.
- Tạo ra:
  - `interface TokenJson { type: TokenType; light: string; dark: string; description?: string; usage?: string; avoid?: string; tier: "primitive" | "semantic" | "component"; cssVar: string }`, export từ `@adtrue/tokens`
  - `emitCss(tokens: ResolvedToken[]): string`
  - `emitTailwind(tokens: ResolvedToken[]): string`
  - `emitJson(tokens: ResolvedToken[]): string`
  - `emitTs(tokens: ResolvedToken[]): string`
  - Các file trong `packages/tokens/dist/`:
    - `tokens.css`
    - `tailwind.css`
    - `tokens.json`, dạng `{ "<name>": { "type", "light", "dark", "description", "usage", "avoid", "tier", "cssVar": "--at-<name>" } }`
    - `tokens.js` + `tokens.d.ts`, gồm `export const tokens` và `export type TokenName`
  - Tầng `primitive` chỉ được xuất trong `tokens.json` (để làm docs). Nó **không** được xuất ra CSS hay Tailwind, để dự án không dùng thẳng token gốc.

**Hình dạng `tokens.css`** (phần cấu trúc cố định):

```css
@layer at.tokens {
  :root { /* biến sáng */ }
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { /* biến tối */ } }
  :root[data-theme="dark"] { /* biến tối */ }
}
```

`tailwind.css` là một khối `@theme inline { --color-primary: var(--at-color-primary); … }`, gồm màu, `--font-*`, `--text-*`, `--radius-*`, `--spacing` (= `var(--at-space-1)`) và `--breakpoint-*`. Vì Tailwind trỏ vào biến CSS, chế độ tối tự chạy theo.

- [ ] **Bước 1: Viết test (phải đỏ)** trong `emit.test.ts`:
  - `"css has light and dark blocks"`: kết quả chứa `@layer at.tokens`, `--at-color-primary: #5b3cc4;` trong `:root`, khối `prefers-color-scheme: dark` với selector `:root:not([data-theme="light"])`, và `:root[data-theme="dark"]`.
  - `"css excludes primitives"`: không có chuỗi `--at-color-violet-`.
  - `"tailwind maps to css vars"`: chứa `@theme inline` và `--color-primary: var(--at-color-primary);`, không có mã hex.
  - `"json has cssVar and usage"`: `json["color-primary"].cssVar === "--at-color-primary"` và có `usage`.
  - `"ts exports names"`: kết quả chứa `export type TokenName =` và `"color-primary"`.

- [ ] **Bước 2: Chạy test.** Kết quả mong đợi: FAIL.

- [ ] **Bước 3: Cài đặt 4 hàm emit và `build.ts`.** `build.ts` gọi `loadTokens("tokens")` rồi ghi kết quả vào `dist/`.

- [ ] **Bước 4: Chạy lại test.** Kết quả mong đợi: PASS. Sau đó chạy `pnpm --filter @adtrue/tokens build`; kết quả mong đợi: có 5 file trong `dist/`.

- [ ] **Bước 5: Viết test trình duyệt** `theme.spec.ts`. Trang thử nạp `tokens.css` và đọc `getComputedStyle(document.documentElement).getPropertyValue("--at-color-bg")`:
  - emulate `colorScheme: "dark"`, không đặt `data-theme` → ra giá trị tối.
  - emulate `colorScheme: "dark"` và `data-theme="light"` → ra giá trị **sáng**.
  - emulate `colorScheme: "light"` và `data-theme="dark"` → ra giá trị tối.

  Chạy: `pnpm playwright test packages/tokens/test/browser`. Kết quả mong đợi: 3 PASS.

- [ ] **Bước 6: Commit** (chỉ khi PO đã cho phép): `feat(tokens): emit css, tailwind, json, ts`.

---

### Task 4: Gói `@adtrue/css` bản nền: font tự host, logo, file `adtrue.css`

**Files:**
- Tạo: `packages/css/package.json` (`@adtrue/css`, phụ thuộc `@adtrue/tokens`, `@fontsource-variable/inter`)
- Tạo: `packages/css/src/fonts.css`, `packages/css/src/base.css`, `packages/css/src/index.css`, `packages/css/scripts/build.ts`
- Tạo: `packages/css/brand/logo.png` (chép từ Hub)
- Test: `packages/css/test/build.test.ts`

**Giao diện:**
- Dùng lại: `@adtrue/tokens/tokens.css`.
- Tạo ra:
  - `packages/css/dist/adtrue.css` và `adtrue.min.css`. Nội dung gồm: tokens.css, `@font-face` của Inter, và `base.css`.
  - `packages/css/dist/fonts/*.woff2`: chỉ 3 subset `vietnamese`, `latin`, `latin-ext`.
  - `packages/css/dist/brand/logo.png`.
  - `packages/css/dist/adtrue-reset.css`: reset toàn trang, tách riêng, không nằm trong `adtrue.css`.
- Về nội dung:
  - `base.css` ở M1 chỉ có rule cho `.at-root`, nằm trong `@layer at.reset`: font, màu chữ, nền, `font-feature-settings: "tnum"`, line-height, `-webkit-font-smoothing`. Các component sẽ được thêm vào gói này từ M2.
  - Không có selector trần ngoài `.at-root`.

- [ ] **Bước 1: Viết test (phải đỏ)** trong `build.test.ts`, chạy sau khi build:
  - `"dist files exist"`: có `adtrue.css`, `adtrue.min.css`, `adtrue-reset.css`, `brand/logo.png`, và đúng 3 file `.woff2`.
  - `"no external urls"`: trong mọi file `.css` thuộc `dist/`, không có `url(http`, `url("http`, `url('http`, hay `@import "http` / `@import url(http`.
  - `"font urls are relative and exist"`: mỗi `url(...)` trỏ tới một file có thật trong `dist/`.
  - `"no bare element selectors outside .at-root"`: phân tích `adtrue.css` bằng postcss. Selector nào bắt đầu bằng tên thẻ (`button`, `table`, `a`, `body`, `html`, `input`…) mà không nằm sau `.at-root` thì test đỏ. Ngoại lệ duy nhất là `:root` và `html[data-theme]`.
  - `"inter declared with unicode ranges"`: có 3 khối `@font-face` với `font-family: "Inter"`, mỗi khối có `unicode-range`.

- [ ] **Bước 2: Chạy test.** Kết quả mong đợi: FAIL.

- [ ] **Bước 3: Viết `fonts.css`, `base.css`, `index.css`** và script build. Script dùng `postcss-import` để gộp, chép font từ `@fontsource-variable/inter/files/*-wght-normal.woff2` cho 3 subset, rồi minify bằng `lightningcss`.

- [ ] **Bước 4: Chạy build và test.** Lệnh: `pnpm --filter @adtrue/css build && pnpm vitest run packages/css`. Kết quả mong đợi: PASS.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `feat(css): base package with self-hosted Inter and logo`.

---

### Task 5: Gói `@adtrue/icons`: sprite SVG và `<Icon>`

**Files:**
- Tạo: `packages/icons/package.json`, `packages/icons/icons.json`, `packages/icons/scripts/build.ts`, `packages/icons/src/Icon.tsx`
- Test: `packages/icons/test/icons.test.ts`, `packages/icons/test/Icon.test.tsx`

**Giao diện:**
- Tạo ra:
  - `icons.json`: mảng tên icon Material Symbols. Bộ khởi điểm lấy theo menu thật của Cloud và Hub:
    - `dashboard`, `smart_toy`, `perm_media`, `queue_music`, `calendar_month`, `inbox`
    - `monitor`, `hub`, `devices`, `lan`, `assessment`, `settings`, `person`, `group`, `apartment`, `apps`, `mail`, `history`, `logout`
    - `search`, `add`, `edit`, `delete`, `download`, `upload`, `filter_list`, `more_vert`
    - `chevron_left`, `chevron_right`, `expand_more`, `close`, `check`, `info`, `warning`, `error`, `check_circle`
    - `menu`, `dark_mode`, `light_mode`, `language`, `visibility`, `visibility_off`
  - `dist/sprite.svg`: mỗi icon là một `<symbol id="at-icon-<tên>" viewBox="0 -960 960 960">`.
  - `dist/icons.d.ts`: `export type IconName = …`.
  - `Icon({ name, size = 20, label, className }: { name: IconName; size?: 16 | 20 | 24; label?: string; className?: string })`. Render ra `<svg class="at-icon …" width height aria-hidden={label ? undefined : "true"} role={label ? "img" : undefined} aria-label={label}><use href={`${spriteUrl}#at-icon-${name}`} /></svg>`.
  - `spriteUrl`: lấy từ `IconSpriteProvider` hoặc biến môi trường. Mặc định là `/adtrue-ui/sprite.svg`.
  - Markup HTML tương đương (dùng cho SSR) được ghi trong docs.

- [ ] **Bước 1: Viết test (phải đỏ):**
  - `"sprite has every listed icon"`: mỗi tên trong `icons.json` có đúng một `<symbol id="at-icon-<tên>">`.
  - `"sprite has no external refs"`: không có `http`.
  - `"unknown icon name fails build"`: đưa tên `not_a_real_icon` → `buildSprite` ném lỗi chứa tên đó.
  - `Icon.test.tsx`:
    - `"decorative icon is hidden"`: render `<Icon name="search" />` → có `aria-hidden="true"`, không có `role`.
    - `"labelled icon"`: render `<Icon name="search" label="Tìm" />` → `role="img"` và `aria-label="Tìm"`.

- [ ] **Bước 2: Chạy test.** Kết quả mong đợi: FAIL.

- [ ] **Bước 3: Cài đặt `buildSprite(names: string[], sourceDir: string): string`** và `Icon`. Nguồn là `@material-symbols/svg-400/outlined/<tên>.svg`; lấy phần `<path>` rồi bọc vào `<symbol>`. Sửa thêm `packages/css/scripts/build.ts` (Task 4): khai báo `@adtrue/icons` là phụ thuộc của `@adtrue/css`, rồi chép `@adtrue/icons/dist/sprite.svg` vào `packages/css/dist/icons/sprite.svg`, để bản dist có đủ icon. `pnpm -r build` sẽ tự build icons trước css theo thứ tự phụ thuộc. Thêm vào test `"dist files exist"` của Task 4 điều kiện phải có `icons/sprite.svg`.

- [ ] **Bước 4: Chạy lại test.** Kết quả mong đợi: PASS.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `feat(icons): material symbols sprite and Icon component`.

---

### Task 6: `@adtrue/lint`: danh mục quy tắc và CLI `adtrue-ui check`

**Files:**
- Tạo: `packages/lint/package.json` (`bin: { "adtrue-ui": "dist/cli.js" }`)
- Tạo: `packages/lint/src/rules.ts`, `packages/lint/src/scan.ts`, `packages/lint/src/cli.ts`
- Test: `packages/lint/test/rules.test.ts`, `packages/lint/test/cli.test.ts`, cùng fixture trong `packages/lint/test/fixtures/{good,bad}/`

**Giao diện:**
- Tạo ra:
  - `interface Rule { id: string; level: "error" | "warn"; category: "color" | "type" | "space" | "style" | "font"; title: string; statement: string; rationale: string; good: string; bad: string; fix: string }`
    - `statement` là một câu viết bằng chữ MUST / MUST NOT / SHOULD, tiếng Anh.
  - `export const rules: Rule[]`. Đây là nguồn duy nhất, Task 7 sẽ đọc từ đây.
  - `interface Finding { file: string; line: number; column: number; ruleId: string; level: "error" | "warn"; message: string; fix: string }`
  - `function scanFile(path: string, content: string): Finding[]`
  - CLI: `adtrue-ui check <path...> [--format text|json]`. Thoát mã 1 khi có ít nhất một `error`, mã 0 khi không có.
- Đuôi file được quét: `.css`, `.scss`, `.html`, `.htm`, `.tpl.php`, `.php`, `.blade.php`, `.tmpl`, `.gohtml`, `.jsx`, `.tsx`.
- Bỏ qua: `node_modules`, `vendor`, `dist`, và thư mục `adtrue-ui` đã vendor (tức là thư mục nào có file `adtrue.css`).

**Quy tắc M1** (mã cố định):

| Mã | Mức | Câu quy tắc | Bắt khi |
|---|---|---|---|
| `AT-COLOR-01` | error | Colors MUST come from `var(--at-color-*)`; hex/rgb/hsl/oklch literals MUST NOT appear in styles. | Có màu dạng chữ trong CSS, trong `style=""`, hay trong `style={{}}`. Tính cả màu nằm trong fallback của `var(--at-x, #fff)` |
| `AT-COLOR-02` | error | Tailwind arbitrary colors (`bg-[#…]`, `text-[rgb(…)]`) MUST NOT be used. | Có class Tailwind tuỳ ý chứa màu |
| `AT-COLOR-03` | error | Primitive scale variables (`--at-color-violet-*`, `--at-color-neutral-*`…) MUST NOT be used; use semantic tokens. | Dùng `var(--at-color-<tên thang>-<số>)` |
| `AT-TYPE-01` | error | `font-family` MUST be `var(--at-font-sans)` or `var(--at-font-mono)`. | Có `font-family` khác hai giá trị trên |
| `AT-TYPE-02` | error | `font-size` MUST use `var(--at-font-size-*)`. | `font-size` dùng px, rem hay em dạng chữ |
| `AT-SPACE-01` | error | `margin`, `padding`, `gap`, `inset` MUST use `var(--at-space-*)` or `0`. | Có độ dài dạng chữ khác `0` và `auto` |
| `AT-STYLE-01` | error | Inline `style` attributes MUST NOT be used except to set custom properties (`--*`) for dynamic values. | `style` chứa thuộc tính không bắt đầu bằng `--` |
| `AT-FONT-01` | error | Fonts and icons MUST NOT load from external URLs. | Có `fonts.googleapis.com`, `fonts.gstatic.com`, hay `@import url(http…)` / `<link href="http…font…">` |
| `AT-RADIUS-01` | warn | `border-radius` SHOULD use `var(--at-radius-*)`. | `border-radius` dạng chữ khác `0` và `50%` |

- [ ] **Bước 1: Viết test (phải đỏ)** trong `rules.test.ts`. Với mỗi quy tắc có ít nhất một ca bắt đúng và một ca không được bắt nhầm. Các ca bắt buộc:
  - `"hex in css"`: `.x{color:#fff}` → `AT-COLOR-01` ở dòng 1.
  - `"hex in var fallback"`: `color: var(--at-color-text, #111)` → `AT-COLOR-01`.
  - `"anchor href not a color"`: `<a href="#top">` → không có phát hiện nào.
  - `"hex in css comment ignored"`: `/* #fff */` → không có phát hiện nào.
  - `"hex in html comment ignored"`: `<!-- #fff -->` → không có phát hiện nào.
  - `"inline style custom property allowed"`: `style="--at-progress: 40%"` → không có phát hiện nào.
  - `"inline style property flagged"`: `style="width:40%"` → `AT-STYLE-01`.
  - `"jsx style object"`: `style={{ color: "#fff" }}` → `AT-COLOR-01` và `AT-STYLE-01`.
  - `"tailwind arbitrary color"`: `className="bg-[#5b3cc4]"` → `AT-COLOR-02`.
  - `"primitive var"`: `var(--at-color-violet-600)` → `AT-COLOR-03`.
  - `"space zero ok"`: `margin:0` → không có phát hiện nào. `padding:12px` → `AT-SPACE-01`.
  - `"google fonts"`: `<link href="https://fonts.googleapis.com/css2?family=Inter">` → `AT-FONT-01`.
  - `"every rule has good/bad/fix"`: mọi phần tử trong `rules` có `good`, `bad`, `fix` khác rỗng. Ngoài ra, chạy `scanFile` trên `bad` phải ra đúng `id` của quy tắc đó, và chạy trên `good` phải không ra gì.

  Trong `cli.test.ts`:
  - `check fixtures/good` → mã thoát 0.
  - `check fixtures/bad --format json` → mã thoát 1, kết quả là JSON hợp lệ, mảng `Finding` có đủ trường `file`, `line`, `column`, `ruleId`, `fix`.
  - Thư mục `vendor/` bên trong fixture bị bỏ qua.

- [ ] **Bước 2: Chạy test.** Kết quả mong đợi: FAIL.

- [ ] **Bước 3: Cài đặt `scanFile`.**
  - Với CSS: parse bằng `postcss` (dùng `postcss-scss` cho `.scss`).
  - Với markup và JSX: xoá comment trước (thay bằng khoảng trắng cùng độ dài để giữ đúng số dòng và cột), rồi tìm bằng regex trong `style="…"`, `style={{…}}`, `class=` / `className=`, và `<link`.
  - Mỗi quy tắc là một hàm kiểm riêng, gắn với `Rule.id`.

- [ ] **Bước 4: Chạy lại test.** Kết quả mong đợi: PASS.

- [ ] **Bước 5: Chạy linter trên chính repo.** Lệnh: `node packages/lint/dist/cli.js check packages/css/src`. Kết quả mong đợi: mã thoát 0. Riêng thư mục `packages/tokens/dist` được phép chứa mã hex, vì đó là nơi định nghĩa token (đã bị bỏ qua vì nằm trong `dist`).

- [ ] **Bước 6: Commit** (chỉ khi PO đã cho phép): `feat(lint): adtrue-ui check with color/type/space/style/font rules`.

---

### Task 7: Sinh bộ file `ai/`

**Files:**
- Tạo: `tools/ai-gen/package.json`, `tools/ai-gen/src/generate.ts`, `tools/ai-gen/templates/llms.header.md`
- Đầu ra (sinh ra, **có commit** để AI đọc được ngay trên repo): `ai/llms.txt`, `ai/llms-full.txt`, `ai/rules.md`, `ai/tokens.md`, `ai/tokens.json`
- Sửa: `package.json` ở gốc thêm script `ai` = `tsx tools/ai-gen/src/generate.ts`, và `build` chạy `ai` ở cuối
- Test: `tools/ai-gen/test/generate.test.ts`

**Giao diện:**
- Dùng lại:
  - `rules` từ `@adtrue/lint`
  - `packages/tokens/dist/tokens.json`
  - `IconName` / `icons.json` từ `@adtrue/icons`
- Tạo ra: `function generateAi(input: { rules: Rule[]; tokens: Record<string, TokenJson>; icons: string[]; version: string }): Record<string, string>`. Hàm trả về một map từ đường dẫn file tới nội dung.

**Nội dung từng file** (tiếng Anh):
- **`llms.txt`** theo chuẩn llms.txt:
  - `# AdTRUE UI Foundation`
  - một đoạn trích (`>`): mô tả ngắn, nói rõ màu mè là điều cấm, và lệnh `adtrue-ui check`
  - mục `## Start here` liệt kê thứ tự đọc: `rules.md` → `tokens.md` → (M2+) `components.json`
  - mục `## Files` có link tương đối tới từng file
  - mục `## Verify` ghi lệnh `npx adtrue-ui check <path> --format json` và nói rõ "done = zero errors"
- **`rules.md`:**
  - Nhóm theo `category`.
  - Mỗi quy tắc có tiêu đề `### AT-COLOR-01: <title>`, rồi lần lượt `statement`, `rationale`, khối code **Bad**, khối code **Good**, và **Fix**.
  - Cuối file có mục `## Visual direction (non-lintable, MUST follow)`, liệt kê các điều cấm ở spec §2 viết thành câu MUST NOT:
    - không tô màu khối hay thẻ
    - không dùng gradient ngoài logo
    - màu thương hiệu dưới khoảng 5% diện tích
    - không đổ bóng ở trạng thái tĩnh
    - màu trạng thái chỉ là chấm hoặc chữ
    - tím chính chỉ cho nút chính, mục đang chọn, liên kết, focus
- **`tokens.md`:**
  - Mỗi token ngữ nghĩa có một dòng trong bảng: `name`, `css var`, giá trị sáng, giá trị tối, usage, avoid.
  - Có thêm mục ngắn "How to use": ví dụ CSS thuần, ví dụ Tailwind v4 (`bg-primary` khớp với `var(--at-color-primary)`), và cách bật chế độ tối.
  - Token gốc được liệt kê riêng, gắn nhãn "do not use directly".
- **`tokens.json`:** chép từ `packages/tokens/dist/tokens.json`.
- **`llms-full.txt`:** ghép `llms.txt` + `rules.md` + `tokens.md` thành một file.
- Mọi file mở đầu bằng dòng `<!-- generated by tools/ai-gen; do not edit; version X -->` (riêng `.json` thì dùng khoá `"$generated"`).

- [ ] **Bước 1: Viết test (phải đỏ):**
  - `"llms.txt follows spec shape"`: dòng đầu là `# AdTRUE UI Foundation`, có dòng bắt đầu bằng `> `, có `## Start here` và `## Verify`, mọi link tương đối trỏ tới một khoá có trong map kết quả.
  - `"every rule documented"`: với mỗi `rule.id`, `rules.md` chứa `### <id>:` và chứa `rule.bad`.
  - `"visual direction section present"`: có chuỗi `## Visual direction` và cụm `MUST NOT` ít nhất 5 lần trong mục đó.
  - `"every semantic token documented"`: mỗi token ngữ nghĩa xuất hiện trong `tokens.md` kèm `cssVar` của nó.
  - `"primitives marked"`: `tokens.md` có cụm `do not use directly`.
  - `"generated header"`: mọi file `.md` và `.txt` có dòng `generated by tools/ai-gen`.
  - `"repo ai/ is up to date"`: chạy `generateAi` với đầu vào thật rồi so với các file đang nằm trong `ai/`. Khác nhau thì test đỏ, kèm thông báo "run pnpm ai".

- [ ] **Bước 2: Chạy test.** Kết quả mong đợi: FAIL.

- [ ] **Bước 3: Cài đặt `generateAi`** và script ghi file.

- [ ] **Bước 4: Chạy `pnpm build`, rồi chạy test.** Kết quả mong đợi: PASS. Thư mục `ai/` có đủ 5 file.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `feat(ai): generate llms.txt, rules, tokens for AI`.

---

### Task 8: Trang docs Astro Starlight song ngữ, có trang token

**Files:**
- Tạo: `apps/docs/package.json`, `apps/docs/astro.config.mjs`
- Tạo: `apps/docs/src/content/docs/index.mdx` (vi), `apps/docs/src/content/docs/en/index.mdx`
- Tạo các trang token, mỗi trang có cả bản vi và bản en:
  - `src/content/docs/foundations/{colors,typography,spacing,radius,elevation,motion,icons}.mdx`
  - `src/content/docs/en/foundations/{…}.mdx`
- Tạo các trang "Cho AI":
  - `src/content/docs/ai/index.mdx` và `en/ai/index.mdx`. Nội dung: giới thiệu `ai/`, link tới `llms.txt`, cách dùng `adtrue-ui check`.
- Tạo trang "Bắt đầu" bản khung: `src/content/docs/getting-started.mdx` và bản en. Nội dung: nhúng `adtrue.css`; dùng `tokens.css` hoặc `tailwind.css`. Chi tiết cho từng stack để sang M4.
- Tạo component: `apps/docs/src/components/{ColorTable,TypeScale,SpaceScale,RadiusScale,IconGrid,ThemeToggle}.astro`
- Tạo: `apps/docs/src/components/Footer.astro` (ghi đè footer của Starlight để thêm dòng bản quyền)
- Tạo: `apps/docs/scripts/copy-assets.ts`. Script này chép `ai/*` vào `public/` (để `/llms.txt` nằm ở gốc site), và chép `packages/css/dist` vào `public/adtrue-ui/`.
- Test: `apps/docs/test/build.test.ts`

**Giao diện:**
- Dùng lại:
  - `packages/tokens/dist/tokens.json`
  - `packages/css/dist/` (gồm `adtrue.css`, font, `icons/sprite.svg`)
  - thư mục `ai/`
- Về cấu hình:
  - `astro.config.mjs` đọc `process.env.DOCS_SITE` (mặc định `http://localhost:4321`) và `process.env.DOCS_BASE` (mặc định `/`).
  - Trong code docs, mọi link nội bộ phải đi qua `import.meta.env.BASE_URL`.
  - Starlight `locales`: `root: { label: "Tiếng Việt", lang: "vi" }`, `en: { label: "English", lang: "en" }`.
  - `defaultLocale: "root"`. Trang `en` chưa dịch sẽ tự dùng bản vi; Starlight tự hiện ghi chú "chưa dịch".
- Về giao diện:
  - Màu của Starlight ghi đè bằng token: `--sl-color-accent` = `var(--at-color-primary)`…, font là Inter.
  - Trang docs nạp `/adtrue-ui/adtrue.css` (đã đi qua base URL).
  - `ColorTable` hiển thị mỗi token ngữ nghĩa thành một hàng: ô màu sáng, ô màu tối, tên, biến CSS, usage, avoid. Hàng được sinh từ `tokens.json`, không viết tay giá trị nào.
  - `ThemeToggle` đặt `data-theme` trên `<html>`.

- [ ] **Bước 1: Viết test (phải đỏ)** trong `build.test.ts`. Test chạy `astro build` hai lần: một lần với `DOCS_BASE=/`, một lần với `DOCS_BASE=/ui/`.
  - `"llms.txt at site root"`: có file `dist/llms.txt` và nội dung khớp `ai/llms.txt`.
  - `"vietnamese default, english under /en"`: có `dist/foundations/colors/index.html` (chứa `lang="vi"`) và `dist/en/foundations/colors/index.html` (chứa `lang="en"`).
  - `"color page lists every semantic token"`: mỗi tên token ngữ nghĩa có trong `tokens.json` đều xuất hiện trong HTML trang màu.
  - `"copyright footer"`: mọi trang HTML chứa `© ` và `ATT`.
  - `"no external asset urls"`: trong HTML và CSS đã build, mọi `href`/`src` của font hay icon, và mọi `url()`, đều không bắt đầu bằng `http`.
  - `"base path respected"`: ở bản build `/ui/`, mọi `href` nội bộ bắt đầu bằng `/ui/`, kể cả link tới `llms.txt` và `adtrue-ui/adtrue.css`.

- [ ] **Bước 2: Chạy test.** Kết quả mong đợi: FAIL.

- [ ] **Bước 3: Dựng site, các component token, các trang vi** (viết đủ nội dung), **và các trang en.** Trang en ở M1 dịch đủ trang chủ, trang token và trang Cho AI. Lời văn trang vi theo giọng: rõ ràng, ngắn, gọi người đọc là "bạn".

- [ ] **Bước 4: Chạy lại test.** Kết quả mong đợi: PASS. Thêm một bước kiểm bằng tay: chạy `pnpm --filter docs dev`, mở `/foundations/colors`, bật công tắc sang tối thì toàn bộ ô màu tối phải đổi theo.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `feat(docs): bilingual Starlight site with token pages`.

---

### Task 9: Cổng chất lượng M1: trợ năng, cỡ màn hình, CI

**Files:**
- Tạo: `playwright.config.ts` ở gốc (2 project: `light` và `dark`; dùng `webServer` chạy `pnpm --filter docs preview`)
- Tạo: `tests/docs.a11y.spec.ts`, `tests/docs.responsive.spec.ts`
- Tạo: `.github/workflows/ci.yml` (Node 22, `corepack enable`, `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm test`, `pnpm exec playwright install --with-deps chromium`, `pnpm exec playwright test`, chạy `adtrue-ui check packages/css/src`, và bước kiểm `ai/` đã đồng bộ: `git diff --exit-code ai/`)
- Sửa: script `check` ở gốc thành `pnpm build && pnpm test && playwright test && node packages/lint/dist/cli.js check packages/css/src`

**Giao diện:** dùng lại trang docs đã build ở Task 8.

- [ ] **Bước 1: Viết test (phải đỏ nếu thiếu cấu hình):**
  - `docs.a11y.spec.ts`: với mỗi trang trong danh sách `/`, `/foundations/colors/`, `/foundations/typography/`, `/foundations/spacing/`, `/foundations/icons/`, `/ai/`, `/en/foundations/colors/`, chạy `AxeBuilder` với tag `wcag2a`, `wcag2aa`. Kỳ vọng `violations` rỗng, ở cả project `light` lẫn `dark`.
  - `docs.responsive.spec.ts`: với chiều rộng `360`, `768`, `1024`, `1280`, `1440` trên `/foundations/colors/`, kỳ vọng `document.documentElement.scrollWidth <= window.innerWidth`, tức là không cuộn ngang.
  - `tests/tailwind-consumer.test.ts` (Vitest): fixture `tests/fixtures/tailwind-consumer/` có file `input.css` gồm `@import "tailwindcss"; @import "@adtrue/tokens/tailwind.css";` và `index.html` dùng class `bg-primary text-text-muted rounded-md p-4`. Build bằng `@tailwindcss/cli` 4.x. Kỳ vọng CSS ra chứa `.bg-primary{background-color:var(--at-color-primary)}` (so khớp sau khi bỏ khoảng trắng) và `.rounded-md` dùng `var(--at-radius-md)`.

- [ ] **Bước 2: Chạy test.** Lệnh: `pnpm build && pnpm exec playwright test`. Có vi phạm thì sửa ở component docs hoặc token, **không** tắt quy tắc axe.

- [ ] **Bước 3: Chạy cổng tổng.** Lệnh: `pnpm check`. Kết quả mong đợi: mã thoát 0.

- [ ] **Bước 4: Đối chiếu tiêu chí "Xong khi" của M1 trong spec §10, ghi kết quả vào báo cáo:**
  - trang docs hiện đủ trang token
  - `tokens.css` và theme Tailwind dùng được: test `tailwind-consumer` ở Bước 1 phải xanh
  - thư mục `ai/` được sinh tự động

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `ci: M1 quality gate (axe, responsive, lint, ai sync)`.
