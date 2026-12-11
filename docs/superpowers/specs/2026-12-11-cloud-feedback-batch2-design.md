# Góp ý AdTRUE Cloud, đợt 2: toàn bộ phần còn lại

Ngày: 2026-12-11. Trạng thái: chờ duyệt.
Nguồn: `adtrue.cloud/.claude/worktrees/ui-pilot/.tools/ui/adtrue-ui-feedback.md`.
- Đợt 1 (ý 1–4, 6, 7, 14–18, 28, 30, 33) nằm trong `2026-12-11-cloud-feedback-fixes-design.md`.
- Ý 47 (`at-table--sticky-last-col`) đang làm, chưa commit.
- Spec này gồm **mọi ý còn lại**: 5, 8–13, 19–27, 29, 31, 32, 34–46, 48–50.

## Vì sao

Pilot AdTRUE Cloud đang tự vá các chỗ thiếu của DS bằng CSS, JS hoặc bảng dữ liệu riêng (tiền tố `cloud-`, `tc-tree-`). Mỗi bản vá là một lỗ mà dự án sau cũng sẽ gặp lại. Mục tiêu của đợt này là pilot xoá được các bản vá đó.

Có một phát hiện nặng hơn góp ý mô tả (ý 32). `check --migrate` hoàn toàn không báo `<span class="material-symbols-outlined">edit</span>`, vì tên icon Material nằm trong nội dung thẻ, không nằm trong class. Vì vậy 113 icon Material của Cloud đi qua checker mà không có cảnh báo nào.

## Chia nhóm và thứ tự

Spec này gồm nhiều phần độc lập. Mỗi nhóm có **một kế hoạch riêng, một changeset riêng**, làm theo thứ tự dưới đây. Nhóm trước không chờ nhóm sau. Nhóm sau chỉ dựa vào nhóm trước ở những chỗ ghi rõ.

| Nhóm | Ý | Loại |
|---|---|---|
| **A. Sửa nhỏ** | 23, 27, 42, 44, 48, 11, 21, 29, 43, 45, 26, 8, 35, 38, 39 | CSS, token, recipe, tài liệu |
| **B. Checker** | 32, 49, 5, 50, 41 | `@adtrue/lint` |
| **C. Component mở rộng** | 9, 10, 12, 13, 19, 46, 25, 37 | CSS, JS, React |
| **D. Biểu đồ và timeline** | 22, 24, 20 | CSS, JS, React, pattern |
| **E. Công cụ** | 31, 40 | `@adtrue/lint` (lệnh mới) |
| **F. Recipe Drupal 7 đầy đủ** | 34, 36 | recipe |

Lý do xếp thứ tự (quyết định của Claude):
- **A trước tiên**: nhỏ, gỡ được nhiều bản vá nhất của pilot.
- **B** sửa số liệu của checker mà pilot đang dựa vào để đo tiến độ.
- **C, D** là component mới, tốn công hơn.
- **E, F** có ích nhưng pilot đã có công cụ / code tạm thay thế.

## Mục tiêu, không làm, chống mục tiêu

**Mục tiêu**
- Mỗi ý trong góp ý có một lời giải trong DS (class, token, behavior, lệnh hoặc tài liệu), để pilot gỡ được bản vá riêng tương ứng.
- `check --migrate` báo đủ: icon Material, thư viện vendor bị loại đúng, code theme cũ được đếm riêng.
- Recipe Drupal 7 đi được từ đầu đến bước gỡ Tabler mà không cần tự viết theme function.

**Không làm**
- Không ship toàn bộ ~5000 icon Tabler. Dự án tự sinh sprite bằng lệnh của nhóm E.
- Không làm kéo thả bằng JS (ý 19, 46). DS chỉ cấp tay nắm, trạng thái và style. Việc kéo thả do dự án làm (Drupal `tabledrag`, thư viện riêng).
- Không làm thư viện bản đồ địa lý (ý 22). "Bản đồ" ở đây là lưới ô (tile map), không phải map địa lý.
- `fix --tokens` (ý 40) không tự đổi giá trị không khớp chính xác. Giá trị gần đúng chỉ được báo.

