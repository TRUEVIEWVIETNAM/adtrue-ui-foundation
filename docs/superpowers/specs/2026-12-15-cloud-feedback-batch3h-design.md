# Góp ý AdTRUE Cloud đợt 3, nhóm H (mục 83–87, 89–92)

Nguồn: `adtrue-ui-feedback.md` của pilot (bản 2026-12-15, sau 1.17.2). Mục 88 (`at-preset`) là nhóm G.
Phát hành cùng nhóm G trong 1.18.0. Người dùng duyệt các đề xuất ngày 2026-12-15 ("Làm nhóm H sau G").

## H1. Checker không đọc regex thành class (mục 83, P3)

AT-CLASS-01 chỉ xét token khớp `^at-[a-z0-9_-]+$`. Token có ký tự khác (`at-tabs__tab([^`, `at-x$1`, `at-x\d`)
không phải tên class viết tay, nên bỏ qua. Không cần nhận diện `preg_*` hay dấu phân cách.

## H2. AT-MIGRATE-03 có cách viết sạch cho class ghép (mục 84, P3)

Chạy checker 1.17.2 trên pilot: 21 cảnh báo, không cái nào là `'at-x at-x--' . $v` (mẫu này vốn đã sạch). Bốn loại:

1. Hàm helper trả class (`'<div class="' . adstrue_vendor_body_class() . '">'`, 8 chỗ).
2. Phần tử mảng / biến lấy từ dữ liệu (`'<li class="' . $line[1] . '">'`, `$s[1]`, `$cell[0]`, `$class` từ `list()`).
3. `check_plain($class)` khi `$class` được gán từ class DS ngay phía trên.
4. Báo nhầm: `'card'` trong `$choice === 'card' ? 'at-radio-card' : …` bị đọc thành class cũ.

Sửa:

- (4) Chuỗi là vế của phép so sánh (`==`, `===`, `!=`, `!==`, `<>`) hoặc là key mảng (`'x' =>`) không phải class.
- (3) Biểu thức chỉ là một lời gọi hàm bọc một biến (`check_plain($class)`, `htmlspecialchars($c)`, `implode(' ', $c)`):
  đọc phép gán của biến đó như với `$class` trần.
- (1) Helper được đánh dấu bằng thẻ docblock `@adtrue-ui-classes` (ngay trước `function name(`, trong cùng file hoặc
  bất kỳ file nào được quét) thì lời gọi nó trong thuộc tính class coi như đã kiểm. Checker vẫn quét chuỗi trong thân
  helper (AT-MIGRATE-01 / 03 như mọi chỗ khác).
- (2) Giữ cảnh báo, nhưng `fix` ghi ba cách sạch: đặt class gốc tĩnh trong thuộc tính (`class="at-badge ' . $tone . '"`),
  gọi một helper có `@adtrue-ui-classes`, hoặc `// adtrue-ui-ignore-next-line AT-MIGRATE-03` cho dòng đã kiểm tay.
- `rules.ts` (AT-MIGRATE-03) ghi các cách trên.

## H3. Quick filter: một hàng vuốt ngang trên điện thoại là mặc định (mục 85, P3)

Dưới 768px, `at-quick-filter` mặc định là một hàng cuộn ngang (như `--scroll` hiện nay). Modifier mới `--wrap`
giữ cách xuống dòng cũ. `--scroll` giữ lại (không làm gì thêm, tài liệu ghi "mặc định từ 1.18"). Từ 768px trở lên
vẫn xuống dòng như trước. Thay đổi giao diện: ghi trong CHANGELOG.

## H4. Swatch nhận màu bất kỳ (mục 86, P2)

- Tài liệu `at-swatch`: `--at-swatch` nhận mọi màu (`#hex` cũ của dữ liệu), không chỉ `--at-color-category-N`.
- Biến mới `--at-swatch-on` (mặc định `var(--at-color-category-on)`) là màu dấu check. Với màu sáng, đặt
  `--at-swatch-on: var(--at-color-text)` hoặc `#000`. Ghi yêu cầu tương phản: dấu check cần 3:1 trên màu đó;
  vòng chọn (outline primary bao quanh, có khoảng hở) không phụ thuộc màu tự chọn.
- Ví dụ mới `custom.html` "Custom colours": 3 ô `#6b3ff2`, `#f5c518` (dấu check đen), `#0e7c66`.
- Guide (mục "Mở rộng" của swatch hoặc foundations/color): cách đổi mã hex cũ sang màu phân loại gần nhất
  (so khoảng cách màu với 8 màu `category`, ví dụ code JS / PHP ngắn).

