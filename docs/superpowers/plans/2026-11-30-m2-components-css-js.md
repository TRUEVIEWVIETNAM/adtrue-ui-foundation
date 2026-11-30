# M2 (Component CSS và JS): kế hoạch triển khai

> **Cho agent thực thi:** BẮT BUỘC dùng sub-skill superpowers:subagent-driven-development (khuyến nghị) hoặc superpowers:executing-plans để làm theo kế hoạch này từng task. Các bước dùng checkbox (`- [ ]`) để theo dõi.

**Mục tiêu:** Làm đủ các component trong §6 của spec dưới dạng CSS thuần (`@adtrue/css`) cộng hành vi tuỳ chọn (`@adtrue/js`). Mỗi component có trang docs bản HTML, file cho AI (`components.json`, `ai/components/<tên>.md`), và được linter kiểm class cùng ARIA.

**Kiến trúc:**
- Mỗi component là một thư mục `packages/css/src/components/<tên>/` gồm ba thứ:
  - CSS
  - file metadata `meta.ts`
  - các file ví dụ HTML
- **Metadata là nguồn duy nhất.** Từ đó sinh ra `adtrue.css`, trang docs, `components.json`, `ai/components/*.md`, tập class mà linter biết, và bộ test trình duyệt chạy trên mọi ví dụ.
- Hành vi JS là các "behavior" nhỏ, tự gắn vào phần tử có `data-at-*`. Markup và thuộc tính `data-state` / ARIA đi theo mẫu của Radix, để React ở M3 render ra đúng cấu trúc đó.

**Công nghệ:**
- M1 (pnpm, TypeScript, Vitest, Playwright, axe, postcss, lightningcss, esbuild, Astro Starlight)
- `@floating-ui/dom` (định vị lớp nổi, cùng thư viện Radix dùng)
- `@tabler/core` (chỉ dùng trong test, để kiểm khả năng chung sống)

**Spec:** `docs/superpowers/specs/2026-11-30-adtrue-ui-foundation-design.md`. Kế hoạch này phủ **M2** trong §10: "Mọi component chạy không JS; trang thử nhúng cạnh Tabler không vỡ; mọi component có file AI". Kế hoạch M1 (`2026-11-30-m1-tokens-ai-docs.md`) đã xong ở commit `56af302`.

## Quyết định thay builder

- **Metadata viết bằng TypeScript** (`meta.ts`, qua `defineComponent`), không dùng JSON. Lý do: có kiểu và có kiểm lúc build.
- **Ví dụ là file `.html` riêng**, không phải chuỗi trong code. Linter quét được, AI chép được, test trình duyệt nạp được.
- **Không định dạng theo tên thẻ.** Mỗi rule của component dùng đúng một class, nằm ngoài layer (spec §5.2), và tự đặt font, line-height, margin, box-sizing của nó.
- **Kích thước điều khiển:**
  - `sm` 28px, `md` 32px (mặc định), `lg` 40px.
  - Khi `@media (pointer: coarse)` thì mọi điều khiển có `min-height` 44px (spec §3).
- **Focus:** `outline: 2px solid var(--at-color-focus-ring); outline-offset: 2px` cho mọi điều khiển, chỉ khi `:focus-visible`. Trong sidebar dùng `--at-color-sidebar-focus-ring`.
- **Trạng thái:** dùng thuộc tính gốc hoặc ARIA (`disabled`, `aria-disabled="true"`, `aria-invalid="true"`, `aria-busy="true"`, `aria-selected`, `aria-current`, `aria-expanded`), cộng `data-state="open|closed|checked|unchecked|active|inactive"` theo kiểu Radix. Không dùng class `is-*`.
- **Lớp nổi** (dropdown, popover, tooltip, combobox, date picker) định vị bằng `@floating-ui/dom`. Hộp thoại và drawer dùng `<dialog>` gốc (`showModal()`).
- **Command palette** là component duy nhất bắt buộc phải có JS. Khi không có JS, nút mở nó là một link sang trang tìm kiếm (`href`). Các component tương tác khác đều có đường chạy không JS (xem cột "Không JS" ở Task 4 đến 11).
- **Bảng trên điện thoại** chuyển thành dạng thẻ chỉ bằng CSS (dưới 768px), dựa vào thuộc tính `data-label` trên `<td>`. Không cần JS.
- **Không viết biểu đồ.** Chỉ có `at-chart` (khung, chú thích, trạng thái trống) và bảng màu `--at-color-chart-1…8` (spec §5.4). Phần chọn thư viện biểu đồ để sang M4.

## Ràng buộc chung

- Mọi ràng buộc chung của M1 vẫn áp dụng: tiền tố `at-` / `--at-`, không tải tài nguyên ngoài, WCAG 2.1 AA, giấy phép đóng, file `ai/` viết tiếng Anh, trang docs tiếng Việt trước rồi tiếng Anh.
- Hướng E, tiết chế:
  - Khối dùng `--at-color-surface` cộng viền 1px `--at-color-border`.
  - Không tô màu khối hay thẻ.
  - Không gradient.
  - Bóng chỉ cho lớp nổi (`--at-shadow-overlay`) và hộp thoại / drawer (`--at-shadow-dialog`).
  - Màu trạng thái chỉ dùng chấm, chữ, hoặc `*-text` trên nền `*-subtle`.
  - `--at-color-primary` chỉ cho nút chính, mục đang chọn, liên kết và focus.
- Bo góc: `--at-radius-sm` cho điều khiển, `--at-radius-md` cho thẻ, bảng, menu, `--at-radius-lg` cho hộp thoại và drawer, `--at-radius-full` cho pill, avatar, chấm.
- **Mọi file CSS và mọi ví dụ HTML trong `packages/css/src/components/` phải qua `adtrue-ui check` với 0 lỗi và 0 cảnh báo.**
- Chuyển động chỉ dùng `var(--at-duration-*)` và `var(--at-easing-standard)`. Hai biến duration đã tự về 0ms khi `prefers-reduced-motion: reduce`.
- `@adtrue/js`:
  - không phụ thuộc jQuery
  - gọi `init()` nhiều lần trên cùng phần tử vẫn chỉ gắn một lần
  - chạy được trong `Drupal.behaviors`
  - xuất ra `adtrue.js` (IIFE, gán `window.AdtrueUI`) và `adtrue.esm.js`
- Mỗi component có đủ: trạng thái mặc định, hover, focus, active, disabled, loading, lỗi (khi có); sáng và tối; desktop và 360px; chạy được khi không có JS.
- **Không commit** khi PO chưa yêu cầu. Bước "Commit" chỉ làm khi đã được phép.

## Chỗ cần soi kỹ khi review