**Chống mục tiêu**
- Không đổi giao diện của chỗ nào đang dùng, trừ khi ghi trong mục "Thay đổi giao diện" của changeset (ý 43, 38).
- Không có cặp chữ / nền nào dưới 4.5:1, không có viền focus / đồ hoạ nào dưới 3:1.
- Không gradient ngoài logo. Hoạ tiết (ý 24) và tay nắm (ý 46) dùng SVG `mask`, không dùng `*-gradient`.
- Không tải tài nguyên ngoài lúc chạy.
- Không đổi tên hay xoá class, token, rule ID.

## Ràng buộc

- TDD, `pnpm check` xanh, chạy `pnpm ai`, thêm changeset.
- Changeset đợt 1 (`cloud-feedback-fixes.md`) chưa phát hành, nên nhóm A có thể đi cùng bản minor kế tiếp.
- Component, biến thể hay behavior mới đều có đủ:
  - ví dụ HTML (`examples/*.html`), React (`packages/react/examples`), `meta.ts`;
  - trang docs tiếng Anh và tiếng Việt;
  - test trình duyệt (`packages/css/test/browser`);
  - test React.
- Tên tiếng Anh ở mọi nơi, nội dung `/vi` tiếng Việt.
- Recipe Drupal sửa ở nguồn `tools/ai-gen/templates/recipes/drupal7/`, không sửa `ai/`. Test PHP ở `tools/ai-gen/test/drupal7/`.
- Mốc responsive dùng mốc sẵn có: 768px, 1024px.
- Không commit khi chưa được yêu cầu.

## Các cách đã cân nhắc

**Ý 44, tabs trong hàng công cụ.** Người dùng chọn **(b)**.
- (a) Tự bỏ margin khi tabs không có panel. Không chọn, vì mọi tabs điều hướng đang dùng sẽ dính sát nội dung.
- **(b) Thêm modifier `at-tabs--flush`.** Không ảnh hưởng chỗ nào đang dùng.

**Phạm vi của đợt 2.** Người dùng chọn đưa toàn bộ backlog vào, thay vì chỉ 7 ý ban đầu.

**Ý 42, chữ trên màu biểu đồ.** Quyết định của Claude.
- **Chọn: token `--at-color-chart-N-on`, mỗi màu chọn chữ trắng hoặc `#0b0e14`.** Số đo:
  - Chế độ sáng: chart-1, 6, 7, 8 dùng chữ trắng (7.27 / 4.70 / 4.71 / 4.76). Chart-2, 3, 4, 5 dùng chữ tối (5.25 / 5.25 / 5.13 / 6.06).
  - Chế độ tối: cả tám màu dùng chữ tối (≥ 7.10).
- Không chọn hai cách sau:
  - Token "luôn trắng" như pilot đề xuất, vì chữ trắng trên 4 màu vẫn dưới 4.5:1.
  - Làm tối bảng màu, vì đổi màu mọi biểu đồ đang có.

**Ý 32, icon Material.** Quyết định của Claude.
- **Chọn: gộp bảng đổi tên thành một nguồn trong `migrate-map.json`, và phát hiện markup Material.** Bảng gồm:
  - 190 tên Material và 140 tên FA4 lấy từ bảng của pilot (`sites/all/modules/custom/adtrue_ui/icons/map.json`). Đã đối chiếu: mọi tên đích có trong Tabler outline;
  - 58 tên trong `RENAMED_ICONS`, không mâu thuẫn với bảng của pilot;
  - 22 mục FA hiện có. Riêng `fa-tags` đổi đích từ `tag` sang `tags`.
- Không chọn cách chỉ thêm prefix `material-`, vì cách đó không gợi ý được tên Tabler.

**Ý 23, lọc bằng nút bật / tắt.** Quyết định của Claude.
- **Chọn: hỗ trợ cả hai chỗ.**
  - Pills nhận `aria-pressed`. Pills hợp với nhóm chọn một.
  - `at-chip__label` dùng được trên `<button aria-pressed>` / `<a aria-current>`. Chip hợp với lọc nhiều tag.
