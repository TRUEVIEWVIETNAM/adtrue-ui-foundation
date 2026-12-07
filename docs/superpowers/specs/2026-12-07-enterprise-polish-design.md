# Nâng cấp thẩm mỹ Enterprise theo hướng Stripe Sail + Shopify Polaris (Phương án A)

| Mục | Giá trị |
|---|---|
| Ngày | 2026-12-07 |
| Trạng thái | **Đã duyệt** |
| Cỡ việc | **Một dự án** (nâng cấp ngôn ngữ thị giác toàn hệ thống, không đổi API component) |
| Tham chiếu mockup | Phương án **A** (Stripe Sail + Shopify Polaris) trong buổi brainstorming 2026-12-07 |
| Kế thừa & điều chỉnh | `2026-11-30-adtrue-ui-foundation-design.md`, `2026-12-01-mantine-style-design.md`, `2026-12-01-card-flat-design.md`, `2026-12-02-input-border-light-design.md` |

## 1. Vì sao làm

Qua rà soát trực tiếp bộ token, CSS và ảnh chụp các màn demo hiện tại (Dashboard, List, Form, Detail, Report, Assistant ở cả Light và Dark), hệ thống đã chuẩn về kiến trúc (không JS, HTML = React, WCAG AA) nhưng về mặt thị giác vẫn mang cảm giác wireframe/template hơn là một sản phẩm enterprise hoàn thiện:

1. **Nền và bề mặt bị dính thành một mặt phẳng, dark mode bị tụt tầng:** nền `--at-color-bg` (`#fafafa`) và card `--at-color-surface` (`#ffffff`) chỉ chênh sáng ~1.04:1, card lại tắt bóng hoàn toàn nên không tách khỏi nền; card chứa bảng đang bị **viền kép (double border)** vì bảng đặt trong card có padding + viền riêng; ở dark mode, `--at-color-surface-subtle` (`#09090b`) tối hơn cả card (`#18181b`), khiến đầu bảng bị lún thành mảng đen.
2. **Thang xám Zinc vô sắc đứng cạnh Navy/Tím bị gắt:** sắc xám trung tính lạnh khô khi đặt cạnh sidebar navy đặc `#1b1440` tạo tương phản cứng giữa vùng điều hướng và vùng nội dung.
3. **Controls thiếu chất liệu tiếp xúc (tactile micro-craft):** nút phẳng hoàn toàn (không có contact shadow hay specular top highlight); focus ô nhập dùng `outline: 2px solid` cứng; badge `light` không có viền tint 1px nên loãng trên nền trắng và dễ rớt 2 dòng trong bảng; link tên bản ghi trong bảng gạch chân màu tím toàn bộ như HTML mặc định.
4. **Phân cấp chữ (Typography) đều tay:** tiêu đề card (`14px`) bằng đúng cỡ chữ thân (`14px`); tracking heading còn lỏng; chưa bật các stylistic set của Inter (`cv02`, `cv03`, `cv04`, `cv11`) giúp chữ và số sắc nét ở kích thước nhỏ.
5. **Khung trang và biểu đồ demo còn thưa thông tin:** topbar `56px` gần như trống (chỉ có tên công ty và 2 icon); biểu đồ cột chưa có đường lưới mảnh và nhãn trục Y để đọc nhanh số liệu.

## 2. Mục tiêu, ngoài phạm vi, điều cấm