1. **Chữ tiếng Việt dài ở 360px** (vd "Màn hình Vincom Bà Triệu · LED 01 tầng hầm") trong nút, badge, tag, ô bảng, tab, breadcrumb: không được làm trang cuộn ngang. Chữ phải xuống dòng hoặc cắt bằng `…`, và có tooltip hoặc `title` khi bị cắt. Test nằm ở Task 2: harness dùng chuỗi dài cho mọi ví dụ có thuộc tính `data-at-longtext`.
2. **Drupal AJAX gắn lại behavior:** gọi `AdtrueUI.init(context)` hai lần thì một nút mở dropdown chỉ mở/đóng một lần mỗi cú bấm. Test nằm ở Task 3.
3. **Đóng lớp nổi khi nút mở đã bị xoá khỏi DOM:** focus không được rơi về `<body>` mà phải về phần tử chứa gần nhất còn tồn tại, hoặc về `main`. Test nằm ở Task 9.
4. **Class cũ và mới trên cùng phần tử khi đang chuyển dần** (`class="btn btn-primary at-btn at-btn--primary"` trên trang đã nạp Tabler trước rồi mới nạp `adtrue.css`): phải ra đúng giao diện AdTRUE. Test nằm ở Task 16.
5. **Giảm chuyển động:** khi bật `prefers-reduced-motion: reduce`, mở dialog, drawer, toast không có hiệu ứng (thời lượng tính ra 0s). Test nằm ở Task 9.

---

### Task 1: Hệ metadata component, registry và gộp CSS

**Files:**
- Tạo: `packages/css/src/registry/types.ts`, `packages/css/src/registry/define.ts`, `packages/css/src/registry/load.ts`
- Tạo: `packages/css/src/components/index.ts`. File này xuất mảng `components: ComponentMeta[]`, import mọi `meta.ts`.
- Sửa: `packages/css/scripts/build.ts`. Gộp `components/*/*.css` vào `adtrue.css` theo thứ tự trong `components`. Xuất thêm từng file `dist/components/<tên>.css`, và chép `components/*/examples/*.html` vào `dist/examples/<tên>/`.
- Sửa: `packages/css/package.json`. `exports` thêm `./registry` (trỏ `src/registry/index.ts`) và `./components/*`.
- Tạo component mẫu để chạy thử toàn bộ đường đi: `packages/css/src/components/divider/{divider.css, meta.ts, examples/basic.html}`
- Test: `packages/css/test/registry.test.ts`. Thêm `linkedom` vào devDependencies của `@adtrue/css`.

**Giao diện:**
- Tạo ra (`types.ts`):

```ts
export type Lang = "vi" | "en";
export type Bilingual = Record<Lang, string>;
export type ComponentGroup = "layout" | "input" | "data" | "navigation" | "feedback";
export interface ComponentExample {
  id: string;
  title: Bilingual;
  file: string;
  /** Needs @adtrue/js to show its full behaviour. */
  interactive?: boolean;
  /** Harness replaces text in [data-at-longtext] with a long Vietnamese string. */
  longText?: boolean;
}
export interface AriaRequirement {
  /** CSS selector, relative to the document. */
  selector: string;
  /** Each entry: an attribute name, or "name|other" meaning "at least one of". */
  requires: string[];
  message: string;
}
export interface ComponentMeta {
  name: string;               // kebab-case, also the folder name
  group: ComponentGroup;
  title: Bilingual;
  summary: Bilingual;
  use: Record<Lang, string[]>;
  avoid: Record<Lang, string[]>;
  root: string;               // e.g. "at-btn"
  modifiers: string[];        // without root, e.g. ["primary","sm"] => .at-btn--primary
  elements: string[];         // e.g. ["icon"] => .at-btn__icon
  states: { attr: string; values?: string[]; meaning: string }[];
  aria: AriaRequirement[];
  /** Roots this component may be placed directly inside; empty = anywhere. */
  parents: string[];
  /** Name of the @adtrue/js behavior, if any (data-at-<behavior>). */
  behavior?: string;
  /** English: what works without JavaScript. */
  noJs: string;
  a11y: string[];             // English notes
  mistakes: { bad: string; good: string; why: string }[];
  examples: ComponentExample[];
}
```

- `defineComponent(meta: ComponentMeta): ComponentMeta`. Hàm này chỉ trả lại đối tượng, để TypeScript kiểm kiểu.
- `validateRegistry(components: ComponentMeta[], cssText: string, readExample: (c: ComponentMeta, file: string) => string): string[]`. Trả về danh sách lỗi; mảng rỗng là hợp lệ.
- `allClasses(components: ComponentMeta[]): Set<string>`. Trả về mọi class hợp lệ: root, `root--mod`, `root__el`, `root__el--mod`, kèm các class tiện ích dùng chung có khai báo trong meta.

- [ ] **Bước 1: Viết test (phải đỏ)** trong `registry.test.ts`:
  - `"names are unique kebab-case and match folders"`
  - `"every root, modifier and element class exists in adtrue.css"`: parse `dist/adtrue.css` bằng postcss, gom mọi selector class.
  - `"every at-* class used in examples is declared in meta"`: dựa vào `allClasses`.
  - `"every example file exists and passes adtrue-ui check"`: gọi `scanFile` của `@adtrue/lint` trên từng ví dụ và trên CSS của component; kỳ vọng `[]`, tính cả cảnh báo.
  - `"every example satisfies its aria requirements"`: dùng `linkedom` để parse HTML ví dụ; với mỗi `aria[]`, mọi phần tử khớp `selector` phải có thuộc tính yêu cầu.
  - `"component css uses only single-class, unlayered selectors"`:
    - Rule nằm trong `@layer` thì đỏ.
    - Selector bắt đầu bằng tên thẻ thì đỏ.
    - Selector có từ hai class `.at-` trở lên chỉ được dùng cho tổ hợp đã khai báo: class con nằm dưới root của chính component đó, có pseudo-class, có `[data-state]` hay `[aria-*]`.
  - `"vi and en text present"`: mọi trường `Bilingual` và `use` / `avoid` của cả hai ngôn ngữ phải khác rỗng.

- [ ] **Bước 2: Chạy test.** Lệnh: `pnpm vitest run packages/css/test/registry.test.ts`. Kết quả mong đợi: FAIL (chưa có registry).

- [ ] **Bước 3: Cài đặt** `types.ts`, `define.ts`, `load.ts`, `validateRegistry`, `allClasses`, script build, và component `divider`:
  - `.at-divider`: `border-top: 1px solid var(--at-color-border)`, margin `var(--at-space-4) 0`.
  - Modifier `vertical`.
  - Ví dụ `basic.html` dùng `<hr class="at-divider">`. Meta có `aria: [{ selector: ".at-divider--vertical", requires: ["role"], message: "vertical divider needs role=separator" }]`.

- [ ] **Bước 4: Chạy lại test.** Lệnh: `pnpm --filter @adtrue/css build && pnpm vitest run packages/css`. Kết quả mong đợi: PASS.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `feat(css): component registry and build pipeline`.

---

### Task 2: Harness trình duyệt chạy trên mọi ví dụ

**Files:**
- Tạo: `packages/css/test/browser/examples.spec.ts`, `packages/css/test/browser/harness.ts`
- Sửa: `playwright.config.ts`. Thêm `webServer` thứ hai: `pnpm exec http-server packages/css/dist -p 4400 --silent` (thêm `http-server` vào devDependencies của gốc).