- Không chọn làm component "filter button" riêng.

**Ý 24, hoạ tiết sọc.** Claude đề xuất, người dùng chọn giữ SVG.
- **Chọn: SVG `mask` data URI** (như mũi tên của `at-select`). Cách này giữ đúng luật "không gradient".
- Không chọn `repeating-linear-gradient` như Cloud đang dùng, vì phạm luật gradient đã chốt.

**Ý 25, icon dùng trong CSS.** Quyết định của Claude.
- **Chọn: file riêng `adtrue-icons.css`, chỉ nạp khi cần.** File chứa `--at-icon-<tên>` cho các icon trong sprite.
- Không chọn đưa vào `adtrue.css`, vì sẽ thêm khoảng 30 KB cho mọi trang.

**Ý 49, thư viện vendor.** Quyết định của Claude.
- **Chọn: bỏ qua file `.css` / `.js` có header giấy phép** (`/*!`, `@license`, `@preserve` trong 1 KB đầu), và in số file đã bỏ qua.
- Không chọn bỏ mặc định cả thư mục `assets/`, vì dự án thường để cả CSS của chính mình ở đó.

**Ý 31, icon cho dự án.** Quyết định của Claude.
- **Chọn: lệnh `adtrue-ui icons build`, đọc `@tabler/icons` mà dự án tự cài.**
- Không chọn ship sprite đầy đủ (~5000 icon, vài MB).

## Thiết kế

### Nhóm A. Sửa nhỏ

**A1. Tabs (ý 23, 44)**
- `.at-tabs--flush .at-tabs__list { margin-bottom: 0 }`. React `Tabs` thêm prop `flush`.
- `.at-tabs__tab[aria-pressed="true"]` dùng cùng style với tab đang chọn, ở cả kiểu gạch chân và pills.
- Ví dụ mới "Tabs in a toolbar": pills `--flush` trong `at-stack--row --align-end`, cạnh một select.
- Docs thêm một dòng: nhóm nút lọc trong cùng trang là `<button aria-pressed>`, không có `role="tab"`, không có panel.

**A2. Chip dạng nút / link (ý 23)**
- `at-chip__label` dùng được khi là `<button>` hoặc `<a>`, bọc trong `at-chip` để có màu và cỡ.
- `[aria-pressed="true"]` / `[aria-current="page"]` dùng chung style với `:checked + .at-chip__label`.
- Reset style nút: `font: inherit`, `cursor: pointer`, link `text-decoration: none`.
- Ví dụ "Filter buttons" và "Filter links".

**A3. Grid main / aside (ý 27)**
- Thêm `at-grid--main-aside` (từ 1024px: `minmax(0, 2fr) minmax(0, 1fr)`) và `at-grid--aside-main` (`1fr 2fr`).
- Dưới 1024px là một cột, xếp theo thứ tự trong HTML.
- Ví dụ "Main and aside". Nhóm D dùng bố cục này cho dashboard vận hành.

**A4. Chữ trên màu biểu đồ (ý 42)**
- Thêm token `color.chart-1-on` … `chart-8-on` cho chế độ sáng và tối, giá trị như mục "Các cách", trỏ tới primitive có sẵn.
- Test tương phản theo vòng lặp: mỗi cặp ≥ 4.5:1 ở cả hai chế độ.
- Trang docs Color có thêm cột "on".

**A5. Select trong hàng lọc (ý 48)**
- `.at-stack--row > .at-field:has(> .at-select)`, kể cả trường hợp lồng như luật sẵn có, được giới hạn `max-inline-size: 16rem`.
- `.at-stack--row > .at-select` được `width: auto` và cùng mức giới hạn.
- `select.md` và `ui-patterns/data-tables` ghi: "In a filter row, wrap the select in `at-field`; it stops at 16rem".