**Mục tiêu**
- Chuyển thang màu trung tính sang **cool-slate** pha nhẹ sắc lam–tím ở cả Light và Dark, với thang bề mặt Dark tăng dần sáng rõ ràng (`bg` → `surface` → `surface-subtle` → `surface-hover`).
- Bổ sung chất liệu tiếp xúc tinh vi (micro-craft): contact shadow slate siêu mảnh cho card, stat strip, bảng đứng riêng và nút `default`; top inner highlight 1px cho nút `filled`; soft halo cho trạng thái focus của ô nhập; viền hairline tint 1px cho các biến thể `light` (badge, alert, notification, chip, button).
- Làm sắc Data Table & Typography: bỏ gạch chân mặc định của link bản ghi trong ô bảng, chuẩn hoá bảng trong card dùng `at-card--flush` (hết viền kép), nâng tiêu đề card/chart, siết tracking heading, bật Inter stylistic sets (`tnum`, `cv02`, `cv03`, `cv04`, `cv11`).
- Tinh chỉnh sidebar navy: giữ `#1b1440` trên nền sáng để bảo toàn nhận diện thương hiệu AdTRUE, nâng cấp trạng thái active với thanh nhấn dọc mảnh bên trái và viền tint nhẹ hài hoà với vùng nội dung.
- Nâng cấp độ hoàn thiện của 10 màn demo (`apps/demo-html` và `apps/demo-next`): topbar có breadcrumb + nút kích hoạt tìm kiếm nhanh (`⌘K`) + avatar; biểu đồ có lưới ngang nét đứt mảnh và nhãn trục Y; bảng trong card dùng `at-card--flush`.
- Giữ nguyên mọi cam kết lõi: HTML và React cùng DOM/pixel, chạy không cần JS, WCAG 2.1 AA cho mọi cặp chữ/nền (kể cả sau khi đổi palette), không tải tài nguyên ngoài, nhúng cạnh Tabler/Bootstrap không vỡ, `ai/` sinh tự động và `pnpm check` xanh.

**Ngoài phạm vi**
- Không đổi tên class `at-*`, không đổi props React hay cấu trúc HTML bắt buộc của dự án dùng thư viện (các phần mở rộng ở topbar/chart mang tính additive, markup cũ vẫn hoạt động bình thường).
- Không đổi thang kích thước control (`28/32/36/44/52px`, mặc định `36px`) hay thang bo góc (`4/6/8/12/16px`, mặc định `8px`).
- Không bỏ sidebar navy (không chuyển sang sidebar sáng của Phương án B).
- Không thêm component mới ngoài danh mục hiện có.

**Điều cấm (vi phạm coi như hỏng)**
- Không dùng gradient lòe loẹt trên nền, nút hoặc card (chỉ cho phép `inset 0 1px 0` highlight 1px trên nút `filled`; không gradient ngoài logo).
- Không dùng mã màu hay giá trị bóng trực tiếp trong `packages/css`: mọi màu, bóng và halo đều đi qua token `--at-*` (hoặc `color-mix` dựa trên token `--at-*`).
- Không vi phạm WCAG 2.1 AA (4.5:1 cho chữ, 3:1 cho viền focus và đồ hoạ; giữ duy nhất ngoại lệ đã chốt 2026-12-02 cho viền nghỉ `border-input` dưới 3:1).
- Không làm hỏng trang đang chạy Tabler/Bootstrap khi nhúng.

## 3. Các phương án đã cân nhắc

Trong buổi brainstorming 2026-12-07, ba phương án đã được dựng mockup tương tác (xem `enterprise-directions-mockup.html`) để đối chiếu trực tiếp ở cả Light và Dark:

| Phương án | Đặc điểm chính | Được | Mất |
|---|---|---|---|
| **A · SaaS Enterprise tinh xảo (Stripe Sail + Shopify Polaris) — Đã chọn** | Cool-slate neutral, contact shadow siêu mảnh, top inner highlight nút filled, soft halo focus, bảng flush, giữ sidebar navy tinh chỉnh + control 36px/8px | Lột xác rõ rệt về chiều sâu, chất liệu và độ nịnh mắt; giữ nguyên nhận diện tím/navy và tỉ lệ Mantine đang dùng | Cần nới 2 quy tắc cũ trong `AGENTS.md` (bảng màu trung tính sang cool-slate, card/stat-strip có contact shadow `--at-shadow-xs` thay vì phẳng hoàn toàn) và cập nhật visual snapshots |
| B · Precision Workbench (Linear + Vercel Geist + Primer) | Sidebar trung tính sáng/tối, control 32px, radius 6px, badge vuông bo nhẹ, phẳng tuyệt đối | Mật độ thông tin rất cao, sắc bén kiểu công cụ kỹ thuật | Phải bỏ nhiều chốt cũ (sidebar navy, control 36px, radius 8px, badge pill), đổi nhận diện khá mạnh và tác động lớn tới spec/test hiện có |
| C · Polish nhẹ (giữ khung cũ) | Giữ Zinc neutral, giữ card/nút phẳng 100%, chỉ đẩy nền + sửa double border, link bảng, badge border, dark subtle | Rủi ro và công sửa ít nhất | Độ sâu và chất liệu controls vẫn còn "phẳng đơn điệu", chưa tạo bước nhảy rõ về cảm giác enterprise |