**Giao diện:**
- Dùng lại: `components` (Task 1), `dist/examples/<tên>/<file>`, `dist/adtrue.css`, và `dist/adtrue.js` (Task 3; khi chưa có file này thì bỏ qua các ví dụ `interactive`).
- Tạo ra:
  - `harnessUrl(component: string, file: string, opts: { js: boolean; theme: "light" | "dark"; longText?: boolean }): string`
  - Một trang `harness.html` trong `dist/examples/` (do build sinh ra). Trang này đọc tham số qua query, nạp `adtrue.css` (cộng `adtrue.js` nếu `js=1`), đặt `data-theme`, rồi chèn ví dụ vào `<main class="at-root">`.

- [ ] **Bước 1: Viết test (phải đỏ).** Với mỗi component, mỗi ví dụ, và mỗi tổ hợp `js ∈ {false,true}` × `theme ∈ {light,dark}`, sinh ra các test sau:
  - `axe wcag2a+wcag2aa: violations = []`.
  - Viewport 360×800: `scrollWidth <= innerWidth`. Với ví dụ có `longText`, thay nội dung mọi `[data-at-longtext]` bằng `"Màn hình Vincom Bà Triệu · LED 01 tầng hầm khu B (đang phát)"` rồi kiểm lại điều kiện này.
  - Không có request mạng nào tới host khác `localhost:4400`.
  - Không có lỗi console.
  - Khi không JS (`js=false`): mọi phần tử có `data-at-*` vẫn hiển thị (không có `display:none` ở chính nó), trừ những phần tử đánh dấu `data-at-js-only`.

- [ ] **Bước 2: Chạy test.** Lệnh: `pnpm exec playwright test packages/css/test/browser/examples.spec.ts`. Kết quả mong đợi: FAIL (chưa có `harness.html`).

- [ ] **Bước 3: Cài đặt** việc sinh `harness.html` trong build của css, và `harness.ts`.

- [ ] **Bước 4: Chạy lại test.** Kết quả mong đợi: PASS cho ví dụ `divider`.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `test(css): per-example browser harness (axe, overflow, no-JS, offline)`.

---

### Task 3: Lõi `@adtrue/js`

**Files:**
- Tạo: `packages/js/package.json` (`@adtrue/js`; phụ thuộc `@floating-ui/dom`; build bằng esbuild ra `dist/adtrue.js` dạng IIFE với `globalName: "AdtrueUI"`, và `dist/adtrue.esm.js`)
- Tạo: `packages/js/src/core.ts`, `packages/js/src/index.ts`, `packages/js/src/focus.ts`
- Sửa: `packages/css/scripts/build.ts`. Chép `@adtrue/js/dist/*` sang `packages/css/dist/` (để zip dist có đủ). Thêm `@adtrue/js` vào phụ thuộc của css.
- Test: `packages/js/test/core.test.ts` (Vitest + `happy-dom`), `packages/js/test/browser/drupal.spec.ts`

**Giao diện:**
- Tạo ra:
  - `interface Behavior { name: string; selector: string; attach(el: HTMLElement): (() => void) | void }`
  - `define(b: Behavior): void`
  - `init(root?: ParentNode): void`. Gắn mọi behavior vào phần tử khớp selector bên trong `root` mà chưa được gắn. Đánh dấu bằng `WeakMap`, không thêm thuộc tính DOM.
  - `destroy(root?: ParentNode): void`. Gọi hàm cleanup.
  - Tự chạy `init(document)` khi `DOMContentLoaded`, trừ khi `<html data-at-manual>`.
  - `focus.ts`:
    - `trapFocus(container: HTMLElement): () => void`
    - `restoreFocus(trigger: HTMLElement | null, fallback?: HTMLElement): void`. Nếu `trigger` không còn trong DOM thì focus `fallback`, nếu không có thì `main`, sau cùng là `document.body`. Focus phần tử không tự nhận focus thì phải đặt `tabindex="-1"` trước.
  - `window.AdtrueUI = { init, destroy, define, version }`.

- [ ] **Bước 1: Viết test (phải đỏ)** trong `core.test.ts`:
  - `"init attaches once per element"`: `init(document)` hai lần thì `attach` chỉ được gọi 1 lần.
  - `"init on a subtree only touches that subtree"`
  - `"destroy runs cleanup and allows re-attach"`
  - `"restoreFocus falls back when trigger is gone"`: xoá trigger khỏi DOM, gọi `restoreFocus(trigger)`, thì `document.activeElement` là `main`.
  - `"trapFocus cycles Tab and Shift+Tab"`

  Trong `drupal.spec.ts` (Playwright): trang giả lập `Drupal.behaviors.adtrue = { attach: (ctx) => AdtrueUI.init(ctx) }`, gọi attach hai lần trên cùng `context`, rồi bấm vào một phần tử có behavior đếm số lần bấm (behavior này chỉ đăng ký trong test). Kỳ vọng bộ đếm tăng đúng 1 mỗi cú bấm.

- [ ] **Bước 2: Chạy test.** Lệnh: `pnpm vitest run packages/js`. Kết quả mong đợi: FAIL.

- [ ] **Bước 3: Cài đặt** `core.ts`, `focus.ts`, `index.ts` và build.

- [ ] **Bước 4: Chạy lại test.** Lệnh: `pnpm --filter @adtrue/js build && pnpm vitest run packages/js && pnpm exec playwright test packages/js`. Kết quả mong đợi: PASS.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `feat(js): behavior core, idempotent init, focus utilities`.

---

> **Mẫu chung cho các Task 4 đến 11.** Với mỗi component trong bảng của task, tạo `components/<tên>/{<tên>.css, meta.ts, examples/*.html}` theo thông số trong bảng. Thêm component vào `components/index.ts`. Nếu có behavior thì tạo `packages/js/src/behaviors/<tên>.ts` và đăng ký trong `index.ts`.
>
> Test đỏ của mỗi task là các test sinh tự động ở Task 1 và Task 2, cộng thêm những test riêng ghi trong task. Bước đỏ là: thêm meta và ví dụ trước, chạy test thấy đỏ (CSS chưa có class, axe báo lỗi…), rồi mới viết CSS và JS.
>
> Ví dụ bắt buộc của **mọi** component:
> - `basic.html`
> - `states.html`: gồm hover thật bằng `:hover` qua Playwright nếu cần, và có đủ disabled, lỗi, loading khi component có những trạng thái đó.
> - `longtext.html`: có `longText: true` và phần tử `data-at-longtext`.
>
> Các cột trong bảng:
> - **"Không JS"**: điều phải chạy được khi không có `adtrue.js`.
> - **"ARIA bắt buộc"**: điều đưa vào `meta.aria`.
>
> Chữ trong ví dụ HTML dùng nội dung nghiệp vụ DOOH bằng tiếng Việt.

### Task 4: Bố cục