**A6. Skip link (ý 11)**
- Thêm `at-skip-link`: link đầu tiên trong `at-shell`, trỏ tới `#content` (`at-shell__main`).
- Ẩn như `at-sr-only` cho tới khi nhận focus. Khi có focus thì hiện ở góc trên trái, trên topbar (`--at-z-toast`), nền `surface`, viền focus đạt 3:1.
- React `AppShell` tự in skip link. Nhãn mặc định đặt theo quy ước nhãn mặc định đang có trong `packages/react` và đổi được bằng prop.
- Recipe `page.tpl.php` và các ví dụ app-shell có skip link.

**A7. Progress theo màu (ý 21)**
- Thêm `at-progress--success|warning|danger|info`: thanh dùng `--at-color-<c>-filled`.
- React `Progress` có prop `color`.
- Test: thanh đạt 3:1 so với nền rãnh ở cả hai chế độ.

**A8. Dòng list là link (ý 29)**
- `a.at-list__body`: cả phần thân dòng bấm được. Chữ giữ màu `text`, không gạch chân. Tiêu đề gạch chân khi hover.
- Khi hover, dòng có nền `surface-hover` (`.at-list__item:has(> a.at-list__body:hover)`). Viền focus vẽ trên dòng (`:has(> a.at-list__body:focus-visible)`).
- `at-list__actions` vẫn là phần tử riêng cạnh link, không lồng phần tử tương tác.
- Ví dụ "Linked rows".

**A9. Link thường trong `.at-root` (ý 43)**
- Luật màu link đổi từ `a:not([class])` thành link không mang class `at-*` (`:not([class^="at-"]):not([class*=" at-"])`). Vẫn bọc trong `:where`, độ ưu tiên 0.
- Luật link trong bảng (`table.css`) đổi theo cùng cách.
- Quy ước gạch chân ghi vào docs Typography / content:
  - link trong đoạn văn giữ gạch chân (WCAG 1.4.1: không chỉ phân biệt bằng màu);
  - link trong bảng / list chỉ gạch chân khi hover, như bảng đang làm.
- Thay đổi giao diện: link có class của host (`class="active"`) đổi từ xanh của trình duyệt sang `--at-color-link`.

**A10. Segmented dạng link (ý 45)**
- `a.at-segmented__label[aria-current="page"]` trong `.at-segmented__item`: dùng để đổi view qua URL (`?range=`), không cần JS.
- Trạng thái chọn dùng chung style với `:checked + label`.
- Docs tabs và segmented thêm một dòng ranh giới:
  - cùng trang, đổi query hoặc view thì dùng segmented / pills;
  - sang trang khác thì dùng tabs.

**A11. Thanh nút dính đáy (ý 26)**
- Thêm `at-form-actions`: hàng nút cuối form, căn phải, `gap` 8px.
- `at-form-actions--sticky`: `position: sticky; bottom: 0`, nền `surface`, viền trên, padding theo token. Ở `at-shell--fit` thì dính trong `at-shell__main`.
- Ví dụ trên form dài. Recipe Drupal dùng cho `form-actions` (xem F).

**A12. Recipe: mẫu `page.tpl.php` (ý 8)**
- Bọc breadcrumb, `$messages`, `at-page-header`, `$tabs` trong `<div class="at-stack">`, khoảng cách mặc định của stack.
- Test render PHP khẳng định có thứ tự và wrapper này.

**A13. Recipe: nút là `<button>` (ý 35)**
- `ADTRUE_THEME_button` in `<button type="submit" name value>`, nhãn nằm trong `at-btn__label`, nhãn đã qua `check_plain`.
- Thêm `#adtrue_icon` (tên Tabler) để in icon trước nhãn.
- Ghi lý do: Drupal 7 nhận nút bấm qua `name` / `value` trong `$_POST`, `<button>` gửi đủ hai giá trị này.
- Test render PHP.

**A14. Link chữ và nút trong page header (ý 38)**
- Docs `page-header`:
  - hành động chính của trang (tối đa một, ví dụ "Thêm màn hình") là `at-btn` filled;
  - hành động phụ ("Xuất báo cáo") là `at-page-header__link`.
- Recipe `menu_local_action`: action đầu tiên là `at-btn at-btn--filled`, các action sau là `at-page-header__link`. Đặt `#adtrue_secondary` trên link để ép thành link chữ.
- Thay đổi giao diện: local action đầu tiên thành nút.