**Người dùng chọn Phương án A** (2026-12-07).

## 4. Thiết kế chi tiết

### 4.1 Token (`@adtrue/tokens`)

Cập nhật `packages/tokens/tokens/primitive.tokens.json` và `packages/tokens/tokens/semantic.tokens.json`, giữ nguyên toàn bộ tên token cũ để không phá vỡ consumer hoặc Tailwind theme.

#### Thang `neutral` cool-slate (thay Zinc cũ)

| Bậc | Giá trị mới | Vai trò chính |
|---|---|---|
| `25` | `#f8fafc` | `color-surface-subtle` (light) |
| `50` | `#f3f5f9` | `color-bg` (light) — tách rõ khỏi card `#ffffff` |
| `100` | `#eef2f7` | `color-surface-hover` (light), `gray-light` (light) |
| `200` | `#e2e8f0` | `color-border` (light), `gray-light-hover` (light) |
| `300` | `#cbd5e1` | `color-border-input` (light, giữ ngoại lệ dưới 3:1 theo 2026-12-02) |
| `400` | `#94a3b8` | `color-text-muted` (dark), `color-text-subtle` (light) |
| `500` | `#64748b` | `color-border-strong` (light & dark, ≥ 3:1), `color-text-subtle` (dark) |
| `600` | `#526075` | `color-text-muted` (light — đạt 5.68–6.39:1 trên mọi bề mặt sáng) |
| `700` | `#334155` | `color-border-input` (dark), `gray-filled` (light), `gray-light-text` (light) |
| `800` | `#1e2538` | `color-surface-hover` (dark), `gray-light` (dark) |
| `825` *(hoặc `850`)* | `#1a2030` | `color-surface-subtle` (dark) — **sáng hơn** `surface` (`#131722`), sửa dứt điểm lỗi đầu bảng tối lún ở dark mode |
| `875` | `#242b3d` | `color-border` (dark — hex đục tương đương alpha ~8% trên `#131722`, an toàn cho kiểm contrast & Tailwind) |
| `900` | `#131722` | `color-surface` (dark) |
| `925` *(hoặc chữ tối)* | `#0f172a` | `color-text` (light — 16.36:1 trên `bg`, 17.85:1 trên `surface`) |
| `950` | `#0b0e14` | `color-bg` (dark), `color-text-on-primary` (dark) |

*(Ghi chú cho builder: có thể đặt tên bậc bổ sung trong `primitive.tokens.json` là `750: #242b3d`, `850: #1a2030`, `925: #0f172a` hoặc tham chiếu trực tiếp trong `semantic.tokens.json` miễn giữ sạch thang 25–950 cho hệ thống.)*

#### Primary, Trạng thái & Sidebar Navy (đã kiểm WCAG 2.1 AA)