| Component (root) | Thông số chính | Không JS | ARIA bắt buộc |
|---|---|---|---|
| app-shell (`at-shell`) | Lưới: sidebar 240px + nội dung. Rộng 768–1199 thì sidebar thu thành rail 64px (`at-shell--rail` tự áp bằng media query). Dưới 768 thì sidebar ẩn sau nút menu ở topbar | Dưới 768: dùng `<details class="at-shell__nav-toggle">` bọc sidebar, `<summary>` là nút menu | `main` có `id`; nút menu có `aria-label` |
| sidebar (`at-sidebar`) | Nền `--at-color-sidebar-bg`. Chữ `sidebar-text`. Tiêu đề nhóm 11px in hoa, màu `sidebar-text-muted`. Mục đang chọn có nền `sidebar-active-bg` và chữ `sidebar-active-text`. Mục cao 36px (44px trên màn cảm ứng). Logo ở đầu, nhóm cuối (cài đặt) bám đáy | Chạy hết | Có `<nav aria-label>`; mục đang chọn có `aria-current="page"` |
| topbar (`at-topbar`) | Cao 56px, nền `surface`, viền dưới. Chứa breadcrumb, ô tìm kiếm và menu tài khoản | Chạy hết | |
| breadcrumb (`at-breadcrumb`) | 13px `text-muted`, dấu ngăn `/`. Mục cuối dùng `text`. Dưới 600px chỉ hiện mục cha gần nhất kèm `‹` | Chạy hết | `nav[aria-label]`; mục cuối có `aria-current="page"` |
| page-header (`at-page-header`) | Tiêu đề `font-size-xl` (≥1024px thì `2xl`), weight 600. Có mô tả `text-muted` và vùng nút bên phải; dưới 600px vùng nút xuống dòng | Chạy hết | Tiêu đề là `h1` |
| container (`at-container`) | Rộng tối đa 1440px. Lề `space-4`, từ 768px là `space-6` | Chạy hết | |
| grid (`at-grid`) | Modifier `cols-2|3|4`: một cột dưới 768px, đủ số cột từ 1024px. Khoảng cách `space-4` | Chạy hết | |
| stack (`at-stack`) | Flex dọc. Modifier `row`, `gap-1…8`, `wrap`, `between` | Chạy hết | |

Test riêng (`packages/css/test/browser/layout.spec.ts`):
- `"rail at 1024, drawer under 768"`: đo chiều rộng của sidebar.
- `"nav toggle works without JS"`: bấm `summary` ở chiều rộng 360px thì sidebar hiện ra.

- [ ] Bước 1 đến 5 theo mẫu chung. Commit: `feat(css): layout components`.

---

### Task 5: Nhập liệu cơ bản

| Component (root) | Thông số chính | Không JS | ARIA bắt buộc |
|---|---|---|---|
| button (`at-btn`) | Variant `primary` (nền `primary`, chữ `text-on-primary`), `secondary` (nền `surface`, viền `border-input`), `ghost` (trong suốt, hover `surface-hover`), `danger` (nền `danger`, chữ trắng qua `text-on-primary`). Size `sm`/`md`/`lg`. Có `__icon`. `aria-busy="true"` thì hiện spinner và chặn click. Chữ 13–14px weight 500 | Chạy hết | Nút chỉ có icon thì cần `aria-label`; nút đang tải cần `aria-busy` |
| icon-button (`at-icon-btn`) | Hình vuông bằng chiều cao của size, variant `ghost` mặc định | Chạy hết | `aria-label` |
| button-group (`at-btn-group`) | Các nút dính nhau, chỉ bo góc ở hai đầu | Chạy hết | `role="group"` + `aria-label` |
| input (`at-input`) | Cao theo size, viền `border-input`, bo `radius-sm`, nền `surface`, placeholder `text-muted`. `aria-invalid` thì viền `danger`. `disabled` thì nền `surface-subtle` và chữ `text-subtle`. Có `__prefix` / `__suffix` (icon, đơn vị) | Chạy hết | Có `<label for>` hoặc `aria-label` |
| textarea (`at-textarea`) | Như input, cao tối thiểu 80px, kéo dọc được | Chạy hết | Như input |
| select (`at-select`) | `<select>` gốc có mũi tên vẽ bằng CSS: một phần tử giả mang `mask-image` là SVG nội tuyến dạng data URI (chevron của Material Symbols), nền `currentColor`. Không dùng `url()` trỏ tới sprite, vì `mask` không đọc được `<symbol>` | Chạy hết | Như input |
| checkbox (`at-checkbox`) | `<input type=checkbox>` dùng `appearance:none`, ô 16px, viền `border-input`, dấu check là `mask-image` SVG data URI, khi chọn có nền `primary`. Hỗ trợ `indeterminate` | Chạy hết | `<label>` bọc ngoài hoặc dùng `for` |
| radio (`at-radio`) | Tròn 16px, chấm trong màu `primary` | Chạy hết | Nhóm radio dùng `fieldset`+`legend` hoặc `role="radiogroup"` |
| switch (`at-switch`) | `<input type=checkbox role="switch">`, rộng 32 cao 18. Bật thì nền `primary` | Chạy hết | `role="switch"` |
| slider (`at-slider`) | `<input type=range>` có track `border`, phần đã chọn `primary`, thumb 16px | Chạy hết | Như input |
| form-field (`at-field`) | Gồm `__label` (13px, weight 500), `__hint` (12px `text-muted`), `__error` (12px `danger-text`, kèm icon `error`), `__control`. Modifier `required` thêm dấu `*` qua `::after`, có `aria-hidden` | Chạy hết | Lỗi được nối bằng `aria-describedby`; control có `aria-invalid` |
| search (`at-search`) | Input có icon `search` phía trước và nút xoá `close` phía sau (nút này chỉ hiện khi có JS) | Thiếu nút xoá; bù lại bằng `type="search"` gốc | `role="search"` trên `form` + `aria-label` |

Test riêng:
- Thêm vào `packages/tokens/test/values.test.ts` cặp `text-on-primary` / `danger` ≥ 4.5 ở cả hai chế độ, vì nút `danger` dùng cặp này.
- `"touch targets 44px on coarse pointer"`: emulate `hasTouch` và `isMobile`; mọi điều khiển cao ≥ 44px.
- `"busy button ignores clicks"`
- `"focus ring visible only on keyboard focus"`: dùng `:focus-visible`, so `outline-style` sau khi bấm Tab và sau khi click chuột.

- [ ] Bước 1 đến 5 theo mẫu chung. Commit: `feat(css): basic inputs and form field`.

---

### Task 6: Hiển thị dữ liệu (tĩnh)