**A15. Recipe: bước gỡ Tabler (ý 39)**
- `migrate-from-tabler-bootstrap.md` thêm mục "5. Remove Tabler".
- **Điều kiện:** các trang theme mới không còn AT-MIGRATE-01.
- **Các bước:**
  1. Bỏ CSS / JS của Tabler / Bootstrap.
  2. Nạp `adtrue-reset.css` **trước** `adtrue.css`.
  3. Nạp `adtrue-scheme.js` trong `<head>`, trước CSS.
  4. Thêm menu Light / Dark (`components/color-scheme.md`).
  5. `check` hết AT-FONT-01.
- **Kiểm tra:** `body` margin, font của `input` / `button`, margin `p` / `dl` / `ul`, màu `hr`, link có class của host (A9). Kiểm tra tương phản ở cả hai chế độ.
- `drupal7-tabler.md`: mục Install chỉ cách nạp `adtrue-reset.css` (`drupal_add_css`, `weight` thấp hơn) và `adtrue-scheme.js` (`drupal_add_js`, scope header).

### Nhóm B. Checker (`packages/lint`)

**B1. Icon Material (ý 32)**
- `migrate-map.json`:
  - thêm các mục `kind: "icon"`, `source: "material"`, `from` là tên Material, `to` là tên Tabler;
  - bổ sung FA4 từ bảng của pilot;
  - sửa `fa-tags` thành `tags`.
- `RENAMED_ICONS` đọc từ các mục Material của map, không còn là bảng chép tay.
- **Mục Material không dùng để tra class.** Lý do: `badge` và `description` trùng với `from` của mục class, và `close` / `check` dễ trùng class của host. Tra class chỉ xét mục không phải icon, hoặc icon có `source: "fa4"`.
- **Phát hiện trong `--migrate`:**
  - Đối tượng: phần tử có class `material-symbols-outlined|rounded|sharp` hoặc `material-icons` và các biến thể `-outlined|-round|-sharp|-two-tone`. Báo AT-MIGRATE-01 tại class đó.
  - Nội dung là một tên đơn và có trong map: gợi ý tên Tabler.
  - Tên lạ, nội dung PHP hay nội dung rỗng: gợi ý chung.
  - Áp dụng cho HTML, template PHP (gồm `.inc` / `.module`), chuỗi HTML trong `.js`.
- **Test:**
  - `edit` gợi ý `pencil`;
  - tên lạ ra gợi ý chung;
  - nội dung PHP ra gợi ý chung;
  - `class="badge"` vẫn ra gợi ý của Bootstrap;
  - test "map covers every legacy class" vẫn xanh.

**B2. Thư viện vendor (ý 49)**
- File `.css` / `.js` có `/*!`, `@license` hoặc `@preserve` trong 1 KB đầu được bỏ qua như `*.min.*`, trừ khi được truyền thẳng làm đối số.
- Cuối kết quả in "skipped N vendor files (license header)". `--ignore` và `.adtrue-uiignore` giữ như cũ.
- Docs của lệnh `check` có ví dụ `.adtrue-uiignore` cho `assets/vendor/`.

**B3. Comment bỏ qua dòng (ý 5)**
- `adtrue-ui-ignore-next-line [RULE-ID …]` trong comment của mọi ngôn ngữ đã quét: `//`, `/* */`, `<!-- -->`, `{# #}`, `<?php // ?>`.
- Không ghi rule thì bỏ mọi rule ở dòng kế tiếp.
- Comment ghi rule ID không tồn tại thì báo cảnh báo.
- Mẫu test lấy đúng ví dụ của góp ý: `array_diff($own, array('btn', 'btn-primary'))`.

**B4. Code của theme cũ (ý 50)**
- Comment `adtrue-ui: legacy-theme` trong 20 dòng đầu của file, hoặc glob trong mục `[legacy]` của `.adtrue-uiignore`, đánh dấu file chỉ dùng cho theme cũ.
- Với `--migrate`, các file này không tính là lỗi. Kết quả in một dòng riêng: "legacy theme: N files, M findings".
- `check` thường bỏ qua chúng.
- Docs recipe migrate ghi rõ: xoá dấu này khi gỡ theme cũ.

