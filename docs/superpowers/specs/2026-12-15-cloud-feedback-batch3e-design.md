# Góp ý AdTRUE Cloud đợt 3, nhóm E: mục 70–79 và bộ lọc nhanh

Trạng thái: chờ duyệt. Ngày: 2026-12-15. Nhánh: `cloud-feedback-batch3` (tiếp sau nhóm A–D, cùng bản **1.17.0**).

Nguồn:
- `adtrue.cloud/.claude/worktrees/ui-pilot/.tools/ui/adtrue-ui-feedback.md`, mục 70–79 (thêm sau khi viết spec A–D);
- `.../.tools/ui/quick-filter-proposal.html` (đề xuất component `at-quick-filter` của pilot).

Kế thừa spec `2026-12-15-cloud-feedback-batch3-design.md` (A–D) và mọi ràng buộc của `AGENTS.md`.

## Phạm vi và cách chia

| Plan | Mục | Package | Loại |
|---|---|---|---|
| **E-a. Sửa lỗi bố cục và overlay** | 71, 72, 73, 74, 75, 77, 79 | `@adtrue/tokens`, `@adtrue/css`, `@adtrue/js`, `@adtrue/react` | patch + 1 token đổi giá trị, 1 modifier mới |
| **E-b. Component mới** | quick-filter (gộp 70), 76, 78 | `@adtrue/css`, `@adtrue/js`, `@adtrue/react` | minor |

E-a làm trước: E-b dùng lại các sửa của E-a (menu không nhảy, khoảng cách trong stack).

## E-a. Quyết định

### 71, 72. Margin ngoài của component trong stack / grid

Hiện trạng: `at-page-header` có margin dưới 24px, `at-breadcrumb` 8px, `.at-tabs__list` 16px, `at-field` 16px. Đặt trong `at-stack` / `at-grid` thì margin cộng với gap: tiêu đề cách nội dung 48px, các field cách nhau 32px thay vì 16px. DS mới chỉ bỏ margin của `at-field` trong `at-stack--row`.

Quyết định: **giữ margin khi component đứng trong luồng thường; bỏ margin khối (`margin-block: 0`) khi component là con trực tiếp của `at-stack` (mọi hướng) hoặc `at-grid`**. Gap của layout là khoảng cách duy nhất.
- Áp dụng cho: `at-page-header`, `at-breadcrumb`, `at-field`, `at-pagination`, và `.at-tabs__list` khi `at-tabs` không có `at-tabs__panel` (`.at-tabs:not(:has(> .at-tabs__panel))`).
- Viết bằng `:where(...)`, độ ưu tiên 0, để dự án ghi đè được.
- Cũng áp cho con trực tiếp của một wrapper con trực tiếp (`.at-stack > * > .at-field:only-child`): Drupal bọc field trong `div.form-item`. Đây cũng là cách quy tắc `at-stack--row` hiện có đã làm.
- Không bỏ margin ở mọi nơi: dự án đang dựa vào margin khi không dùng stack (breaking change).
- Tài liệu: `foundations/layout` ghi rõ "trong stack / grid, gap là khoảng cách duy nhất". Mistake của tabs ở D1 (54) sửa lại: `--flush` không còn bắt buộc trong stack, vẫn cần trong hàng công cụ không phải stack.

### 73. Phân trang không chạm góc dưới phải

Modifier **`at-pagination--start`**: canh trái ở mọi cỡ màn hình. Dưới 600px không giãn hai đầu nữa mà để cụm nút sát nhau bên trái. React: `<Pagination align="start">`. Tài liệu `data-tables` nêu trường hợp dùng: trang có nút nổi ở góc dưới phải (trợ lý AI).

Không thêm token `--at-fab-safe-area` (đề xuất phụ của pilot): chưa có component nút nổi trong DS.

### 74. Radio trong nhóm chưa chọn hiện như đã chọn