| Component (root) | Thông số chính | Không JS | ARIA bắt buộc |
|---|---|---|---|
| card (`at-card`) | Nền `surface`, viền, bo `radius-md`, padding `space-5`. Có `__header` (tiêu đề 14px weight 600 + vùng nút), `__body`, `__footer` (viền trên). Modifier `flush` (padding 0, dùng cho bảng bên trong) | Chạy hết | |
| stat-strip (`at-stats`) | Một khung, các ô ngăn bằng viền trái 1px **đúng như mockup E**. `__label` 12px `text-muted`, `__value` 22px weight 600 (≥1024px thì 24px), `__delta` có modifier `up` (`success-text`) / `down` (`danger-text`). 4 cột, 2 cột dưới 768px, 1 cột dưới 600px | Chạy hết | |
| list (`at-list`) | Dòng cao 44px, ngăn bằng viền. Có `__item`, `__title`, `__meta`, `__actions`. Dòng chọn được thì có `aria-selected` và nền `surface-selected` | Chạy hết | Danh sách tương tác cần `role="listbox"` hoặc là `ul` |
| description-list (`at-dl`) | Hai cột: nhãn `text-muted` 13px, giá trị `text`. Dưới 600px chuyển thành một cột | Chạy hết | Dùng `dl`/`dt`/`dd` |
| badge (`at-badge`) | Pill `radius-full`, 12px weight 500, cao 20px. Variant `neutral` (nền `surface-subtle`, viền), `success|warning|danger|info` (nền `*-subtle`, chữ `*-text`). Không có biến thể tô đặc | Chạy hết | |
| status-dot (`at-status`) | Chấm 8px `radius-full` cộng chữ 13px `text`. Variant `success|warning|danger|info|neutral` (chấm màu `<s>`, chấm neutral màu `border-strong`) | Chạy hết | Chấm có `aria-hidden`, chữ mang nghĩa |
| tag (`at-tag`) | Như badge nhưng bo `radius-sm` và có nút xoá `__remove` (icon-button 16px) | Bỏ được nút xoá; dùng `<button>` thật để submit form | Nút xoá có `aria-label` chứa tên tag |
| avatar (`at-avatar`) | Tròn, size 24/32/40. Ảnh có `alt`, hoặc chữ viết tắt trên `surface-subtle`. `at-avatar-group` cho các avatar chồng nhau | Chạy hết | Avatar ảnh cần `alt`; avatar chữ cần `aria-label` hoặc `title` |
| timeline (`at-timeline`) | Đường dọc 1px màu `border`, chấm 8px dùng variant trạng thái, kèm thời gian `text-muted` | Chạy hết | Dùng `ol` |
| media-thumb (`at-media`) | Tỉ lệ 16:9 mặc định (modifier `square`, `portrait`). Nền `surface-subtle`, bo `radius-md`, viền. Có `__badge` (thời lượng) ở góc, `__title` có `…` | Chạy hết | Ảnh cần `alt` |

Test riêng: `"stat strip matches mockup E at 1280"`. Kiểm số ô trên một hàng là 4, các ô có viền trái 1px, và nền là `surface` (không tô).

- [ ] Bước 1 đến 5 theo mẫu chung. Commit: `feat(css): data display components`.

---

### Task 7: Data table

**Component:** `table` (`at-table`, cùng `at-table-wrap` để cuộn trên tablet).

**Thông số:**
- Chữ `font-size-sm`.
- `th`: nền `surface-subtle`, 12px weight 500 màu `text-muted`.
- Hàng cao 40px. Hover dùng `surface-hover`. Hàng có `aria-selected="true"` dùng `surface-selected`.
- Số căn phải với `__num`.
- Modifier `compact` (hàng cao 32px).

**Trên điện thoại (dưới 768px):** mỗi `tr` thành một thẻ có viền và bo `radius-md`. Mỗi `td` hiện `attr(data-label)` làm nhãn bên trái. `td.at-table__actions` nằm cuối thẻ.

**Sắp xếp:** `th` có `aria-sort` cộng `<button class="at-table__sort">` có icon.
- Không JS: nút là `<a href="?sort=…">` để server tự sắp xếp.
- Có JS: behavior `table` sắp xếp các `tbody tr` theo `data-sort-value`, rồi cập nhật `aria-sort`.

**Chọn dòng:** cột đầu là `at-checkbox`. Checkbox ở `th` chọn hết hoặc bỏ chọn hết, và có trạng thái `indeterminate`. Có JS thì đặt `aria-selected` trên `tr`, đồng thời phát sự kiện `at:selectionchange`. Thanh thao tác hàng loạt (`__bulk`) chỉ hiện khi có dòng được chọn.

**Chọn cột:** dropdown (Task 9) có các checkbox ẩn/hiện cột. Cột được đánh dấu bằng `data-col`.

**ARIA bắt buộc:**
- `th[scope]`
- bảng có `caption` (cho phép ẩn bằng `at-sr-only`) hoặc `aria-label`
- `td` có `data-label` khi bảng không có modifier `no-stack`

**Test riêng** (`table.spec.ts`):
- `"stacks into cards at 360 with labels"`
- `"sort toggles aria-sort asc→desc and reorders rows"`
- `"select all sets indeterminate when partially selected"`
- `"bulk bar appears with selection"`
- `"no-JS sort is a link"`

Thêm class tiện ích `at-sr-only` vào `base.css`, và khai báo nó trong registry là class tiện ích dùng chung.

- [ ] Bước 1 đến 5 theo mẫu chung. Commit: `feat(css,js): data table with responsive stacking, sort and selection`.

---

### Task 8: Phản hồi (tĩnh)

| Component (root) | Thông số chính | Không JS | ARIA bắt buộc |
|---|---|---|---|
| alert / banner (`at-alert`) | Nền `*-subtle`, chữ `*-text`, viền trái 3px màu `<s>`, icon tương ứng. Modifier `banner` (rộng hết vùng, không bo, nằm dưới topbar). Nút đóng là tuỳ chọn | Nút đóng là `<form method="post">` hoặc link | `role="status"` (info, success) hoặc `role="alert"` (warning, danger) |
| progress (`at-progress`) | Thanh cao 6px, nền `surface-subtle`, phần đã chạy màu `primary`. Độ dài qua `style="--at-progress: 40%"` | Chạy hết | `role="progressbar"` + `aria-valuenow/min/max` |
| spinner (`at-spinner`) | Vòng 16/20/24px, viền 2px dùng `currentColor`, quay 800ms. Khi `prefers-reduced-motion` thì không quay mà nhấp nháy độ mờ chậm | Chạy hết | `role="status"` + chữ `at-sr-only` |
| skeleton (`at-skeleton`) | Khối `surface-subtle` bo `radius-sm`, hiệu ứng nhịp mờ (tắt khi giảm chuyển động) | Chạy hết | Vùng chứa có `aria-busy="true"` |
| empty-state (`at-empty`) | Căn giữa: icon 40px `text-subtle`, tiêu đề 16px, mô tả `text-muted`, vùng nút | Chạy hết | |
| error-page (`at-error-page`) | Mã lỗi 30px `text-muted`, tiêu đề, mô tả, nút về trang chủ. Có ví dụ cho 403, 404, 500 | Chạy hết | Tiêu đề là `h1` |

- [ ] Bước 1 đến 5 theo mẫu chung. Commit: `feat(css): feedback components`.

---

### Task 9: Lớp nổi và hộp thoại

**Files thêm:** `packages/js/src/overlay.ts`, gồm:
- `openLayer(trigger, layer, opts)`
- `closeLayer(layer)`
- chồng lớp theo `z-*`
- xử lý Esc, bấm ra ngoài, và trả focus qua `restoreFocus`