**B5. Biến `--adtrue-*` còn thiếu đích (ý 41)**
- Bảng đổi `--adtrue-c-*` đã có từ đợt 1. Còn 6 biến chưa có đích. Đích đề xuất (quyết định của Claude):

| Biến | Đích |
|---|---|
| `--adtrue-cyan` | `--at-color-chart-3` |
| `--adtrue-orange` | `--at-color-chart-5` |
| `--adtrue-pink` | `--at-color-chart-6` |
| `--adtrue-flat-fill` | `--at-color-surface-subtle` |
| `--adtrue-flat-fill-hover` | `--at-color-surface-hover` |
| `--adtrue-flat-shadow` | `--at-shadow-xs` |

- Người làm so màu thực tế trong theme cũ trước khi chốt.

### Nhóm C. Component mở rộng

**C1. Sidebar nhiều cấp (ý 9)**
- Cấu trúc: `details.at-sidebar__group > summary.at-sidebar__item` cùng `ul` chứa `a.at-sidebar__subitem`.
- Mục con đang chọn có `aria-current="page"`. Nhóm chứa nó có thuộc tính `open` do server in.
- Khi sidebar thu gọn: hover / focus vào nhóm mở flyout bên phải, dùng định vị như `at-sidebar__tooltip`. Phím Esc đóng flyout và trả focus.
- Token màu dùng bộ `--at-color-sidebar-*` có sẵn.
- React `Sidebar` thêm `SidebarGroup` / `SidebarSubitem`.
- Recipe Drupal in nhóm từ cây menu (xem F2).

**C2. Media cho video / audio (ý 10)**
- `video.at-media__image` / `audio` trong `at-media__frame`.
- AT-ARIA-01 nhận `aria-label` hoặc `aria-labelledby` thay `alt` cho `video` / `audio`.
- Thêm trạng thái `at-media--processing` (spinner, nhãn "đang transcode") và `at-media--error` (icon, nhãn) qua `at-media__status` nằm đè lên khung.
- React `Media` có prop `status`.

**C3. Combobox một giá trị, gửi khoá (ý 12)**
- `at-combobox` nhận `<select class="at-combobox__native">` (một giá trị), như `at-multiselect__native`.
- Behavior dựng ô gõ và listbox từ `option`. `optgroup` thành nhóm có tiêu đề, dùng cho đường dẫn cây vị trí.
- Giá trị gửi đi là `value` của select gốc.
- Danh sách dài (hàng nghìn mục):
  - chỉ render tối đa 100 kết quả khớp;
  - dòng cuối ghi "gõ thêm để thu hẹp";
  - tìm kiếm bỏ dấu tiếng Việt (dùng `fold` có sẵn).
- Không có JS thì select gốc vẫn hiện và dùng được.
- React `Combobox` thêm chế độ `options` có `value`.

**C4. Timepicker có giây (ý 13)**
- `data-seconds` cho định dạng `HH:mm:ss`. Danh sách bước vẫn theo phút. Gõ tay được giây.
- Luôn hiện 24 giờ, không theo ngôn ngữ máy. Ô hiện tại đã là ô chữ, nên docs ghi rõ không dùng `<input type=time>`.
- React `TimePicker` có prop `seconds`.

**C5. Tree đầy đủ hơn (ý 19)**
- `at-tree__check`: checkbox trong mỗi hàng. Với `data-at-tree-check`, behavior đặt `indeterminate` cho nhánh chọn một phần, và tick / bỏ tick cả nhánh.
- `at-tree__actions`: chỗ đặt nút thao tác cuối hàng. Hiện khi hover hoặc `:focus-within`, luôn hiện trên màn cảm ứng.
- `at-tree__count`: badge số đếm.
- Chọn một nút: `aria-selected` theo cách của listbox. `data-at-tree-select="single"` dùng cho ô "Phát trên".
- Kéo thả: dùng tay nắm C6 và các trạng thái `[data-dragging]`, `[data-drop-target]`, `[data-drop="before|after|inside"]`. Không có JS kéo thả (xem "Không làm").