Bỏ `:indeterminate` khỏi luật tô màu của `at-radio`. Radio không có trạng thái "một phần"; trình duyệt cho mọi radio trong nhóm chưa chọn khớp `:indeterminate`. Checkbox giữ nguyên.

### 75. `at-table__sub` đè `at-stack`

Đặt `display: block` của `.at-table__sub` trong `:where()` (độ ưu tiên 0). Ghép `at-table__sub at-stack at-stack--row` trên cùng một phần tử thì stack thắng. Không thêm luật checker: sửa CSS là đủ, và quy tắc chung "lớp layout thắng lớp chữ" khó viết thành luật.

### 77. Popover chọn khoảng ngày bị sidebar che

- Token **`--at-z-dropdown`: 1000 → 1200**, nằm giữa `--at-z-sticky` (1100) và `--at-z-overlay` (1300). Popover, menu, listbox là lớp tạm thời: luôn nằm trên lớp sticky (topbar, sidebar, header bảng), dưới dialog / drawer.
- `daterange` đặt vị trí theo **cả khối trường** (`.at-daterange`) với `bottom-start`, không theo nút lịch ở cuối với `bottom-end`. Lịch 2 tháng mở từ mép trái của trường; `flip()` và `shift()` giữ nó trong khung nhìn như hiện nay.
- Test: ở 1280px, sidebar mở, trường khoảng ngày ở cột trái của nội dung → lịch không bị phần tử nào che (`elementFromPoint` ở góc trên trái của lịch trả về chính lịch).

### 79. Menu làm thanh cuộn nháy trong bảng

Nguyên nhân: `details-overlay.ts` ghi "content stays invisible until float() has placed it (CSS: [data-state="ready"])", nhưng `dropdown-menu.css` và `popover.css` không có luật đó. Trong khung hình đầu, nội dung là `position: absolute` bên trong `.at-table-wrap` (`overflow: auto`), làm tăng vùng cuộn.

Sửa trong CSS: `.at-menu[data-state="ready"][open] > .at-menu__content:not([data-at-placed])` (và tương tự cho popover) thành `position: fixed; top: 0; left: 0; visibility: hidden`. Phần tử fixed không góp vào vùng cuộn của tổ tiên. Không có JS (không có `data-state`) thì vẫn là `absolute` như cũ.

## E-b. Quyết định

### Quick filter (đề xuất của pilot, gộp mục 70)

Component mới **`at-quick-filter`**, nhóm `navigation`, title en "Quick filter", vi "Bộ lọc nhanh". Dùng cho hàng chọn một bộ lọc của danh sách, mỗi mục có số đếm ("Tất cả 22 · Mất kết nối 20 · App treo 2").

So với đề xuất của pilot, giữ nguyên markup, ngữ nghĩa và các biến thể; chỉnh 6 điểm cho khớp DS:

| | Pilot đề xuất | Chốt |
|---|---|---|
| Chiều cao mục | 40px, sm 32px, điện thoại 44px | **36px** (`--at-size-control-md`), `--sm` 32px, dưới 768px 44px (`--at-size-control-touch`) |
| Viên số đếm | 26px, chữ 13px đậm 700 | **24px** (bội 4px), `--at-font-size-sm`, `--at-font-weight-semibold`, `tnum` |
| Mép mờ khi cuộn | `mask-image: linear-gradient(...)` | **Không dùng gradient** (quy tắc "không gradient ngoài logo"). Danh sách cuộn có padding cuối nhỏ hơn một mục, nên mục cuối bị cắt một phần, đủ báo còn mục phía sau |
| Số đếm có tone | "đỏ khi là sự cố > 0" | **Nền nhạt + chữ đậm màu** (`--at-color-danger-light` / `-light-text`, tương tự warning), như badge light. Màu đặc chỉ dành cho mục đang chọn |
| Mục bằng 0 | viền đứt, `--at-color-text-subtle` | Giữ. Test kiểm chữ ≥ 4.5:1 và viền ≥ 3:1 với nền, ở cả hai chế độ |
| Quan hệ với chip, pills | (không nói) | `chip.use` đổi "Bộ lọc nhanh" thành "chọn nhiều giá trị ngắn trong form"; `tabs` (pills) thêm `avoid` trỏ sang quick-filter; quick-filter có `avoid` trỏ về tabs / segmented / chip |