| Component (root) | Thông số chính | Không JS | ARIA bắt buộc |
|---|---|---|---|
| dropdown-menu (`at-menu`) | Bảng nổi `surface`, viền, `radius-md`, `shadow-overlay`. Mục cao 32px. `__item` hover `surface-hover`. `__item--danger` dùng chữ `danger-text`. Có `__separator` và `__label`. Phím mũi tên lên/xuống, Home/End, gõ chữ để nhảy tới mục | `<details class="at-menu">`, `summary` là trigger | Trigger có `aria-haspopup="menu"` và `aria-expanded`; danh sách `role="menu"`; mục `role="menuitem"` |
| popover (`at-popover`) | Như menu nhưng nội dung tự do, padding `space-4` | `<details>` | Trigger có `aria-expanded` + `aria-controls`; nội dung `role="dialog"` |
| tooltip (`at-tooltip`) | Nền `text` (đảo màu), chữ `surface` 12px, bo `radius-sm`, hiện sau 500ms khi hover hoặc focus, ẩn khi Esc | Dùng thuộc tính `title` | Trigger có `aria-describedby` trỏ tới tooltip |
| dialog (`at-dialog`) | `<dialog>` modal, rộng 480/640/880 (modifier `sm`/`md`/`lg`), bo `radius-lg`, `shadow-dialog`. Backdrop `rgb` từ token (thêm token `color-backdrop` vào semantic: light là đen 40%, dark là đen 60%; viết dạng `oklch` / `rgb` trong token, không viết trong CSS component). Gồm `__header` (tiêu đề + nút đóng), `__body`, `__footer` (nút căn phải). Dưới 600px thì chiếm toàn màn hình | Route riêng: trang có `<dialog open>` không modal, hiện trong luồng trang | `aria-labelledby`; nút đóng có `aria-label` |
| confirm (`at-confirm`) | Biến thể của dialog: icon cảnh báo, câu hỏi, hai nút (huỷ là `secondary`, xác nhận là `danger` hoặc `primary`). Focus đầu tiên rơi vào nút huỷ | Như dialog | `role="alertdialog"` |
| drawer (`at-drawer`) | `<dialog>` dính cạnh phải, rộng 400px (dưới 600px thì 100%), trượt vào bằng `duration-normal` | Như dialog | Như dialog |
| toast (`at-toast`) | Vùng `at-toaster` ở góc dưới phải (trên điện thoại là dưới giữa). Thẻ `surface`, viền, `shadow-overlay`, chấm trạng thái + chữ + nút đóng. Tự ẩn sau 5s, dừng đếm khi hover hoặc focus. Gọi bằng `AdtrueUI.toast({ message, status, action? })` | Server render thành `at-alert` trong trang (flash message) | Vùng có `role="region"` + `aria-label`; thẻ `role="status"` (lỗi dùng `role="alert"`) |

Thêm token `color-backdrop` vào `packages/tokens/tokens/semantic.tokens.json` (`usage`: modal backdrop only), kèm test giá trị trong `values.test.ts`.

**Test riêng** (`overlay.spec.ts`):
- `"menu keyboard: ArrowDown opens and focuses first item, Esc closes and returns focus"`
- `"click outside closes"`
- `"dialog traps focus and restores to trigger"`
- `"focus falls back to main when trigger was removed"` (Review Focus 3)
- `"reduced motion: dialog and drawer open with 0s transition"`: emulate `reducedMotion: "reduce"`, kiểm `getComputedStyle(...).transitionDuration === "0s"` (Review Focus 5)
- `"toast auto-dismisses after 5s and pauses on hover"`
- `"no-JS menu opens via details"`

- [ ] Bước 1 đến 5 theo mẫu chung. Commit: `feat(css,js): overlays, dialogs, drawer, toast`.

---

### Task 10: Điều hướng

| Component (root) | Thông số chính | Không JS | ARIA bắt buộc |
|---|---|---|---|
| tabs (`at-tabs`) | Gạch chân 2px màu `primary` dưới tab đang chọn. Chữ 14px, tab chưa chọn màu `text-muted`. Viền dưới cả hàng. Cuộn ngang trong chính nó khi chật (không làm trang cuộn). Phím mũi tên trái/phải, Home/End | Tab là link `<a href="?tab=…">`, server chọn tab | Có JS: `role="tablist/tab/tabpanel"`, `aria-selected`, `aria-controls`. Không JS: `nav` + `aria-current` |
| segmented (`at-segmented`) | Khung `surface-subtle`, mục đang chọn nền `surface` có viền (không tô tím) | Nhóm `radio` thật | `role="radiogroup"` + `aria-label` |
| pagination (`at-pagination`) | Ô 32px. Trang hiện tại có viền `primary` và chữ `primary`. Có `…`, nút trước/sau. Dưới 600px chỉ còn "Trang 3 / 12" và hai nút | Link | `nav[aria-label]`; trang hiện tại có `aria-current="page"` |
| stepper (`at-stepper`) | Các bước ngang (dọc khi dưới 600px). Số trong vòng 24px; bước xong có dấu check màu `success`, bước hiện tại có viền `primary` | Chạy hết | `ol`; bước hiện tại có `aria-current="step"` |
| tree (`at-tree`) | Lồng `<details>`, thụt mỗi cấp `space-4`, icon `chevron_right` xoay khi mở. Phím mũi tên khi có JS | `details/summary` | Có JS: `role="tree/treeitem"`, `aria-expanded`, `aria-level` |
| command-palette (`at-command`) | Dialog 640px, ô tìm ở đầu, danh sách kết quả nhóm theo mục, phím tắt Ctrl/⌘+K. Dữ liệu lấy từ `<script type="application/json" data-at-command-items>` | Nút trigger là link sang trang tìm kiếm; palette có `data-at-js-only` | Ô nhập `role="combobox"` + `aria-controls`; kết quả `role="listbox"` |

Test riêng:
- `"tabs arrow keys move selection and show panel"`
- `"tabs list scrolls horizontally inside itself at 360"`
- `"command palette opens with Ctrl+K and filters"`
- `"tree expands with ArrowRight"`

- [ ] Bước 1 đến 5 theo mẫu chung. Commit: `feat(css,js): navigation components`.

---

### Task 11: Nhập liệu nâng cao

| Component (root) | Thông số chính | Không JS | ARIA bắt buộc |
|---|---|---|---|
| combobox (`at-combobox`) | Input cộng danh sách nổi (giống menu), lọc theo chữ không dấu (bỏ dấu tiếng Việt khi so sánh: "vincom" khớp "Vincôm"), highlight phần khớp, phím lên/xuống/Enter/Esc | `<input list>` + `<datalist>` | `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`; danh sách `role="listbox"`, mục `role="option"` |
| multi-select (`at-multiselect`) | Ô hiện các `at-tag` đã chọn cộng ô tìm, danh sách có checkbox. Phím Backspace xoá tag cuối | `<select multiple>` gốc | Như combobox, thêm `aria-multiselectable="true"` |
| date-picker (`at-datepicker`) | Input định dạng `dd/mm/yyyy` (theo `lang`, `vi-VN` mặc định) cộng lịch nổi: tuần bắt đầu thứ Hai, hôm nay có viền, ngày chọn nền `primary`. Phím mũi tên đi giữa các ngày, PageUp/PageDown đổi tháng | `<input type="date">` | Lưới lịch `role="grid"`; ngày có `aria-selected`; nút tháng có `aria-label` |
| time-picker (`at-timepicker`) | Input `HH:mm` cộng danh sách nổi bước 15 phút (cấu hình được qua `data-step`) | `<input type="time">` | Như combobox |
| date-range-picker (`at-daterange`) | Hai lịch cạnh nhau (một lịch khi dưới 768px), các ngày trong khoảng nền `primary-subtle`. Có các mốc nhanh: Hôm nay, 7 ngày, 30 ngày, Tháng này | Hai `<input type="date">` | Như date-picker |
| file-upload (`at-upload`) | Vùng thả viền nét đứt `border-strong`, icon `upload`, chữ hướng dẫn. Khi kéo vào thì nền `primary-subtle`. Danh sách file có thanh `at-progress`, kích thước, nút xoá. Có thông báo lỗi theo loại và dung lượng (`accept`, `data-max-size`) | `<input type="file">` gốc bên trong vùng, vẫn chọn được file | Vùng là `label` của input; lỗi nối bằng `aria-describedby` |