**C6. Tay nắm kéo (ý 46)**
- Thêm `at-drag-handle`: nút chứa icon `grip-vertical` (thêm vào sprite, vì DS dùng nó), `cursor: grab`, viền focus, nhãn đọc màn hình bắt buộc.
- Trạng thái chung cho `at-table`, `at-list`, `at-tree`:
  - `[data-dragging]`: dòng mờ, bóng `--at-shadow-md`;
  - `[data-drop-target]`: viền primary 2px phía trên / dưới.
- Ví dụ gắn với `tabledrag` của Drupal nằm trong recipe F.

**C7. Icon dùng trong CSS (ý 25)**
- Bản build sinh thêm `adtrue-icons.css`: `--at-icon-<tên>: url("data:image/svg+xml,…")` cho mọi icon trong sprite.
- Kèm class `.at-icon-mask` (`mask: var(--at-icon) center / contain no-repeat; background: currentColor`).
- File không nằm trong `adtrue.css`. Docs Icons ghi rõ cách nạp và trường hợp dùng (nhãn bị lọc mất `<svg>`).

**C8. `AdtrueUI.confirm()` (ý 37)**
- Hàm `confirm({ title, text, danger, ok, cancel }): Promise<boolean>`, xuất cạnh `toast`.
- Hàm dựng `dialog.at-confirm` theo markup của component confirm, mở bằng `showModal`, giữ focus trong hộp và trả focus về chỗ cũ (`restoreFocus`). Esc và nút Huỷ trả `false`.
- `danger: true` thì nút OK là `at-btn--danger`, focus đầu tiên vào nút Huỷ.
- React đã có `Confirm`, nên docs chỉ thêm ví dụ JS.

### Nhóm D. Biểu đồ và timeline

**D1. Heatmap và tile map (ý 22)**
- **`at-chart--heatmap`:** lưới `at-chart__cells`, ví dụ 7 × 24.
  - Mỗi ô có `data-level="0..4"`. Màu là 5 bậc `color-mix` từ `--at-color-primary` và `surface`, khai báo sẵn trong CSS.
  - Có chú giải bậc màu. Mỗi ô có `aria-label`.
  - Có `at-sr-only` table làm bản thay thế cho trình đọc màn hình.
- **`at-chart--tiles`:** lưới ô vuông, mỗi ô là `<a>` / `<button>` có màu trạng thái `at-chart-status-*`, có chú giải và `aria-label`.
- Kiểm tra bậc màu đậm nhất / nhạt nhất đạt 3:1 so với nền ở cả hai chế độ. Không có chữ trên ô, hoặc nếu có thì dùng token `-on` của A4.
- Behavior `chart` sẵn có không cần đổi. React `Chart` có `type="heatmap" | "tiles"`.

**D2. Timeline lịch phát (ý 24)**
- Thêm component mới `at-schedule`, không sửa `at-timeline` vì đó là dòng sự kiện dọc, khác loại.
- Cấu trúc: `at-schedule__lane`, trong đó có `at-schedule__block` đặt bằng `--at-start` / `--at-end` (phút trong ngày). Màu khối lấy từ `chart-N`, chữ dùng `chart-N-on` (A4).
- Các biến thể:
  - `--pending`: hoạ tiết sọc bằng SVG mask chồng lên;
  - `--default`: viền nét đứt;
  - `--gap`: khoảng trống.
- Vạch giờ: `data-ticks="1|3"`, vẽ bằng `background` SVG data URI lặp theo `background-size`, không gradient.
- Thêm token `--at-pattern-hatch` (SVG data URI) dùng chung cho hoạ tiết.
- Màn hẹp: lane cuộn ngang trong khung.
- React `Schedule`.

**D3. Pattern "Operations dashboard" (ý 20)**
- Thêm `ui-patterns/operations-dashboard` (tên tiếng Anh, nội dung tiếng Việt):
  - lưới `at-grid--main-aside` (A3), nhiều khối theo dõi;
  - mỗi khối là `at-chart at-card` trả lời một câu hỏi;
  - trạng thái trực tiếp ở trên cùng, có thời điểm cập nhật;
  - danh sách thông báo dùng A8.