| Token | Light | Dark | Ghi chú |
|---|---|---|---|
| `color-text` | `#0f172a` | `#f1f5f9` | 17.85:1 (L), 16.34:1 (D) trên `surface` |
| `color-text-muted` | `#526075` | `#94a3b8` | 6.39:1 (L), 6.98:1 (D) trên `surface`; ≥ 5.68:1 trên `bg`, `subtle`, `hover`, `selected` |
| `color-primary` | `#5b3cc4` | `#8f77f0` | Giữ `#5b3cc4` ở Light; Dark dịu hơn, đạt 5.17:1 trên `#131722` |
| `color-primary-hover` | `#4c2fb0` | `#a792f6` | |
| `color-primary-active` | `#3a2087` | `#c4b5fd` | |
| `color-primary-filled` | `#5b3cc4` | `#8f77f0` | *(Quyết định của người viết spec)* đồng bộ Dark với `color-primary` |
| `color-primary-filled-hover` | `#4c2fb0` | `#a792f6` | *(Quyết định của người viết spec)* đồng bộ Dark với `color-primary-hover` |
| `color-primary-on-filled` | `#ffffff` | `#0b0e14` | 7.27:1 (L), 5.58:1 (D) |
| `color-focus-ring` | `#5b3cc4` | `#8f77f0` | *(Quyết định của người viết spec)* đồng bộ Dark với `color-primary` và `--at-shadow-focus` |
| `color-text-on-primary` | `#ffffff` | `#0b0e14` | 7.27:1 (L), 5.58:1 (D) |
| `color-link` | `#5b3cc4` | `#c4b5fd` | 9.69:1 trên `#131722` (D) |
| `color-surface-selected` | `#f3f0ff` | `#211947` | |
| `color-sidebar-bg` | `#1b1440` | `#130e30` | *(Quyết định của người viết spec)* giữ `#1b1440` ở Light để khớp nhận diện & test ghim giá trị; Dark hạ xuống `#130e30` hài hoà với `#0b0e14` |
| `color-sidebar-text` | `#cbd5e1` | `#cbd5e1` | 11.59:1 (L), 12.48:1 (D) |
| `color-sidebar-active-bg` | `#2b2163` | `#261e57` | Hex đục để test contrast `culori` chạy chính xác |
| `color-sidebar-active-text` | `#ffffff` | `#ffffff` | 14.00:1 (L), 14.94:1 (D) |
| `color-sidebar-focus-ring` | `#bcb8fb` | `#bcb8fb` | 7.59:1 (L), 8.10:1 (D) trên `sidebar-active-bg` |
| `color-sidebar-accent` *(mới)* | `#a78bfa` | `#a78bfa` | Thanh nhấn dọc 3px và màu icon ở mục đang chọn trong sidebar |

**Biến thể `light` (nền nhạt) đồng bộ với cool-slate:**

| Màu | Light (`light` / `light-hover` / `light-text`) | Dark (`light` / `light-hover` / `light-text`) | Contrast nhỏ nhất (`light-text` trên `light-hover`) |
|---|---|---|---|
| `primary` | `#f3f0ff` / `#e8e2ff` / `#4c2fb0` | `#211947` / `#2c225e` / `#ddd6fe` | 7.16:1 (L) · 10.10:1 (D) |
| `success` | `#ecfdf5` / `#d1fae5` / `#047857` | `#0f2e24` / `#153d30` / `#a7f3d0` | 4.84:1 (L) · 9.40:1 (D) |
| `warning` | `#fffbeb` / `#fef3c7` / `#b45309` | `#33220d` / `#452e12` / `#fde68a` | 4.51:1 (L) · 10.20:1 (D) |
| `danger` | `#fef2f2` / `#fee2e2` / `#b91c1c` | `#36161b` / `#471d24` / `#fecaca` | 5.30:1 (L) · 9.88:1 (D) |
| `info` | `#eff6ff` / `#dbeafe` / `#1d4ed8` | `#142442` / `#1b3057` / `#bfdbfe` | 5.49:1 (L) · 9.20:1 (D) |
| `gray` | `#f1f5f9` / `#e2e8f0` / `#334155` | `#1e2536` / `#283146` / `#e2e8f0` | 8.40:1 (L) · 10.53:1 (D) |

`color-chart-1..8` giữ nguyên giá trị đã chốt ngày 2026-12-04 (đã kiểm: ở Dark `#131722` mọi màu biểu đồ đều đạt 6.58:1 – 10.72:1). Các màu trạng thái `success`/`warning`/`danger`/`info`/`gray` giữ nguyên bộ `*-filled` / `*-on-filled` đảm bảo ≥ 4.5:1 (ở Dark dùng `on-filled: #0b0e14`, danger filled `#ef4444` đạt 5.13:1). Riêng `primary-filled` ở Dark đồng bộ về `#8f77f0` / hover `#a792f6` / `on-filled: #0b0e14` (5.58:1) cùng `color-primary`.

#### Thang bóng & halo (`shadow`)