## H5. Metric có dòng ghi chú; thẻ là link không gạch chân (mục 87, P3)

- `at-metric__hint`: chữ xs, `text-muted`, `tabular-nums`, không màu tone, dưới số (cùng chỗ `__delta`; có thể có cả hai).
- `a.at-card` (thẻ là link): không gạch chân, chữ màu `text`; hover viền `border-strong` và nền `surface-hover`;
  focus-visible vòng `focus-ring` 2px. Ví dụ metric mới `link.html` "Clickable metric": `a.at-card` chứa
  `at-metric` có `__hint` ("0% · 1.472 mất kết nối").

## H6. `at-tabs--pills` deprecated (mục 89, P1)

- CSS `--pills` giữ nguyên tới 2.0. Meta tabs: bỏ ví dụ `pills`; modifier `pills` ghi deprecated (trường `deprecated`
  mới trong meta, hiển thị trên trang docs và `ai/components/tabs.md`: "Deprecated since 1.18: use segmented,
  quick-filter or preset").
- Sửa chữ: tabs `avoid` (bỏ "or pills"), `mistakes.bad` giữ nguyên ý; segmented `avoid` bỏ "or pills".
- Checker rule mới **AT-TABS-01** (warn, category style): `at-tabs--pills` (gợi ý segmented / quick-filter /
  preset), và `at-tabs__tab` có `aria-pressed` hoặc nằm trong `role="group"` (dấu hiệu dùng tabs làm bộ lọc / nút).
- Không còn ví dụ hay guide nào trong repo dùng `at-tabs--pills` (trừ test của chính CSS deprecated).

## H7. Pattern list: số bộ lọc trên hàng (mục 90, P1)

`patterns/list.md` (template ai-gen) và guide `scenarios/filter` (en/vi) ghi quy tắc: hàng lọc gồm ô tìm và tối đa
2 ô lọc hay dùng nhất; các ô còn lại vào nút "Bộ lọc khác" có số đếm "(n)" số bộ lọc đang áp dụng, mở popover
(tối đa 4 ô) hoặc drawer (từ 5 ô). Popover / drawer không tự mở khi đang lọc. Ví dụ đi kèm ở H8.
Không thêm cảnh báo checker (đếm ô trên một hàng dễ báo sai).

## H8. Drawer giữ header / footer; bộ lọc trong drawer (mục 91, P2)

- Drawer modal: khung là cột flex, `overflow: hidden`; `__body` `flex: 1`, `min-height: 0`, `overflow-y: auto`,
  `overscroll-behavior: contain`. Header và footer luôn thấy. Cũng đúng khi header / body / footer nằm trong một
  `<form>` con trực tiếp của drawer (form cũng là cột flex, `min-height: 0`). Drawer trong luồng trang (không JS) giữ
  nguyên.
- Pattern list thêm ví dụ "Filters in a drawer" (`patterns/list.md`): nút `at-btn` "Bộ lọc khác" + `at-badge` số đếm,
  drawer có form, footer "Xoá lọc" / "Áp dụng".
- Ô chọn trong hàng lọc: giữ `max-inline-size: 16rem` đã có (quyết định đã chốt từ 1.16), không đổi.

## H9. Khoá cuộn trang khi có modal (mục 92, P1)

Trong `base.css` (không layer, như `[hidden]`): `:root:has(dialog:modal) { overflow: hidden; }` và
`:root { scrollbar-gutter: stable; }` để trang không giật khi thanh cuộn ẩn (Windows). Dialog và thân drawer
`overscroll-behavior: contain`. Không cần JS (`:has` có ở mọi trình duyệt DS hỗ trợ).

## Kiểm thử

- Lint (vitest): H1 regex không báo; H2 bốn loại ở trên (so sánh không báo, `check_plain($class)` đọc phép gán, helper `@adtrue-ui-classes` không báo, `$line[1]` vẫn báo kèm fix mới); H6 AT-TABS-01 ba trường hợp.
- CSS (Playwright, `cloud-feedback-3h.spec.ts`): H3 hàng một dòng ở 375px, `--wrap` xuống dòng, ≥768px xuống dòng;
  H4 `--at-swatch-on`; H5 hint, `a.at-card` không gạch chân; H8 footer trong khung nhìn khi body dài (cả bản `<form>`);
  H9 `scrollY` không đổi khi lăn chuột trên nền mờ của drawer đang mở, `documentElement` overflow hidden.
- ai-gen: decision tree không còn "pills"; `ai/components/tabs.md` có "Deprecated"; list pattern có quy tắc 2 ô.
- Hồi quy: `pnpm check` xanh.