Markup:

```html
<nav class="at-quick-filter" aria-label="Loại sự cố">
  <div class="at-quick-filter__list">
    <a class="at-quick-filter__item" href="?kind=" aria-current="page">Tất cả <span class="at-quick-filter__count">22</span></a>
    <a class="at-quick-filter__item at-quick-filter__item--danger" href="?kind=offline"><svg class="at-icon" …></svg>Mất kết nối <span class="at-quick-filter__count">20<span class="at-sr-only"> sự cố</span></span></a>
    <a class="at-quick-filter__item at-quick-filter__item--empty" href="?kind=flapping">Mạng chập chờn <span class="at-quick-filter__count">0</span></a>
    <details class="at-menu at-quick-filter__more" data-at-menu>
      <summary class="at-menu__trigger at-quick-filter__item" aria-haspopup="menu">Thêm <span class="at-quick-filter__count">5</span></summary>
      <div class="at-menu__content" role="menu" aria-label="Loại sự cố khác">…</div>
    </details>
  </div>
</nav>
```

- Lọc tại chỗ bằng JS: `<div class="at-quick-filter" role="group" aria-label="…">` với `<button type="button" class="at-quick-filter__item" aria-pressed="true|false">`.
- Mục đang chọn: nền và viền `--at-color-primary`, chữ `--at-color-text-on-primary`; số đếm nền `--at-color-surface`, chữ `--at-color-primary`.
- Mục chưa chọn: nền `--at-color-surface`, viền `--at-color-border-strong`, chữ `--at-color-text`, `--at-font-weight-semibold`, bo `--at-radius-full`. Hover: viền primary, nền `--at-color-primary-light`.
- Bố cục: mặc định xuống dòng (`flex-wrap`), gap 8px. Không bao giờ hiện thanh cuộn xám. `at-quick-filter--scroll`: một hàng vuốt ngang, ẩn thanh cuộn, chỉ áp dụng dưới 768px.
- Mục "Thêm": dùng lại `at-menu` (behavior, bàn phím, vị trí). Mục trong menu là `a.at-menu__item` có `aria-current` khi đang chọn.
- JS (behavior `quick-filter`, tuỳ chọn): khi tải trang, cuộn mục đang chọn vào khung trong bản `--scroll` (`scrollIntoView({ block: "nearest", inline: "center" })`, chỉ cuộn chính danh sách, không cuộn trang). Bản `button` đổi `aria-pressed` và phát sự kiện `at:change` với `detail.value` (từ `data-value`). Không có JS: link vẫn chạy.
- React: `QuickFilter` (`label`, `as="nav"|"group"`, `size`, `scroll`), `QuickFilterItem` (`href?`, `current?`/`pressed?`, `count?`, `countLabel?`, `tone?: "danger"|"warning"`, `icon?`), `QuickFilterMore` (`label`, `count?`, children là `MenuItem`).
- Ví dụ: `basic` (link, có tone và mục 0), `states` (button + aria-pressed, `--sm`), `more` (gom vào "Thêm"), `longtext`, `scroll` (điện thoại).
- Mục 70: `at-tabs--pills` giữ nguyên (chọn khoảng thời gian, 2–5 lựa chọn, không số đếm). Thêm `avoid` "Bộ lọc có số đếm hoặc nhiều hơn 5 lựa chọn: dùng quick-filter". Không thêm `at-tabs--wrap`.

### 76. Mục lục trang cài đặt dài

Component mới **`at-section-nav`**, nhóm `navigation`, title en "Section nav", vi "Mục lục trang".