- Tinh chỉnh `--at-shadow-xs` thành bóng tiếp xúc slate siêu mảnh (và nâng độ mượt các bậc `--at-shadow-sm..xl` bằng slate `rgb(15 23 42 / ...)` thay cho đen thuần ở Light):
  - `shadow-xs` Light: `0 1px 2px rgb(15 23 42 / 0.05), 0 1px 1px rgb(15 23 42 / 0.03)`
  - `shadow-xs` Dark: `0 1px 2px rgb(0 0 0 / 0.35), inset 0 1px 0 rgb(255 255 255 / 0.04)`
- Bổ sung 4 token bóng ngữ nghĩa mới:
  - `--at-shadow-control`: Light `0 1px 2px rgb(15 23 42 / 0.05)` · Dark `0 1px 2px rgb(0 0 0 / 0.3), inset 0 1px 0 rgb(255 255 255 / 0.05)`
  - `--at-shadow-control-filled`: Light `0 1px 2px rgb(91 60 196 / 0.25), inset 0 1px 0 rgb(255 255 255 / 0.18)` · Dark `0 1px 2px rgb(0 0 0 / 0.4), inset 0 1px 0 rgb(255 255 255 / 0.18)`
  - `--at-shadow-focus`: Light `0 0 0 3px rgb(91 60 196 / 0.16)` · Dark `0 0 0 3px rgb(143 119 240 / 0.28)`
  - `--at-shadow-focus-danger`: Light `0 0 0 3px rgb(220 38 38 / 0.16)` · Dark `0 0 0 3px rgb(239 68 68 / 0.26)`

#### Cập nhật test token (`packages/tokens/test/values.test.ts`)
- Bổ sung `color-sidebar-accent`, `shadow-control`, `shadow-control-filled`, `shadow-focus`, `shadow-focus-danger` vào `SEMANTIC_NAMES`.
- Cập nhật giá trị ghim `color-border-input` thành `#cbd5e1` (light) và `#334155` (dark).
- Cập nhật assertion bóng (`shadows xs–xl`) cho phép base màu slate `rgb(15 23 42 / ...)` bên cạnh `rgb(0 0 0 / ...)`.

---

### 4.2 Tinh chỉnh Component CSS (`@adtrue/css` & `@adtrue/react`)

#### 1. Typography (`base.css`, `page-header.css`, `card.css`, `chart.css`, `stat-strip.css`)
- `.at-root`: bật Inter stylistic sets `font-feature-settings: "tnum" 1, "cv02" 1, "cv03" 1, "cv04" 1, "cv11" 1;` (số căn đều, chữ `a`, `l`, `i`, số `1` và chữ số gọn nét hơn).
- `.at-page-header__title`: siết `letter-spacing: -0.025em;`.
- `.at-card__title` và `.at-chart__title`: *(quyết định của người viết spec)* nâng từ `var(--at-font-size-md)` (14px) lên `var(--at-font-size-lg)` (16px) — dùng đúng thang chữ sẵn có, không đẻ token cỡ lẻ — kèm `letter-spacing: -0.015em;`.
- `.at-stats__value`: `letter-spacing: -0.02em;`.

#### 2. Card, Stat strip, Table đứng riêng, Auth card (`card.css`, `stat-strip.css`, `table.css`, `auth-layout.css`)
- Thay thế quy định phẳng hoàn toàn trong `2026-12-01-card-flat-design.md`:
  - `.at-card`, `.at-stats`, `.at-table` (khi đứng độc lập, ngoài `.at-card--flush`) mặc định dùng `box-shadow: var(--at-shadow-xs)`.
  - Khi bảng nằm trong `.at-card--flush`, rule `.at-card--flush ... > .at-table` đặt lại `box-shadow: none;` để không cộng dồn bóng.
  - Giữ `.at-card--shadow` (tương thích ngược, dùng `var(--at-shadow-sm)` khi cần nhấn nổi hơn) và bổ sung `.at-card--flat` (`box-shadow: none;`) cho nơi cần tắt bóng tường minh.
  - `React` (`packages/react`): `<Card>` giữ prop `shadow?: boolean` và thêm `flat?: boolean` (gắn `at-card--flat`). Các lớp bổ sung ở CSS (`at-topbar__crumb`, `at-topbar__sep`, `at-topbar__current`, `at-topbar__search`, `at-table__sub`, `at-chart__grid`) đều được khai báo trong `meta.ts` tương ứng để `@adtrue/lint` (`AT-CLASS-01`) công nhận, và xuất kèm component mỏng (`part(...)`) tương ứng trong `@adtrue/react` *(quyết định của người viết spec)* để `apps/demo-next` giữ parity DOM 100% với `apps/demo-html`.
  - `.at-auth__card` (nếu đang test `box-shadow: none` ở `layout.spec.ts`): *(quyết định của người viết spec)* giữ `box-shadow: var(--at-shadow-xs)` đồng bộ với card chung và cập nhật test `layout.spec.ts` tương ứng.