Test riêng:
- `"combobox matches without diacritics"`
- `"datepicker keyboard navigation and vi-VN format"`
- `"daterange selects range and quick presets"`
- `"upload rejects oversize file with message"`
- `"no-JS fallbacks are native controls"`

- [ ] Bước 1 đến 5 theo mẫu chung. Commit: `feat(css,js): advanced inputs`.

---

### Task 12: Khung biểu đồ và bảng màu biểu đồ

**Component:** `chart` (`at-chart`).

**Thông số:**
- Là một card có `__header` (tiêu đề cộng chọn khoảng thời gian), `__canvas` (tỉ lệ đặt bằng `--at-chart-ratio`, mặc định 16/9), `__legend`, `__empty` (dùng lại `at-empty`).
- Chú thích dùng ô vuông 8px màu `--at-color-chart-n`, kèm chữ 12px.
- Class `at-chart-series-1…8` đặt `--series-color: var(--at-color-chart-n)`, để thư viện biểu đồ (M4) đọc qua `getComputedStyle`.
- Ví dụ có SVG tĩnh đơn giản (cột) chỉ dùng `fill: var(--series-color)`.
- Không JS: chạy hết.
- ARIA bắt buộc: `__canvas` có `role="img"` + `aria-label`, hoặc có bảng dữ liệu ẩn `at-sr-only`.

**Test riêng:** `"series colors resolve to chart tokens in light and dark"`.

- [ ] Bước 1 đến 5 theo mẫu chung. Commit: `feat(css): chart frame and series palette`.

---

### Task 13: Linter kiểm class, ARIA và cách lồng component

**Files:**
- Sửa: `packages/lint/src/rules.ts`. Thêm `AT-CLASS-01` (error), `AT-ARIA-01` (error), `AT-NEST-01` (warn).
- Sửa: `packages/lint/src/scan.ts`. Thêm hàm kiểm markup. Hàm này nạp registry từ `@adtrue/css/registry` (đóng gói vào CLI lúc build, gồm class, aria, parents).
- Thêm `linkedom` vào phụ thuộc của lint.
- Test: `packages/lint/test/components.test.ts`

**Giao diện:**
- Dùng lại: `components`, `allClasses` (Task 1).
- Tạo ra: `checkMarkup(html: string, registry: { classes: Set<string>; components: ComponentMeta[] }): { ruleId: string; offset: number }[]`. Kết quả được nối vào `scanFile` cho các file markup và JSX. Riêng JSX chỉ kiểm `AT-CLASS-01` trên các chuỗi `className` tĩnh.

**Quy tắc:**

| Mã | Câu quy tắc | Bắt khi |
|---|---|---|
| `AT-CLASS-01` | Classes starting with `at-` MUST exist in AdTRUE UI (see ai/components.json). | Gặp class `at-*` không có trong `allClasses`. Gợi ý class gần nhất theo khoảng cách Levenshtein (≤ 3) |
| `AT-ARIA-01` | Components MUST carry the ARIA attributes listed in their component file. | Một `meta.aria[].selector` khớp phần tử nhưng phần tử thiếu thuộc tính trong `requires` |
| `AT-NEST-01` | Components SHOULD be placed only inside their allowed parents. | Phần tử có root nằm trong component có `parents` khác rỗng, mà tổ tiên gần nhất có root `at-*` không nằm trong danh sách `parents` |

- [ ] **Bước 1: Viết test (phải đỏ):**
  - `"unknown class with suggestion"`: `at-buton` → `AT-CLASS-01` với `fix` chứa `at-btn`.
  - `"unknown modifier"`: `at-btn--huge` → `AT-CLASS-01`.
  - `"icon-only button without aria-label"` → `AT-ARIA-01`.
  - `"table th without scope"` → `AT-ARIA-01`.
  - `"menu item outside menu"` → `AT-NEST-01` (warn).
  - `"all component examples are clean"`: chạy trên mọi ví dụ, kết quả `[]`.
  - `"jsx className static string checked, dynamic skipped"`
  - `"rule docs: every new rule has good/bad that trigger correctly"`: test có sẵn của M1, tự phủ thêm ba quy tắc mới.

- [ ] **Bước 2: Chạy test.** Lệnh: `pnpm vitest run packages/lint`. Kết quả mong đợi: FAIL.

- [ ] **Bước 3: Cài đặt.**

- [ ] **Bước 4: Chạy lại test.** Lệnh: `pnpm --filter @adtrue/lint build && pnpm vitest run packages/lint`. Kết quả mong đợi: PASS.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `feat(lint): class, aria and nesting checks from the component registry`.

---

### Task 14: File cho AI về component

**Files:**
- Sửa: `tools/ai-gen/src/generate.ts` (và `loadInputs` đọc thêm `components` cùng nội dung ví dụ)
- Đầu ra mới:
  - `ai/components.json`
  - `ai/components/<tên>.md`
  - `ai/decision-tree.md`
- Cập nhật `llms.txt` (mục Start here thêm bước 4: `components.json`, rồi đến file của component cần dùng) và `llms-full.txt`.
- Test: `tools/ai-gen/test/components.test.ts`

**Giao diện:**
- `AiInput` thêm `components: ComponentMeta[]` và `examples: Record<string, Record<string, string>>` (component → file → html).
- `ai/components.json`: `{ $meta, components: { [name]: { group, root, modifiers, elements, states, aria, parents, behavior, noJs, files: { doc: "components/<tên>.md" } } } }`.
- `ai/components/<tên>.md`, cấu trúc cố định theo spec §5.6. Thứ tự tiêu đề phải đúng:
  `# <Title>`, `## Purpose`, `## Use when`, `## Do not use when`, `## HTML`, `## React`, `## Variants`, `## States`, `## Accessibility`, `## Without JavaScript`, `## Common mistakes`.
  - `## HTML`: nội dung `basic.html` nguyên văn, kèm các ví dụ khác.
  - `## React`: ghi "Available in M3 (@adtrue/react)."
  - `## Variants`: liệt kê modifier và element.
- `ai/decision-tree.md`: cây chọn component viết tay, nằm trong `tools/ai-gen/templates/decision-tree.md`. Phủ các câu hỏi:
  - chọn một trong ít / nhiều lựa chọn, có tìm hay không: radio / segmented / select / combobox
  - chọn nhiều: checkbox / multi-select
  - ngày: date / range
  - thông báo: alert / toast / dialog / confirm
  - chứa dữ liệu: table / list / dl / card
  - điều hướng: tabs / segmented / pagination / stepper
  - lớp nổi: menu / popover / tooltip / drawer / dialog

  Mỗi lá là một link tới `components/<tên>.md`. Test kiểm mọi link đều tồn tại.