- Pattern tổng quan hiện có ghi rõ phạm vi của mình (tổng quan đơn giản) và trỏ sang pattern mới.

### Nhóm E. Công cụ

**E1. `adtrue-ui icons build` (ý 31)**
- Cú pháp: `adtrue-ui icons build --names a,b,c | --scan <paths> --out <file>`.
  - Đọc SVG từ `@tabler/icons` mà dự án tự cài. `@adtrue/lint` không thêm phụ thuộc này. Thiếu gói thì in hướng dẫn cài.
  - Sinh sprite `#at-icon-<tên>`, nét 1.5 như sprite của DS.
  - `--scan`: gom tên icon dùng trong `<use href="…#at-icon-x">` và trong `fix` của AT-MIGRATE-01.
- Trùng tên với sprite của DS thì vẫn sinh. Docs ghi thứ tự nạp.
- Docs AT-ICON-01 bỏ câu "ships no tool for project icons".

**E2. `adtrue-ui fix --tokens` (ý 40)**
- Cú pháp: `adtrue-ui fix --tokens <paths> [--write]`. Mặc định in diff, `--write` mới ghi file.
- Chỉ đổi khi khớp chính xác:
  - px bằng đúng một `--at-space-*` hoặc `--at-font-size-*` (theo thuộc tính);
  - hex bằng đúng giá trị của một token ngữ nghĩa duy nhất ở chế độ sáng;
  - `--adtrue-*` có `to` trong `migrate-map.json`.
- Giá trị gần đúng không đổi, chỉ báo token gần nhất và độ lệch.
- Chỉ sửa file CSS. Template không đổi.
- Test bằng file mẫu: lần chạy thứ hai không đổi gì thêm.

### Nhóm F. Recipe Drupal 7 đầy đủ

**F1. Theme function còn thiếu (ý 34)**
- Thêm vào `tools/ai-gen/templates/recipes/drupal7/template.php`:

| Theme function | Sinh ra |
|---|---|
| `password` | `at-password-input` |
| `file` | `at-upload` |
| `container` | `form-wrapper`; `form-actions` → `at-form-actions` (A11) |
| fieldset `#collapsible` | accordion |
| `table` | `data-label` cho mỗi ô từ tiêu đề; `tabledrag` có tay nắm C6 |
| `pager` | `at-pagination`, giữ query |

- Người làm đọc code pilot đã viết trong `adtrue.cloud` (module `adtrue_ui`) để tham khảo, nhưng viết lại theo quy ước của recipe và có test render PHP cho từng hàm.

**F2. `preprocess_page` từ cây menu (ý 36)**
- Ví dụ dùng `menu_tree_page_data()`:
  - nhóm thành `at-sidebar__section` / `at-sidebar__group` (C1);
  - số đếm vào `at-sidebar__count` qua hook nhỏ do dự án cài;
  - mục đang chọn theo cả path và query (`?type=video`).
- Test render PHP với cây 3 cấp.

## Để lại cho người làm
- **React `Tabs` có cần chế độ nút lọc riêng không**, hay nút lọc dùng `Chip` dạng nút. Chọn cách ít API mới nhất và ghi trong changeset.
- **Bảng tên icon của pilot:** chép một lần vào `migrate-map.json` bằng script nhỏ. Không phụ thuộc repo Cloud lúc chạy.
- **Nhãn mặc định của skip link, trạng thái media, dòng "gõ thêm để thu hẹp":** theo quy ước nhãn mặc định hiện có trong JS / React.
- **Thứ tự tách kế hoạch trong mỗi nhóm:** có thể chia nhỏ hơn, miễn là mỗi kế hoạch kết thúc với `pnpm check` xanh.
- **Ảnh chụp docs:** cập nhật baseline nếu test ảnh báo do ví dụ mới.
- **Kiểm tra `aria-pressed` / `aria-current` mới ở `forced-colors`:** trạng thái chọn phải nhìn thấy được.