#### 3. Button & Icon Button (`button.css`, `icon-button.css`)
- Biến thể `default` (gốc `.at-btn`, `.at-icon-btn--default`): `box-shadow: var(--at-shadow-control)`.
- Biến thể `--filled`: `box-shadow: var(--at-shadow-control-filled)`.
- Biến thể `--light`: `border-color: color-mix(in srgb, var(--at-tone-light-text) 20%, transparent); box-shadow: none;` (hover vẫn đổi nền sang `--at-tone-light-hover`).
- Biến thể `--subtle`, `--outline` và trạng thái `:disabled` / `[aria-disabled="true"]`: `box-shadow: none`.
- Tỉ lệ padding ngang nút `md`: giảm từ `var(--at-space-5)` (20px) xuống `var(--at-space-4)` (16px) để nút cao 36px trông gọn và chắc tay hơn (`--xs`: 10px hoặc `space-3`, `--sm`: `space-3` 12px, `--lg`: `space-5` 20px, `--xl`: `space-6` 24px — *(quyết định của người viết spec)* chọn `--xs: space-3`, `--sm: space-3`, `--md: space-4`, `--lg: space-5`, `--xl: space-6` theo bội 4px).
- Cầu nối Tabler (`--tblr-btn-*`): giữ nguyên đồng bộ theo biến mới, không ảnh hưởng trang Tabler.

#### 4. Ô nhập & Soft Halo Focus (`input.css`, `textarea.css`, `select.css`, và toàn bộ họ control nhập liệu)
- Áp dụng thống nhất cho tất cả ô nhập văn bản/chọn (`input`, `textarea`, `select`, `combobox`, `multi-select`, `tags-input`, `search`, `number-input`, `password-input`, `pin-input`, `date-picker`, `date-range-picker`, `date-time-picker`, `time-picker`, `month-picker`, `composer`):
  - Trạng thái `:focus` / `:focus-within`:
    ```css
    border-color: var(--at-color-primary);
    box-shadow: var(--at-shadow-focus);
    outline: 2px solid transparent;
    ```
    *(Giữ `outline: 2px solid transparent` để người dùng Windows Forced Colors / High Contrast mode vẫn thấy vòng focus của trình duyệt.)*
  - Trạng thái lỗi đang focus (`[aria-invalid="true"]:focus` hoặc `.at-input--invalid:focus`):
    ```css
    border-color: var(--at-color-danger);
    box-shadow: var(--at-shadow-focus-danger);
    ```
  - Trạng thái nghỉ của ô nhập có thể có `box-shadow: var(--at-shadow-xs)` nhẹ *(hoặc không, giữ phẳng để `shadow-control` nổi hơn — quyết định của người viết spec: ô nhập giữ phẳng ở trạng thái nghỉ, chỉ bật halo khi focus như mockup A để sạch sẽ ở form nhiều trường)*.
- Các control điều hướng/hành động (`button`, `icon-button`, link, `checkbox`, `radio`, `switch`, `tabs`, `sidebar__item`, `pagination`) **vẫn giữ** `:focus-visible { outline: 2px solid var(--at-color-focus-ring); outline-offset: 2px; }` rõ ràng khi đi bằng bàn phím.