```html
<nav class="at-section-nav" aria-label="Cài đặt màn hình">
  <a class="at-section-nav__link" href="#general" aria-current="true">Chung</a>
  <a class="at-section-nav__link" href="#display">Hiển thị</a>
</nav>
```

- Từ 768px: cột dọc, `position: sticky` dưới topbar; mỗi link cao 36px, bo `--at-radius-md`. Mục hiện tại dùng nền `--at-color-primary-light`, chữ `--at-color-primary-light-text`, và một vạch 2px bên trái (không chỉ khác màu).
- Dưới 768px: một hàng link cuộn ngang trên đầu form, không sticky.
- Bố cục mẫu: `at-grid--aside-main` (đã có: cột trái 1fr, phải 2fr) chứa section-nav và form. Không thêm modifier mới.
- JS (behavior `section-nav`, tuỳ chọn): `IntersectionObserver` đặt `aria-current="true"` cho mục của phần đang ở đầu khung nhìn. Không có JS thì không đánh dấu, link neo vẫn chạy.
- React: `SectionNav` (`label`), `SectionNavLink` (`href`, `current?`). Ví dụ: `basic`, `in-settings` (kèm form 6 nhóm trong `at-grid--aside-main`), `longtext`.
- Guide `ui-patterns/navigation`: trang cài đặt một form nhiều nhóm thì dùng section-nav, không dùng tabs; tabs chỉ khi mỗi nhóm là một trang / form riêng.

### 78. Ô chọn màu

Component mới **`at-swatch`**, nhóm `input`, title en "Swatch picker", vi "Chọn màu".

```html
<fieldset class="at-swatch">
  <legend class="at-swatch__legend">Màu nhóm</legend>
  <label class="at-swatch__item" style="--at-swatch: var(--at-color-category-1)">
    <input class="at-swatch__input" type="radio" name="color" value="1" checked>
    <span class="at-swatch__label">Tím</span>
  </label>
  …
</fieldset>
```

- Mỗi ô tròn 32px (44px vùng bấm dưới 768px), màu từ `--at-swatch`. Mục chọn có vòng 2px `--at-color-text` cách 2px, kèm dấu check trắng ở giữa (không chỉ dựa vào vòng). Focus-visible: vòng focus chuẩn.
- Tên màu nằm trong `at-swatch__label` (ẩn bằng `at-sr-only` theo mặc định, hiện bằng `at-swatch--labelled`). Trình đọc màn hình đọc "Tím, radio, 1 trên 8".
- Màu mặc định là 8 màu phân loại `--at-color-category-1…8` (nhóm B, mục 42): lưu chỉ số, không lưu mã hex. Không cho nhập màu tự do (ngoài phạm vi).
- Không cần JS (radio gốc). React: `SwatchPicker` (`legend`, `name`, `value`, `onChange`, `options: { value, label, color }[]`, `labelled?`). Ví dụ: `basic` (8 màu phân loại), `states` (disabled, lỗi bắt buộc), `labelled`.
- Mục 42 đã có token; tài liệu schedule trỏ sang swatch cho chỗ chọn màu.

## Ngoài phạm vi

- Bỏ margin ngoài của component ở mọi nơi (breaking; xem 71).
- `--at-fab-safe-area` và component nút nổi (73).
- Checker cảnh báo ghép lớp layout với lớp chữ (75).
- Ô nhập màu tự do / color picker đầy đủ (78).
- Biến thể dọc của tabs (76 dùng section-nav).

## Kiểm thử

- Mỗi sửa ở E-a có test trình duyệt đỏ trước, xanh sau, ở cả `light` và `dark` khi liên quan đến màu.
- Component mới qua `examples.spec` (axe, `adtrue-ui check`), parity HTML / React, visual (ảnh chuẩn xem bằng mắt trước khi chấp nhận), registry, spec-coverage.
- `pnpm ai` và `pnpm check` xanh trước khi báo xong.
- Chạy `adtrue-ui check --migrate` trên code Cloud trước / sau, để bắt báo nhầm mới.