- [ ] **Bước 1: Viết test (phải đỏ):**
  - `"one md per component with fixed heading order"`
  - `"md HTML section contains basic.html verbatim"`
  - `"components.json lists every component and its root"`
  - `"decision tree links resolve"`
  - `"llms.txt start-here includes components.json"`
  - test có sẵn `"repo ai/ is up to date"`

- [ ] **Bước 2: Chạy test.** Kết quả mong đợi: FAIL.

- [ ] **Bước 3: Cài đặt.** Rồi chạy `pnpm build`.

- [ ] **Bước 4: Chạy lại test.** Lệnh: `pnpm vitest run tools`. Kết quả mong đợi: PASS.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `feat(ai): component manifest, per-component docs and decision tree`.

---

### Task 15: Trang docs cho component (bản HTML)

**Files:**
- Tạo: `apps/docs/scripts/gen-component-pages.ts`. Script này sinh `src/content/docs/components/<tên>.mdx` và `src/content/docs/en/components/<tên>.mdx` từ registry. Thư mục được sinh nằm trong `.gitignore`. `pnpm build` của docs gọi script trước `astro build`.
- Tạo: `apps/docs/src/components/ComponentDoc.astro`, `Demo.astro`, `CodeTabs.astro`
- Sửa: `apps/docs/astro.config.mjs`. Sidebar thêm nhóm "Component" (en: "Components") dùng `autogenerate: { directory: "components" }`, và nạp `/adtrue-ui/adtrue.js` (đi qua base URL, `defer`).
- Test: thêm vào `apps/docs/test/build.test.ts`, và thêm đường dẫn component vào `tests/docs.a11y.spec.ts`.

**Giao diện:**
- `ComponentDoc` nhận props `name: string` và `lang: "vi" | "en"`. Thứ tự hiển thị:
  1. tiêu đề và tóm tắt
  2. "Dùng khi" / "Không dùng khi"
  3. mỗi ví dụ là một `Demo` (khung `.at-root`, có công tắc sáng/tối riêng đặt `data-theme` lên khung, và tab **HTML** chứa code; tab **React** có ghi "M3")
  4. bảng class (root, modifier, element)
  5. bảng trạng thái
  6. trợ năng
  7. "Không có JS"
  8. lỗi hay gặp (sai → đúng)
- `Demo` nhúng HTML của ví dụ trực tiếp vào trang, không dùng iframe. CSS component là class đơn, đã được kiểm chung sống với trang chủ nhà.

- [ ] **Bước 1: Viết test (phải đỏ):**
  - `"every component has vi and en pages"`
  - `"component page contains each example's html in a code block and live"`: so sánh sau khi chuẩn hoá khoảng trắng.
  - `"sidebar lists all components"`
  - `"adtrue.js loaded with base"`
  - Axe chạy trên `/components/button/`, `/components/table/`, `/components/dialog/` và `/en/components/button/`, ở cả sáng lẫn tối.

- [ ] **Bước 2: Chạy test.** Kết quả mong đợi: FAIL.

- [ ] **Bước 3: Cài đặt.**

- [ ] **Bước 4: Chạy lại test.** Lệnh: `pnpm build && pnpm vitest run apps/docs && pnpm exec playwright test tests/`. Kết quả mong đợi: PASS.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `feat(docs): generated component pages (HTML)`.

---

### Task 16: Kiểm chung sống với Tabler

**Files:**
- Thêm `@tabler/core` vào devDependencies của gốc (chỉ dùng cho test).
- Tạo: `tests/coexist/tabler.spec.ts`. Trang thử nạp `tabler.min.css` (đã chép vào thư mục test, không tải từ CDN), sau đó nạp `adtrue.css`.

**Giao diện:** dùng lại `harnessUrl` (Task 2), thêm tham số `host: "tabler"`.

- [ ] **Bước 1: Viết test (phải đỏ):**
  - `"each example looks the same with and without Tabler"`: chụp ảnh từng ví dụ (`js=1`, sáng, 1280px) có và không có Tabler. Kỳ vọng `maxDiffPixelRatio ≤ 0.01`.
  - `"mixed legacy and new classes resolve to AdTRUE"` (Review Focus 4): `<button class="btn btn-primary at-btn at-btn--primary">` có màu nền tính ra bằng `--at-color-primary`, và chiều cao 32px.
  - `"Tabler page outside .at-* is untouched"`: một `.card` và một `.btn` của Tabler có cùng computed style dù nạp hay không nạp `adtrue.css`.

- [ ] **Bước 2: Chạy test.** Lệnh: `pnpm exec playwright test tests/coexist`. Kết quả mong đợi: FAIL ở những component còn dựa vào giá trị mặc định của trình duyệt.

- [ ] **Bước 3: Sửa CSS của từng component cho tới khi xanh.** Thường phải đặt rõ `box-sizing`, `margin`, `font`, `line-height`, `text-decoration`, `appearance` trên root và các element. **Không** thêm selector theo tên thẻ.

- [ ] **Bước 4: Chạy lại test.** Kết quả mong đợi: PASS.

- [ ] **Bước 5: Commit** (chỉ khi PO đã cho phép): `test: coexistence with Tabler/Bootstrap`.

---

### Task 17: Cổng chất lượng M2

**Files:**
- Tạo: `tests/visual/components.spec.ts`. Dùng `toHaveScreenshot` cho mỗi ví dụ × `{light,dark}` × `{360,1280}`. Ảnh gốc lưu trong `tests/visual/__screenshots__/`.
- Sửa: `.github/workflows/ci.yml`:
  - kiểm đồng bộ bằng `git status --porcelain ai packages/icons/src`, in ra gì là đỏ (sửa lỗi nhỏ đã hoãn từ M1)
  - chỉ chạy CI trên `pull_request` và `push` vào `main`
- Sửa: `package.json` gốc, script `check` chạy thêm `pnpm exec playwright test` (đã bao gồm cả các thư mục test mới) và `adtrue-ui check packages/css/src`.

- [ ] **Bước 1: Tạo ảnh gốc.** Lệnh: `pnpm exec playwright test tests/visual --update-snapshots`. Xem tận mắt 10 ảnh đại diện (button, input, table, dialog, menu, tabs, stat-strip, alert, datepicker, shell) ở cả sáng lẫn tối. Ghi vào sổ những điểm lệch so với hướng E.

- [ ] **Bước 2: Chạy cổng tổng.** Lệnh: `pnpm check`. Kết quả mong đợi: mã thoát 0.

- [ ] **Bước 3: Đối chiếu tiêu chí "Xong khi" của M2 trong spec §10, ghi kết quả vào sổ:**
  - mọi component chạy không JS: harness ở Task 2 chạy với `js=false` đều xanh
  - nhúng cạnh Tabler không vỡ: Task 16 xanh
  - mọi component có file AI: Task 14 xanh
  - danh sách component trong §6 đã đủ: viết test `"registry covers spec §6"` so tên component với một mảng hằng lấy từ §6

- [ ] **Bước 4: Commit** (chỉ khi PO đã cho phép): `ci: M2 quality gate with visual baselines`.