#### 5. Badge, Alert, Chip (`badge.css`, `alert.css`, `chip.css`) — và giữ nguyên `notification.css`
- **Viền tint 1px cho biến thể `light`:**
  - `.at-badge` (mặc định là `light`), `.at-alert` (mặc định `light`), `.at-chip--light`: thêm viền `color-mix(in srgb, var(--at-tone-light-text) 22%, transparent)` (với `badge` dùng `border-color` có sẵn trên `.at-badge` hoặc `box-shadow: inset 0 0 0 1px ...` để không đội chiều cao `min-height`). Biến thể `--filled` và `--outline` tự ghi đè lại như hiện nay.
  - `.at-notification`: *(quyết định của người viết spec)* là floating surface card có thanh accent dọc, không có biến thể `light` và không định nghĩa `--at-tone-light-text`, nên **giữ nguyên** `border: 1px solid var(--at-color-border)` (chỉ hưởng bóng `--at-shadow-lg` slate mới).
- **Chống rớt dòng xấu ở Badge (`badge.css`):**
  - `.at-badge`: thay `overflow-wrap: anywhere;` bằng `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` kèm `max-width: 100%;` để badge ngắn ("Sắp hết dung lượng", "Offline 3 giờ") luôn nằm trên một dòng gọn gàng mà vẫn không làm tràn container 360px hay vỡ test longtext.

#### 6. Data Table (`table.css`)
- `thead th`: dùng `font-size: var(--at-font-size-xs)` (12px), `text-transform: uppercase; letter-spacing: 0.035em;` trên nền `var(--at-color-surface-subtle)` (sáng hơn surface ở Light và ở Dark nhờ bậc `850`).
- Link bản ghi bên trong ô bảng (`.at-table td:not(.at-table__actions) a:not([class])`): màu `var(--at-color-text)`, `font-weight: var(--at-font-weight-medium)`, `text-decoration: none`; khi `:hover` chuyển `color: var(--at-color-link); text-decoration: underline;`.
- Link trong cột hành động (`.at-table td.at-table__actions a:not([class])`): giữ màu `var(--at-color-link)`, `text-decoration: none` khi nghỉ, `text-decoration: underline` khi `:hover`.
- Mọi bảng nằm trong card trên các màn demo (Dashboard, Report, Assistant…) bắt buộc dùng `at-card at-card--flush` để bỏ hoàn toàn viền kép (`.at-card--flush` đã có sẵn rule xoá border bảng trong `card.css`).

#### 7. Sidebar (`sidebar.css`)
- `.at-sidebar`: thêm `border-right: 1px solid var(--at-sidebar-border)` dùng `color-mix(in srgb, var(--at-color-sidebar-active-bg) 70%, transparent)`.
- `.at-sidebar__item[aria-current="page"]`: thêm `position: relative;`, `box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--at-color-sidebar-accent) 26%, transparent);`, thanh nhấn dọc mảnh bên trái qua `::before` (`width: 3px; top: 7px; bottom: 7px; left: 0; border-radius: 0 3px 3px 0; background-color: var(--at-color-sidebar-accent);`), và icon bên trong (`.at-icon`) nhận `color: var(--at-color-sidebar-accent);`.

#### 8. Topbar & Chart (`topbar.css`, `chart.css`)
- **Topbar (`topbar.css`):** bổ sung class tuỳ chọn (không bắt buộc với markup cũ):
  - `.at-topbar__crumb` / `.at-topbar__sep` / `.at-topbar__current`: hiển thị ngữ cảnh vị trí trang (`Công ty ATT Việt Nam / Tổng quan`); tự cắt gọn bằng `min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;` để không gây cuộn ngang ở màn `360px`.
  - `.at-topbar__search`: nút/trigger tìm kiếm nhanh cao `32px`, nền `--at-color-bg`, viền `--at-color-border`, bo `--at-radius-md`, chứa icon `search`, chữ gợi ý và `<kbd class="at-kbd">⌘K</kbd>`, phối hợp với `at-command__trigger` / `data-at-command-open` để mở Command Palette khi có JS (khi không có JS là thẻ `<a>` trỏ dự phòng sang trang danh sách `list.html` / `list`). Dưới `< 600px` (kể cả `360px`), ẩn nhãn chữ và `<kbd>`, thu gọn thành nút icon kính lúp để giữ sạch topbar.
- **Chart (`chart.css`):** thêm class `.at-chart__grid` cho đường lưới ngang nét đứt trong SVG (`stroke: var(--at-color-border); stroke-width: 1; stroke-dasharray: 3 3;`) và tinh chỉnh `.at-chart__axis` ở `11px`–`12px` dùng tabular numbers.

---

### 4.3 Màn demo, Tài liệu, Quy tắc & Kiểm tra

- **Màn demo (`apps/demo-html/screens/*.html` & `apps/demo-next`):**
  - Cập nhật đồng bộ cả 2 bản HTML và Next.js:
    - Bổ sung `at-card--flush` cho các card bọc bảng (Dashboard, Report, Assistant panel…) để hết viền kép.
    - Bổ sung breadcrumb + trigger `⌘K` (gắn sẵn `<dialog class="at-command" data-at-command data-at-js-only>` chạy thật trên các màn có app shell; không JS trỏ sang `list.html` / `list`) và đổi nút tài khoản sang link chứa avatar chữ viết tắt `.at-avatar` (VD `DK`, có `aria-label="Tài khoản"`, trỏ tới `login.html` / `login`) trên Topbar.
    - Nâng cấp biểu đồ SVG trên Dashboard & Report với đường lưới ngang `.at-chart__grid` và nhãn trục Y (`0`, `500`, `1.000`, `1.500`).
    - Dùng `<span class="at-table__sub">` (nếu cần dòng phụ ngắn dưới tên màn hình ở Dashboard) hoặc giữ bảng sạch gọn.
- **Tài liệu & Quy tắc:**
  - Cập nhật `AGENTS.md`: đổi giá trị chốt nền (`#f3f5f9`), viền (`#e2e8f0`), sửa dòng card/stat strip thành "mặc định có contact shadow siêu mảnh `--at-shadow-xs` (`at-card--flat` để tắt)", cập nhật mô tả hướng nhìn ("Mantine scale + Enterprise craft kiểu Stripe/Polaris").
  - Cập nhật `docs/superpowers/specs/2026-12-01-card-flat-design.md` (ghi chú đã bị thay thế bởi bản 2026-12-07), `guides/foundations/principles/` (nếu có), và `packages/lint/src/migrate-map.json`.
  - Chạy `pnpm ai` để sinh lại toàn bộ `ai/` (đảm bảo `ai/tokens.md`, `ai/rules.md`, `ai/components/*.md`, `ai/examples/` khớp 100%).
- **Kiểm tra (`pnpm check`):**
  - `packages/tokens/test/values.test.ts`: mọi cặp chữ/nền và đồ hoạ đạt WCAG 2.1 AA ở cả Light và Dark.
  - `tests/mantine/sizes.spec.ts` & `packages/css/test/browser/layout.spec.ts`: cập nhật kỳ vọng cho card mặc định `--at-shadow-xs`, padding ngang nút `md` 16px, auth card shadow, focus halo input.
  - Kiểm tra trùng khớp HTML / React (DOM và pixel), axe trên toàn bộ trang docs sáng/tối, kiểm tra nhúng cạnh Tabler/Bootstrap.
  - Chạy `--update-snapshots` để cập nhật `tests/visual/__screenshots__/` trong lúc triển khai, đảm bảo toàn bộ `pnpm check` xanh trước khi báo xong, đồng thời xuất bộ ảnh so sánh trước/sau của các màn chính (Dashboard, List, Form, Detail, Report — sáng & tối) để PO rà lại.

## 5. Phần để lại cho người làm (Builder calls)

- Cách chia chặng trong implementation plan (gợi ý: Chặng 1 Token + test AA → Chặng 2 Core CSS + Component CSS + React `<Card flat>` → Chặng 3 Demo screens HTML/Next + Docs/AGENTS/AI + Cập nhật test & visual snapshots).
- Xử lý test longtext của `badge`: kiểm tra xem `.at-badge` đặt `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` có giữ nguyên pass mọi test visual/overflow ở viewport 360px hay cần tinh chỉnh thêm với badge chứa icon.
- Lập danh sách đầy đủ các file CSS có rule `:focus` / `:focus-within` đang dùng `outline: 2px solid var(--at-color-focus-ring)` để phân tách chính xác nhóm **input control** (đổi sang soft halo `--at-shadow-focus`) và nhóm **action/navigation control** (giữ `outline` 2px `:focus-visible`).
