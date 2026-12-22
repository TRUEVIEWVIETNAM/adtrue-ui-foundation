# Nhật ký thay đổi

Mọi gói `@adtrue/*`, file zip dist và gói `@adtrue/ui` chung một số phiên bản. Mỗi bản phát hành có trên GitHub Releases kèm tarball từng gói và file zip dist.

**Chính sách phiên bản:**

- **patch** (1.3.0 → 1.3.1): chỉ sửa lỗi.
- **minor** (1.3 → 1.4): thêm component, token, prop, rule mới; được chỉnh giá trị hiển thị (màu, kích thước). Không đổi tên, không bỏ class, token, prop hay rule ID nào.
- **Đổi tên:** tên cũ vẫn chạy ít nhất một bản minor, và `adtrue-ui check` báo kèm tên mới.
- **Bỏ hẳn:** chỉ ở bản major (2.0).
- **Ghi chú phát hành:** bản minor có chỉnh giá trị hiển thị thì có mục "Thay đổi giao diện"; bản major có mục "Breaking".

## 1.19.1 (2026-12-22)

Sửa ba lỗi từ góp ý AdTRUE Cloud (mục 93, 96, 100). Sản phẩm không cần sửa markup.

**Thay đổi giao diện**

- **Preset (`at-preset--tiles`):** ô tối thiểu 120px thay cho 140px, nên trên điện thoại 375px có hai cột thay vì một. Trên màn hình rộng, một hàng có thể chứa nhiều ô hơn.
- **Bảng (`table.css`):** hai góc dưới bo theo góc bảng, nên nền của dòng cuối (dòng chẵn, đang hover, cột ghim) không còn lòi ra ngoài viền. Góc bo nằm ở dòng hiện cuối cùng, kể cả khi sau nó có dòng ẩn. Dòng này cũng không còn đường kẻ dưới chồng lên viền bảng khi dòng chi tiết cuối đang đóng. Bảng trong `at-card--flush` và bảng xếp thẻ trên điện thoại giữ nguyên.

**JS (`@adtrue/js`)**

- **Inline edit:** trình đọc màn hình nghe "Đã lưu" trên trang tiếng Việt và "Saved" trên trang ngôn ngữ khác, theo `lang` gần nhất; trang không có `lang` vẫn nghe "Đã lưu". Trước đây luôn là "Đã lưu".

## 1.19.0 (2026-12-21)

Làm giàu design system để các team không còn thiếu component hay thiếu state: bộ state chuẩn và test độ phủ, trả hết nợ state, 17 component và 5 pattern còn thiếu so với Carbon và Ant Design, rà các component tự chế. Không có breaking change: thứ không còn khuyên dùng vẫn chạy tới bản 2.0.

**Thay đổi giao diện**

- Ô `readonly` của họ ô nhập (input, textarea, select, search, number, password, pin, tags, các picker, combobox) có nền `--at-color-bg-readonly` (sáng `#f6f8fb`, tối `#161b28`) và viền trong suốt thay cho nền trắng; phần tương tác (nút tăng giảm, hiện mật khẩu, xoá, mở lịch, mũi tên select) ẩn đi.
- Control chọn chỉ đọc (checkbox, switch, chip, radio, card, segmented, slider, swatch) giữ màu primary của dấu tích, không hover, không mờ như disabled.
- Checkbox bị tắt mà vẫn được chọn hiện dấu tích màu chữ phụ thay vì trông như chưa chọn.
- Tree select chỉ xem: checkbox của cây bị `disabled` (không đổi được trước khi JS chạy), mỗi mục đã chọn có một input ẩn để form vẫn gửi giá trị.

**Khung state**

- 13 state chuẩn, mỗi state một cách viết HTML cố định: `disabled`, `readonly`, `loading`, `selected`, `indeterminate`, `expanded`, `invalid`, `warning`, `success` (thuộc tính mới `data-validation`), `empty`, `skeleton`, `error`, `overflow`. Mỗi nhóm component có state bắt buộc; test độ phủ trong `pnpm check`, danh sách nợ state đã rỗng.
- State dữ liệu (rỗng, đang tải, lỗi tải kèm "Thử lại") cho table, chart, metric, stat-strip, schedule, list, tree, timeline, description-list; skeleton cao bằng dòng có chữ.
- Read-only, invalid, disabled, loading cho các ô nhập và control chọn; `aria-readonly` đặt trên nhóm `role="radiogroup"` với radio, radio-card, segmented, swatch. `warning` / `success` qua `data-validation` và `at-field__hint[data-validation]`.
- Mục điều hướng bị khoá: `<a role="link" aria-disabled="true">` không có `href`; menu có dấu tích `at-menu__check`.
- Docs: trang **States** (Foundations) có lưới component × state.

**Component mới**

- Link, Text (cắt chữ, nút chép), Inline loading, Toggletip, Popconfirm (lời lỗi `at-popconfirm__error`), Result (`at-result__code` cho trang 403, 404, 500).
- Inline edit, Transfer, Tree select, Cascader: cả bốn chạy được khi tắt JS; tìm từ xa qua `data-at-remote` và sự kiện `at:search`.
- Splitter; right panel của app shell (`at-shell__panel`); bảng có dòng tổng, dòng mở rộng, đổi độ rộng cột, nhớ cài đặt cột, Structured list (`at-table--choice`); Contained list.
- Event calendar, Image preview, AI label (`at-field--ai`), Back to top.
- Color picker (ô màu gốc, mã hex, màu gợi ý, dòng tương phản), Mentions (gõ @ để nhắc đồng nghiệp, id gửi trong `mentions[]`).
- React tương ứng: `Link`, `Text`, `InlineLoading`, `Toggletip`, `Popconfirm`, `Result`, `InlineEdit`, `Transfer`, `TreeSelect`, `Cascader`, `Splitter`, `AppShellPanel`, `TableSummary`, `TableExpandCell`, `TableDetailRow`, `EventCalendar`, `ImagePreview`, `AILabel`, `BackToTop`, `ColorPicker`, `Mentions` và các prop `readOnly`, `invalid`, `loading`, `disabled` mới trên component có sẵn.
- Icon mới: `external-link`, `arrow-up`.

**Không còn khuyên dùng (vẫn chạy tới 2.0)**

- `at-error-page`: dùng `at-result` với `at-result__code`. Trang docs có bảng đổi class; React `ErrorPage` đánh dấu `@deprecated`.
- `at-media--processing`, `at-media--error`: dùng `data-state="processing"` / `"error"` trên `at-media`.

**JS (`@adtrue/js`)**

- Behavior mới: `text`, `toggletip`, `popconfirm`, `inline-edit`, `transfer`, `tree-select`, `cascader`, `splitter`, `shellPanel`, `backToTop`, `imagePreview`, `colorPicker`, `mentions`. Hàm mới `isLocked`, `lockedBy`, `normalizeHex`, `contrastRatio`, `formatRatio`.
- Control bị khoá không đổi giá trị: chặn click, phím, kéo; `<select>` chỉ xem chặn cả Alt+↓ / F4 và trả lại giá trị nếu vẫn đổi.
- Danh sách của Combobox, Mentions, Tree select đóng khi Tab ra khỏi ô.

**Checker (`@adtrue/lint`)**

- Rule mới: `AT-STATE-01` (class trạng thái tự chế), `AT-DEPRECATED-01` (cảnh báo modifier hoặc component đã bỏ, gợi ý đổi từng class), `AT-LINK-01`, `AT-TEXT-01`, `AT-RESULT-01`, `AT-INLINE-EDIT-01`, `AT-AI-01`. `AT-ARIA-01` kiểm thêm mục điều hướng bị khoá còn `href`, `aria-readonly` đặt sai chỗ trên radio và các component mới.

**Tài liệu**

- Trang **Coverage**: đối chiếu từng component của Carbon và Ant Design với AdTRUE (đã có hay bỏ và vì sao), mục "Riêng AdTRUE" và "Đã bỏ". Mỗi trang component có dòng "Equivalents".
- Pattern mới: Overflow content, Status indicators, Common actions, Dialogs, Global header. Guide Forms, Data tables, Content, Degraded experiences, Empty states cập nhật.
- Khung ví dụ trong docs giữ overlay đang mở (popover, menu, popconfirm, toggletip) bên trong.

## 1.18.0 (2026-12-15)

Đợt 3 góp ý từ việc migrate AdTRUE Cloud, nhóm G và H (mục 83–92): component chọn nhanh điền sẵn ô của form, drawer và dialog không để trang phía sau cuộn theo, `at-tabs--pills` không còn khuyên dùng, checker có cách viết sạch cho class ghép.

**Thay đổi giao diện**

- `at-quick-filter` trên điện thoại (dưới 768px) mặc định là một hàng vuốt ngang, không còn xuống nhiều dòng (8 mục trước đây cao khoảng 300px). Muốn giữ cách cũ thì thêm `at-quick-filter--wrap`. Hàng có menu "Thêm" (`__more`) vẫn xuống dòng để menu không bị cắt. `--scroll` vẫn nhận nhưng không còn cần. (85)
- Drawer mở dạng modal giữ header và footer trong khung nhìn, chỉ phần thân cuộn, kể cả khi một `<form>` bọc cả ba. (91)

**Component mới**

- `at-preset` (React `Preset`, `PresetItem`; behavior `preset`): hàng nút điền sẵn giá trị hay dùng cho một hoặc vài ô của form ("7 ngày tới", "Sáng", "T2–T6"). Mỗi nút mang `data-at-preset-values` (JSON, khoá là `name` của ô trong form gần nhất); bấm thì đặt giá trị qua API của date picker, time picker, date range, multi-select, combobox khi ô thuộc các component đó, phát `input` / `change` và `at:apply` (React `onApply`). `aria-pressed` theo giá trị đang có trong ô, kể cả khi sửa tay. Nút viền 36px (`--sm` 32px, `--tiles` 52px, điện thoại 44px), nút đang khớp nền tím nhạt và dấu check; dòng phụ `__hint` ghi giá trị sẽ điền. Không JS thì khối ẩn. (88)

**CSS**

- Khoá cuộn trang: khi `at-dialog` hoặc `at-drawer` đang mở dạng modal, trang không cuộn (`overflow: hidden`, giữ chỗ thanh cuộn); dialog và thân drawer có `overscroll-behavior: contain`. Pilot có thể bỏ rule `html:has(dialog:modal)` tự viết. (92)
- `--at-swatch` nhận màu bất kỳ (mã hex đã lưu trong dữ liệu cũ); biến mới `--at-swatch-on` đổi màu dấu check trên màu sáng. Ví dụ "Custom colours", React `SwatchOption.on`. (86)
- `at-metric__hint`: dòng ghi chú trung tính dưới số (React `hint`). Thẻ là link (`a.at-card`, React `<Card as="a" href>`) không gạch chân, có hover và vòng focus. Ví dụ "Clickable metric with a note". (87)
- `at-tabs--pills` không còn khuyên dùng từ 1.18, CSS vẫn chạy tới 2.0: bỏ ví dụ Pills và các chỗ gợi ý "or pills". Khoảng hoặc kiểu xem dùng segmented, bộ lọc danh sách dùng quick filter, điền form dùng preset. Meta component có trường mới `deprecated`, hiện trên trang docs và trong `ai/components/*.md`. (89)

**Checker (`@adtrue/lint`)**

- Rule mới **AT-TABS-01** (warn): `at-tabs--pills`, tab có `aria-pressed`, tabs trong `role="group"`. (89)
- AT-CLASS-01 chỉ xét tên class thật: regex trong PHP (`class="at-tabs__tab([^"]*)"`) không còn bị báo. (83)
- AT-MIGRATE-03: chuỗi trong phép so sánh (`$choice === 'card'`) không bị đọc thành class; `check_plain($class)`, `implode(' ', $c)` đọc phép gán của biến; helper có thẻ docblock `@adtrue-ui-classes` (cùng file hoặc bất kỳ file nào trong project) được coi là đã kiểm; gợi ý sửa ghi ba cách viết sạch. (84)
- AT-COLOR-01 không báo màu trong `--at-swatch` / `--at-swatch-on`. (86)

**Tài liệu**

- Pattern list và kịch bản Filter: hàng lọc chỉ có ô tìm và tối đa hai bộ lọc; phần còn lại sau nút "Bộ lọc khác (n)", popover tới bốn ô, drawer từ năm ô (ví dụ "Filters in a drawer"). (90, 91)
- Decision tree: điền form = preset; chọn một khung giờ để xem: tối đa 5 dùng segmented, nhiều hơn dùng quick filter. Tabs, segmented, quick filter và chip trỏ sang preset; guide Forms có quy tắc về giá trị hay dùng của một ô.

## 1.17.2 (2026-12-15)

Lịch và danh sách thả xuống không còn lóe ở mép trái màn hình khi mở.

- **Lớp nổi (`float()` trong `@adtrue/js`):** lịch của date picker, date range picker, listbox của time picker, combobox và các lớp nổi khác chuyển sang `position: fixed` trước lần đo vị trí đầu, và trong suốt (vẫn nhận focus) tới khi có vị trí. Trước đây lần đo đầu diễn ra khi lớp nổi còn nằm trong luồng trang, nên một khung hình hiện ở `x = 0` rồi mới nhảy về dưới trường. Sản phẩm không cần sửa markup.

## 1.17.1 (2026-12-15)

Thanh cuộn của sidebar cùng màu sidebar.

- **Sidebar (`sidebar.css`):** thanh cuộn của sidebar, menu và flyout có rãnh màu `--at-color-sidebar-bg` và con trượt màu `--at-color-sidebar-text-muted` (`scrollbar-color`, kế thừa xuống các phần tử con). Trước đây trình duyệt vẽ rãnh xám sáng, thành một dải sáng trên nền navy. Sản phẩm không cần sửa markup.
- Hai test trình duyệt hay chập chờn trên CI (sự kiện của dialog, vị trí lịch khoảng ngày) giờ chờ listener và vị trí cuối trước khi kiểm tra.

## 1.17.0 (2026-12-15)

Đợt 3 góp ý từ việc migrate AdTRUE Cloud (mục 16, 42, 43, 51–82): sửa lỗi bố cục và overlay, thêm component cho màn danh sách và cài đặt (quick filter, section nav, swatch, metric), checker đọc được nhiều code Drupal hơn, tài liệu chỉ rõ khi nào dùng tabs, segmented hay quick filter.

**Component mới**

- `at-quick-filter` (React `QuickFilter`, `QuickFilterItem`, `QuickFilterMore`; behavior `quick-filter`): hàng chọn một bộ lọc của danh sách, mỗi mục có số đếm. Mục cao 36px (`--sm` 32px, điện thoại 44px); số đếm có tone dùng nền nhạt; mục bằng 0 có viền đứt; `--scroll` cuộn ngang trên điện thoại. Dùng thay `at-tabs--pills` khi lựa chọn có số đếm hoặc nhiều hơn 5. (70, 81)
- `at-section-nav` (React `SectionNav`, `SectionNavLink`; behavior `section-nav`): mục lục cho trang cài đặt dài. Từ 1024px là cột dính bên trái, trên điện thoại là một hàng link; JS đánh dấu phần đang xem. (76)
- `at-swatch` (React `SwatchPicker`): chọn một trong 8 màu phân loại bằng radio gốc, có vòng chọn, dấu check và tên màu cho trình đọc màn hình. (78)
- `at-metric` (React `Metric`): một con số lớn kèm nhãn, tổng và mức thay đổi trong thân thẻ; `at-metric--display` cỡ 40px. Dùng thay `at-stats` một mục trong thẻ có padding.

**Token, JS và bảng**

- `--at-font-size-display` (40px), `--at-line-height-display` (1.2).
- Màu phân loại `--at-color-category-1` … `-8` và `--at-color-category-on` (trắng): giống nhau ở chế độ sáng và tối, chữ trắng đạt 4.5:1 trên mọi màu, dành cho màu người dùng tự chọn (lưu chỉ số 1–8, không lưu mã màu).
- `AdtrueUI.alert({ title, text, danger, ok })` thay `window.alert()`. Promise của `alert` và `confirm` resolve sau khi dialog đã đóng hẳn.
- `AdtrueUI.init()` / `destroy()` nhận đối tượng jQuery, NodeList hoặc mảng; behavior mẫu Drupal 7 không còn chặn AJAX của Form API, tay nắm `tabledrag` được dựng lại sau AJAX. (64)
- Bảng:
  - `td.at-table__empty` (React `TableCell kind="empty"`) cho dòng "chưa có dữ liệu";
  - `at-table__num--success | --warning | --danger` (React `TableCell tone`) tô màu con số;
  - `at-pagination--start` (React `<Pagination align="start">`) canh trái ở mọi cỡ màn hình. (73)
- Schedule: ví dụ khối theo màu phân loại.

**Sửa lỗi**

- Sidebar: flyout của nhóm khi thu gọn không còn bị nội dung trang đè; flyout dài cuộn bên trong. (67)
- Link: luật màu link của AdTRUE UI có độ ưu tiên 0, nên luật của dự án luôn thắng; vùng nền tối vẫn giữ màu link đủ tương phản. (68, 43)
- Bảng ghim cột: menu ⋮ đang mở nổi trên các dòng sau. (51) Bảng nhiều cột cuộn ngang thay vì bóp chữ thành từng ký tự. (16)
- Trong `at-stack` và `at-grid`, gap là khoảng cách duy nhất: page header, breadcrumb, field (kể cả field là con duy nhất của `div.form-item`), pagination và tabs không có panel bỏ margin trên dưới. (71, 72)
- Radio không còn tô màu theo `:indeterminate`. (74)
- `at-table__sub` nhường `display` cho class đi cùng (`at-stack--row`). (75)
- Menu, popover, listbox nằm trên sidebar và topbar; lịch khoảng ngày mở từ mép trái của trường. (77)
- Mở menu ở dòng cuối của bảng cuộn không còn làm thanh cuộn nháy. (79)
- Bấm nhãn của date picker, date range picker, time picker chỉ focus vào ô, không làm lịch đóng rồi mở lại. (80)

**Checker (`adtrue-ui check`)**

- `--migrate` nhận ra họ `box-*` của AdminLTE và lưới `col-*` của Bootstrap trong `#markup` / `#prefix`. (57)
- AT-ARIA-01 đọc được thuộc tính đặt sau đoạn nối chuỗi PHP trong thẻ. (52)
- Rule mới AT-MIGRATE-03 (cảnh báo, chỉ ở `--migrate`): class cũ trong mảng chuỗi, họ class nối chuỗi, thuộc tính class chỉ dựng từ biến. (60, 66)
- Khối `adtrue-ui: legacy-start` … `legacy-end` được đếm riêng như theme cũ. (55)
- `--migrate` có trường `scope` (tên hàm) và in 5 file nhiều finding nhất. (56)
- Bỏ qua thư viện theo tên file (`select2.js`, `daterangepicker.css`…); mục `[foreign]` trong `.adtrue-uiignore`; mẫu thư mục khớp mọi file bên dưới. (53, 58)

**Tài liệu và tài liệu AI**

- Tabs: tabs không có panel cần `at-tabs--flush`. (54) Ví dụ "Tabs in a toolbar" là tabs các phần của một mục; khoảng thời gian (7 / 14 / 30 ngày) chuyển sang ví dụ mới "Range in a toolbar" của segmented. `ai/decision-tree.md`: khoảng thời gian hoặc kiểu xem dùng segmented, lọc danh sách có số đếm dùng quick filter, các phần của một mục dùng tabs, trang dài dùng section nav. (82)
- Search: `aria-label` đặt trên khối `role="search"`. (59)
- Principles: thanh công cụ chỉ có icon; button-group có ví dụ "Record pager"; React `DropdownMenu` có prop `icon`. (69)
- Pattern settings: form dài một nút Lưu dùng section nav.
- Recipe migrate: xoá nhánh theme cũ trước, rồi mới đổi class phần còn chạy. (56)

**Thay đổi giao diện**

- `--at-z-dropdown` đổi từ 1000 lên 1200 (trên sidebar và topbar 1100, dưới dialog 1300).
- Khối trong `at-stack` / `at-grid` không còn cộng margin vào gap: khoảng cách giữa page header, breadcrumb, field, pagination và các khối khác có thể nhỏ đi.
- Từ 768px ô bảng dùng `overflow-wrap: break-word`; chuỗi dài không khoảng trắng làm bảng cuộn ngang.
- Link của AdTRUE UI giờ thua mọi luật link của dự án.
- Bấm nhãn của ô ngày giờ không còn mở lịch.

## 1.16.0 (2026-12-12)

Hai đợt góp ý từ việc migrate AdTRUE Cloud (Drupal 7) sang AdTRUE UI: checker chọn file và đọc class đúng hơn, thêm component cho màn vận hành, CLI dựng sprite icon và thay token, recipe Drupal 7 đầy đủ hơn.

**Checker (`adtrue-ui check`)**

- **Chọn file:**
  - bỏ qua `*.min.css`, `*.min.js` và thư mục `libraries/`;
  - bỏ qua file `.css` / `.js` có giấy phép vendor (`/*!`, `@license`, `@preserve` trong 1 KB đầu), cuối kết quả in số file đã bỏ qua;
  - thêm `--ignore <glob>` (lặp được) và file `.adtrue-uiignore`;
  - đọc `.inc`, `.module`, `.install`, `.theme` như `.php`;
  - file truyền thẳng vẫn được quét.
- **Đọc class:**
  - `--migrate` quét chuỗi HTML của jQuery và `addClass` / `classList` trong `.js`;
  - biến PHP nối trong chuỗi class không còn bị đọc thành class;
  - `style="--x: <?php … ?>"` không bị báo AT-STYLE-01;
  - chỉ báo class `adtrue-*` có thật của theme cũ.
- **Icon cũ:** `--migrate` báo icon Material (`material-symbols-*`, `material-icons*`) kèm tên Tabler thay thế. `migrate-map.json` có thêm 203 tên Material và 120 tên Font Awesome 4.
- **Bỏ qua có chủ đích:**
  - comment `adtrue-ui-ignore-next-line [RULE-ID …]` bỏ finding ở dòng kế tiếp; rule mới `AT-IGNORE-01` báo rule ID không tồn tại;
  - comment `adtrue-ui: legacy-theme` hoặc mục `[legacy]` trong `.adtrue-uiignore` đếm riêng code của theme cũ, không tính lỗi.
- **Biến `--adtrue-*`:** thêm ánh xạ cho `cyan`, `orange`, `pink`, `flat-fill`, `flat-fill-hover`, `flat-shadow`.
- **Class Drupal được giữ:** không báo `form-item`, `form-wrapper` cạnh class `at-`, và `form-file` cạnh `at-upload__input`.
- **AT-ICON-01:** chỉ kiểm tra tham chiếu tới `sprite.svg` của AdTRUE UI; sprite riêng của dự án (kể cả có `?v=…`) không bị báo.
- **AT-FONT-01 khi migrate:** quy tắc ghi rõ Tabler được nạp cạnh AdTRUE UI trong lúc migrate theo `recipes/migrate-from-tabler-bootstrap.md`; bước cuối của recipe gỡ nó, và `check` vẫn báo thẻ nạp Tabler tới lúc đó (danh sách việc còn lại).

**CLI mới**

- `adtrue-ui icons build (--names a,b | --scan <paths>) --out <file>`: dựng sprite riêng của dự án (`#at-icon-<tên>`, nét 1.5) từ `@tabler/icons` mà dự án tự cài. `--scan` gom tên đang dùng và tên Tabler thay icon cũ; tên không có trong Tabler được báo rồi bỏ qua.
- `adtrue-ui fix --tokens <paths> [--write]`: thay px, hex và `var(--adtrue-*)` khớp đúng một token trong CSS / SCSS. Biến Sass, `#{…}`, chuỗi và comment được giữ nguyên. Giá trị gần đúng, hex có alpha và màu trùng nhiều token chỉ được báo.

**Component**

- **Mới:**
  - `at-skip-link` (React `SkipLink`; `AppShell` tự in skip link tới `#content`);
  - `at-form-actions` (React `FormActions`, có `--sticky`);
  - `drag-handle` (`at-drag-handle`, icon mới `grip-vertical`), với trạng thái `[data-dragging]`, `[data-drop-target]`, `[data-drop="before|after|inside"]` cho dòng bảng, `at-list__item`, `at-tree__item`;
  - `schedule`: lịch phát 24 giờ theo làn (React `Schedule`, `ScheduleLane`, `ScheduleBlock`).
- **Sidebar nhiều cấp:** `details.at-sidebar__group`, `at-sidebar__sub`, `at-sidebar__subitem`. Khi thu gọn (rail), hover, focus hoặc bấm mở flyout bên phải; Esc đóng và trả focus. React `SidebarGroup`, `SidebarSubitem`.
- **Combobox một giá trị:** từ `select.at-combobox__native` (có `optgroup`); tìm bỏ dấu; tối đa 100 dòng; gõ đúng tên một lựa chọn rồi rời ô thì chọn nó; `required` và thông báo lỗi chuyển sang ô nhập; tên nhóm đọc kèm option. React `Combobox` nhận `{ value, label, group? }` và prop `mode`.
- **Multiselect từ `<select required>`:** ô nhập báo lỗi khi chưa chọn.
- **Tree:** chế độ tick (`data-at-tree-check`: tick cả nhánh, bỏ qua ô disable, cập nhật khi reset form), chế độ chọn một (`data-at-tree-select="single"`), `at-tree__count`, `at-tree__actions`.
- **Chart:** `at-chart--heatmap` (bậc màu primary, bảng ẩn cho trình đọc màn hình) và `at-chart--tiles` (ô trạng thái). React `ChartCells`, `ChartCell`.
- **Media:** `video` / `audio` trong khung, lớp trạng thái `--processing` / `--error`. React `MediaVideo`, `MediaAudio`, `MediaStatus`.
- **Timepicker có giây:** `data-seconds` (React `seconds`); giờ gõ tay được chuẩn hoá khi rời ô.
- **Khác:**
  - Tabs: nút lọc `aria-pressed`, `at-tabs--flush`;
  - Chip: dạng nút / link (`ChipButton`, `ChipLink`);
  - Segmented: dạng link (`nav.at-segmented`);
  - Progress: màu `--success | --warning | --danger | --info`;
  - List: `a.at-list__body` (cả dòng là link);
  - Grid: `--main-aside` / `--aside-main`;
  - chế độ tương phản cao có outline cho mục đang chọn và focus.
- **Form:**
  - legend của nhóm radio-card, checkbox-card, chip, radio, checkbox có `float: none`: reboot của Bootstrap / Tabler không còn biến legend thành một ô lưới, đẩy thẻ đầu sang cột 2;
  - `at-field__hint` / `at-field__error` là một đoạn chữ, chỉ thành hàng flex khi có icon (`:has(> .at-icon)`), nên `<em>`, `<strong>`, link trong mô tả (như `%placeholder` của Drupal) không còn bị tách cột;
  - trong hàng lọc (`at-stack--row`), field chứa select (hoặc select đứng riêng) rộng tối đa `16rem`; `select.md` ghi "trong hàng lọc luôn bọc `at-field`".
- **Bảng:**
  - JS của bảng tự hiện `.at-table__toolbar` và `.at-table__columns` mang `data-at-js-only` (trước đây chỉ nút thu gọn sidebar tự hiện);
  - tiêu đề sắp xếp mặc định theo link `?sort=…` (sắp xếp tại chỗ: `data-at-sort="client"` / `clientSort`);
  - từ 768px `at-table-wrap` cuộn ngang;
  - thêm `at-table--sticky-last-col` (React `stickyLastCol`);
  - tiêu đề cột được xuống dòng.
- **JS:** `AdtrueUI.confirm({ title, text, danger, ok, cancel })` trả `Promise<boolean>`.
- **Token và icon:**
  - `--at-color-chart-1-on` … `-8-on` (chữ trên nền màu biểu đồ);
  - `--at-pattern-hatch` (sọc);
  - `adtrue-icons.css` riêng có `--at-icon-<tên>` cho mọi icon, cùng class `.at-icon-mask` trong `adtrue.css`.

**Recipe Drupal 7 và tài liệu AI**

- **Trang:**
  - `page.tpl.php` có skip link, và bọc breadcrumb, messages, page header, tabs trong `at-stack` để các khối đầu trang có khoảng cách;
  - sidebar 3 cấp dựng từ toàn bộ cây menu (`menu_tree_all_data()`, biến `adtrue_ui_menu`), có số đếm qua `hook_adtrue_ui_menu_count()`;
  - mục đang chọn khớp khi query của link nằm trong query hiện tại, nếu không thì theo đường dẫn cha.
- **Form:**
  - nút FAPI là `<button>`; local action đầu tiên là nút filled;
  - theme function mới cho `password`, `file`, `container`, fieldset `#collapsible` (accordion);
  - fieldset giữ id, class, `form-wrapper` và mô tả cho `#states`;
  - wrapper `at-field` giữ class `form-item` của core.
- **Bảng và phân trang:**
  - `theme('table')` / `theme('pager')` opt-in ra `at-table` và `at-pagination`; ô bảng nhận render array;
  - `adtrue_ui.js` đổi tay nắm tabledrag thành `at-drag-handle`.
- **Tài liệu AI:**
  - pattern AI mới `operations-dashboard`;
  - recipe migrate có mục "Remove Tabler".

**Thay đổi giao diện**

- Link chỉ mang class của host (ví dụ `active` của Drupal) dùng màu `--at-color-link`.
- Link trong sidebar, alert filled và vùng brand của trang đăng nhập dùng màu chữ của vùng đó, có gạch chân.
- Bảng:
  - từ 768px, bảng cuộn trong khung của nó;
  - tiêu đề cột dài xuống dòng, nên độ rộng cột có thể đổi vài pixel;
  - tiêu đề sắp xếp đi theo link; bảng nào đang sắp xếp tại chỗ thì cần thêm `data-at-sort="client"` hoặc `clientSort`.
- Hàng đang kéo không còn mờ (đủ tương phản).
- Nút mở menu hiện con trỏ tay.
- Select trong hàng lọc rộng tối đa `16rem`; hint và error của field không còn là hàng flex khi không có icon.
- `AppShell` của React có thêm skip link, tắt bằng `skipLink={false}`.
- Recipe Drupal:
  - nút là `<button>` thay vì `<input>`: CSS hoặc JS của dự án nhắm `input[type=submit]` cần đổi;
  - local action đầu tiên của trang thành nút filled.
- Checker:
  - dự án dùng icon Material sẽ thấy thêm finding;
  - dự án có thư viện vendor sẽ thấy bớt finding.

## 1.15.1 (2026-12-11)

Logo và nút Thu gọn của thanh bên không còn trôi khỏi màn hình khi menu dài.

- **Sidebar ghim đầu và cuối (`sidebar.css`, `app-shell.css`):** thanh bên luôn cao full màn hình, kể cả khi trang cuộn. Chỉ phần menu (`.at-sidebar__nav`) cuộn, có `overscroll-behavior: contain` để không kéo theo trang. Logo (`.at-sidebar__brand`) ghim ở đầu, footer có nút Thu gọn ghim ở cuối. Trước đây cả thanh bên cuộn nên logo và nút Thu gọn trôi đi.
- **Màn rất thấp:** khi không đủ chỗ cho chiều cao tối thiểu của menu (`128px`), cả thanh bên cuộn để footer và link đóng của drawer trên điện thoại vẫn bấm được, kể cả khi không có JS.
- **Chế độ rail `64px`:** menu cuộn với thanh cuộn ẩn, để icon không lệch khỏi trục của logo và footer. Sidebar đầy đủ dùng thanh cuộn mảnh.
- Viền focus của mục menu không bị khung cuộn cắt: menu tràn ra sát hai mép thanh bên và giữ nguyên lề bên trong. Sản phẩm không cần sửa markup.

## 1.15.0 (2026-12-11)

Phân trang nằm đúng chỗ người dùng quen tìm dưới bảng dữ liệu.

- **Pagination căn phải (`pagination.css`):** `.at-pagination` mặc định căn phải (`justify-content: flex-end`), như bảng dữ liệu của Ant Design, Polaris hay Stripe; trước đây cụm nút dồn về bên trái. Màn hẹp (dưới `600px`) vẫn giãn hai đầu như cũ. Hướng dẫn Data tables ghi rõ phân trang căn phải.
- **Thay đổi giao diện:**
  - phân trang dưới bảng ở các màn demo, ví dụ và sản phẩm đang dùng `.at-pagination` chuyển sang mép phải, không cần sửa markup;
  - nơi nào muốn giữ căn trái thì đặt `justify-content: flex-start` trên `.at-pagination`.

## 1.14.1 (2026-12-10)

Hoàn thiện Color scheme toggle của 1.14.0.

- **Topbar không xê dịch khi tải trang (`adtrue-scheme.js`, `base.css`):** script đầu trang đặt `data-at-scheme-script` trên `<html>`; khi đó nút (`data-at-js-only hidden`) giữ chỗ trên topbar bằng `visibility: hidden` cho tới lúc `adtrue.js` hiện nó, nên ô tìm nhanh và các nút bên trái không còn nhảy sang trái khoảng 36–40px. Nút vẫn ẩn với mọi người (không thấy, không focus, không vào cây trợ năng); nếu `adtrue.js` không tải được thì chỉ còn một khoảng trống, không có nút bấm vô tác dụng. Sản phẩm đã nạp `adtrue-scheme.js` tự nhận thay đổi, không cần sửa markup.
- **Tên đọc của nút (`adtrue.js`):** `aria-label` của nút kèm chế độ đang chọn ("Giao diện: Tối", lấy từ chữ của mục đang chọn), để người dùng trình đọc màn hình biết chế độ hiện tại mà không cần mở menu; trả lại nhãn gốc khi destroy.

## 1.14.0 (2026-12-10)

Hệ thống có sẵn token sáng / tối nhưng chưa có nút nào để người dùng chọn, nên các app tích hợp đều thiếu nút chuyển chế độ. Bản này thêm Color scheme toggle dùng chung.

- **Color scheme toggle (`color-scheme`, `at-scheme`, behavior `scheme`):**
  - Nút trên topbar, đặt ngay trước menu tài khoản, mở menu ba lựa chọn **Sáng / Tối / Theo hệ thống** (`menuitemradio` + `aria-checked`). Bàn phím, đóng mở và định vị dùng lại dropdown menu (`data-at-menu`).
  - "Sáng" / "Tối" đặt `data-theme` trên `<html>`, "Theo hệ thống" bỏ thuộc tính này để `prefers-color-scheme` quyết định. Icon trên nút (`sun`, `moon`, `device-desktop`) theo lựa chọn hiện tại.
  - Lựa chọn lưu trong `localStorage` và cookie `at-color-scheme` (1 năm, `Path=/`, `SameSite=Lax`, `Secure` trên https), được gia hạn mỗi lần nút khởi tạo; server (Go, Next) có thể đọc cookie để render sẵn `data-theme`.
  - Đồng bộ mọi nút trên trang và giữa các tab, kể cả trang không có nút; phát `at:change` `{ value }` trên nút và `at:schemechange` trên `document`.
  - Không có JS: nút ẩn (`data-at-js-only hidden`), trang theo `prefers-color-scheme`.
- **Chống chớp màu:** file mới `adtrue-scheme.js` (nạp trong `<head>`, không `defer`, ở mọi trang kể cả đăng nhập và trang lỗi) áp lựa chọn đã lưu trước khi trang hiện ra. Thiếu script này thì `adtrue.js` vẫn áp lựa chọn khi nút khởi tạo, để nút không báo sai.
- **API `@adtrue/js`:** `setColorScheme("light" | "dark" | "system")`, `getColorScheme()`, `colorSchemeScript` (cũng ở entry mới `@adtrue/js/scheme`, an toàn khi SSR; `AdtrueUI.setColorScheme` khi không dùng bundler). Trang tự quản `data-theme` (như site docs) đặt `data-at-scheme-manual` trên `<html>` để `@adtrue/js` không động vào.
- **React (`@adtrue/react`):** `ColorSchemeToggle` (`label`, `labels`, `onChange`, `open`, `onOpenChange`) và `ColorSchemeScript` (server component, có `nonce`; Next cần `suppressHydrationWarning` trên `<html>`).
- **Icon:** `sun` và `moon` trở lại sprite (`adtrue-ui check` không còn báo chúng là icon đã gỡ).
- **Docs, demo, recipe:** ví dụ Topbar "Account menu", guide Navigation, 15 màn demo HTML (13 màn có topbar có nút), demo Next; recipe Go (đọc cookie, ghi chú `Vary: Cookie`, copy `adtrue-scheme.js`, `adtrue-chart.js` và license), Next, static HTML, Laravel. Trên site docs, nút trong ví dụ và màn demo chỉ xem trước, không đổi theme của site.
- **Thay đổi giao diện:**
  - topbar của các màn demo và ví dụ "Account menu" có thêm nút giao diện (icon màn hình khi theo hệ thống) trước avatar;
  - sản phẩm muốn có nút cần tự thêm markup / `<ColorSchemeToggle />` và `adtrue-scheme.js`; trang hiện có không đổi gì nếu không thêm.

## 1.13.0 (2026-12-08)

Góp ý từ Transcoder về logo Sidebar v1.12.1: tăng kích thước, căn giữa thẳng hàng với topbar và bổ sung logo ngắn cho chế độ rail.

- **Logo Sidebar đầy đủ (`sidebar.css`, `app-shell.css`):**
  - `.at-sidebar__brand` cao tối thiểu `56px`, `flex: none`, căn giữa hai chiều (`align-items: center; justify-content: center`) và bù `padding-top` của `.at-sidebar` (`margin-top: calc(-1 * var(--at-space-3))`) để tâm dọc logo trùng đúng đường giữa topbar (`56px`).
  - `.at-sidebar__logo` tăng chiều cao từ `32px` lên `44px` (`width: auto; max-width: 100%`) ở sidebar đầy đủ (`>=1200px` không thu gọn) và drawer trên điện thoại (`<768px`), giúp wordmark và tagline dễ đọc hơn.
- **Logo ngắn cho chế độ rail (`brand/logo-mark.png`, `sidebar.css`, `app-shell.css`, `@adtrue/react`):**
  - Thêm tài nguyên vuông `brand/logo-mark.png` (`192×192px`), element `.at-sidebar__logo-mark` (yêu cầu `alt`) và component React `SidebarLogoMark`.
  - Khi đặt `.at-sidebar__logo-mark` cạnh `.at-sidebar__logo` trong `.at-sidebar__brand`, chế độ rail (`768px–1199px` và desktop `data-collapsed="true"`) tự động ẩn logo dài và hiển thị logo ngắn `32×32px` căn giữa thẳng hàng với cột icon và tâm dọc topbar.
  - Tương thích ngược: sản phẩm chưa thêm `.at-sidebar__logo-mark` vẫn giữ fallback cắt `32×32px` căn giữa từ `.at-sidebar__logo`.
- **Thay đổi giao diện:**
  - logo ở sidebar đầy đủ lớn hơn (`44px` thay vì `32px`), căn giữa theo chiều ngang và thẳng tâm dọc với thanh topbar `56px`;
  - ở chế độ rail `64px`, các màn demo và ví dụ hiển thị biểu tượng vuông `brand/logo-mark.png` (`32×32px`) thay vì cắt góc từ logo ngang.

## 1.12.1 (2026-12-08)

Góp ý từ Transcoder về Topbar v1.12.0 và thêm animation xuất hiện khi tải biểu đồ Chart.js.

- **Avatar tài khoản trên Topbar (`topbar.css`):** avatar nằm trực tiếp trong `.at-topbar__action` tự động phóng lên `32×32px` (`--at-size-control-sm`), chữ `13px` (`--at-font-size-sm`), và nút bọc `.at-topbar__action:has(> .at-avatar)` bo tròn `--at-radius-full`. Sản phẩm đang dùng `at-avatar--sm` theo docs (và `TopbarAccount` của React) tự nhận thay đổi mà không cần sửa markup; trên màn cảm ứng (`pointer: coarse`), vùng bấm vẫn `44×44px`.
- **Ô tìm nhanh trên Topbar (`topbar.css`):** `.at-topbar__search` mở rộng theo kích thước màn hình (`flex: 0 1 200px; min-width: 160px` từ `768px`, `flex-basis: 260px; min-width: 200px` từ `1200px`), đẩy phím tắt `.at-kbd` về sát mép phải (`margin-inline-start: auto`), tự co khi breadcrumb dài và giữ nguyên nút icon `32×32px` dưới `600px`.
- **Animation khi tải biểu đồ Chart.js (`adtrue-chart.js`, `@adtrue/js/chart`):**
  - `AdtrueChart.create` / `createChart` bật mặc định hiệu ứng xuất hiện `500ms` (`easeOutQuart`) thay vì tắt bằng `update("none")`, đồng thời vẫn tôn trọng `options.animation` do dự án đặt (như `animation: false`).
  - Tự động tắt toàn bộ chuyển động (`0ms` cho load, hover và tooltip) khi bật `prefers-reduced-motion: reduce`.
  - Chuyển chế độ sáng / tối dùng transition riêng `recolor` (`120ms`, hoặc `0ms` dưới reduced motion / `animation: false`) để đổi màu nhanh mà không bật trạng thái hover hay chạy lại hiệu ứng load `500ms`.
- **Thay đổi giao diện:**
  - avatar tài khoản trên topbar lớn lên `32×32px` đồng cao với ô tìm nhanh;
  - ô tìm nhanh `.at-topbar__search` rộng `200–260px` trên desktop với `⌘K` căn phải;
  - biểu đồ Chart.js chạy hiệu ứng xuất hiện `500ms` khi khởi tạo.

## 1.12.0 (2026-12-08)

Bổ sung tính năng thu gọn / mở rộng thanh bên trên desktop, tinh chỉnh topbar trên màn hình hẹp, chuẩn hoá mẫu menu tài khoản và hướng dẫn + kiểm tra bố cục topbar cho dự án áp dụng.

### Tính năng & component mới

- **Thu gọn / mở rộng sidebar trên desktop (`AppShell`, `Sidebar`, `shell`):**
  - Thêm trạng thái `data-collapsed="true"` trên `[data-at-shell]` tái sử dụng giao diện rail 64px ở màn hình `>=1200px`, và nút `at-sidebar__toggle` (React `SidebarToggle`) trong `at-sidebar__footer` (ẩn khi không có JS và dưới 1200px).
  - Tự lưu trạng thái vào `localStorage` (`at-sidebar-collapsed`; điều chỉnh hoặc tắt qua `data-at-persist` / prop `persist`) và ưu tiên giá trị `data-collapsed` do server render (cookie) để không nháy trang.
  - Tự động hiển thị tooltip nổi `at-sidebar__tooltip` (định vị `fixed` bằng `float()`, không bị cắt bởi thanh cuộn) cho các mục sidebar ở cả chế độ rail trên tablet và desktop thu gọn.
  - React `AppShell` bổ sung props `collapsed`, `defaultCollapsed`, `onCollapsedChange`, `persist`.
- **Topbar responsive & menu tài khoản (`Topbar`, `TopbarAccount`, `@adtrue/icons`):**
  - Tự động ẩn `.at-topbar__crumb` dưới `600px` để tránh bóp chữ trên điện thoại.
  - Bổ sung mẫu menu tài khoản chuẩn ở topbar dùng `details.at-menu.at-menu--end` (React: client companion `TopbarAccount`) với tên, email và `<form method="post">` Đăng xuất; thêm `.at-menu__content > form { margin: 0; }` và bỏ yêu cầu `aria-label` bắt buộc ở `AT-ARIA-01` khi `.at-avatar` mang `aria-hidden="true"`.
  - Thêm icon `layout-sidebar-left-collapse` và đưa `logout` trở lại `@adtrue/icons`.
- **Hướng dẫn Topbar & luật `AT-TOPBAR-01` (`warn`):**
  - Thêm rule `AT-TOPBAR-01` mức `warn` (chiến lược blocklist) trong `@adtrue/lint`: cảnh báo khi topbar thiếu ngữ cảnh trái (`at-topbar__title` / `at-topbar__crumb`) hoặc đặt trực tiếp nút `.at-btn`, form không phải `.at-search`, `<nav>`, heading, chữ/link trơn lên thanh trên; vẫn cho phép các phần tử mở rộng hợp lệ (`at-indicator`, `at-badge`, `at-status`, `at-select`, `at-tooltip`, `at-popover`…).
  - Bổ sung hướng dẫn Topbar anatomy và quy tắc thu gọn sidebar trong `ui-patterns/navigation`, `components/topbar`, `components/app-shell`, `components/sidebar` và `ai/consumer`.

## 1.11.0 (2026-12-07)

Nâng cấp thẩm mỹ Enterprise theo hướng Stripe Sail + Shopify Polaris, bổ sung tiện ích bảng / topbar / command palette và chuyển tài liệu sang tiếng Anh mặc định.

### Thay đổi giao diện

- **Bảng màu trung tính cool-slate & phân tầng dark mode:** nền `--at-color-bg` dùng `#f3f5f9`, chữ `#0f172a`, thang tối đi lên `#0b0e14` → `#131722` → `#1a2030` để đầu bảng dark mode không bị lún mảng đen; sửa dark `color-info-light-hover` thành `#1b3057`.
- **Contact shadow & tách tầng bề mặt:** `at-card`, `at-stats`, `at-table` đứng riêng và `at-auth__card` dùng contact shadow siêu mảnh `--at-shadow-xs` làm mặc định (`at-card--flat` / `<Card flat>` để tắt bóng khi lồng; `at-card--shadow` nâng lên `--at-shadow-sm`); `at-composer` giữ phẳng ở trạng thái nghỉ; nút và nút icon dùng `--at-shadow-control` / `--at-shadow-control-filled`.
- **Viền tint & focus halo mềm:** `at-badge`, `at-alert` và `at-chip--light` thêm viền `1px` cùng tông (`at-notification` giữ viền neutral `--at-color-border`); 8 component nhập liệu chuyển sang vòng focus halo mềm `--at-shadow-focus` / `--at-shadow-focus-danger`.
- **Sidebar & 13 màn app-shell demo:** thanh báo mục đang chọn ở sidebar dùng `--at-color-sidebar-accent`; bảng trong card dùng `at-card--flush` bỏ viền kép; biểu đồ SVG có lưới ngang `.at-chart__grid` và nhãn trục Y; topbar có breadcrumb, nút tìm nhanh `⌘K` (mở `#at-cmd` command palette, fallback không JS về danh sách) và avatar chữ tắt `DK`.

### Token, CSS & React mới

- **Token:** thêm `--at-color-sidebar-accent`, `--at-shadow-control`, `--at-shadow-control-filled`, `--at-shadow-focus`, `--at-shadow-focus-danger`.
- **CSS & React:** thêm `at-card--flat` / `<Card flat>`, `at-table__sub` / `TableSub`, `TopbarCrumb`, `TopbarSep`, `TopbarCurrent`, `TopbarSearch`, `<CommandPalette hideTrigger>` và `.at-chart__grid`.

### Trang tài liệu (Docs)

- Chuyển tiếng Anh thành ngôn ngữ mặc định tại gốc `/` và tiếng Việt tại `/vi/`.
- Sửa lỗi gãy ngang thẻ `<code>` trong bảng Props (`apps/docs/src/styles/theme.css`) và thu gọn tỷ lệ chữ docs về thân `14px` cho đồng bộ mật độ AdTRUE UI.

## 1.10.1 (2026-12-05)

Sửa lỗi của 1.10.0, phát hiện khi review.

- **`AT-ACTIONS-01` báo nhầm:** giờ luật chỉ đếm các nút trong chính hàng thao tác (con trực tiếp của `at-page-header__actions` / `at-card__actions`, hoặc của `at-stack` / `at-button-group` đặt thẳng trong đó). Nút mở menu "Thao tác" (`summary.at-btn`), hộp xác nhận và popover không còn bị đếm.
- **React `InputProps` trở lại là `interface`:** các dự án dùng `interface X extends InputProps` lại biên dịch được. `actions` và `suffix` vẫn không dùng chung, nhưng điều này chỉ ghi trong chú thích. Bảng props của Input trong docs có lại `suffix` và có thêm `actions`.
- **`data-at-reveal`:** khi gỡ behavior, ô trở về `type` ban đầu và nút trở về trạng thái `disabled` ban đầu.
- **Nạp `adtrue.min.css`:** recipe (HTML tĩnh, Go, CodeIgniter / Laravel, Drupal 7, Next.js), trang Getting started và Download, các màn demo HTML và hướng dẫn cho AI giờ nạp `adtrue.min.css` thay cho `adtrue.css`. Nội dung giống nhau, nhưng bản min nhỏ hơn khoảng 25% sau nén (Brotli 18 KB thay vì 24 KB). `adtrue.css` vẫn có trong bản phát hành để đọc và debug. Dự án đang dùng `adtrue.css` chỉ cần đổi tên file trong thẻ `<link>`.
- **Docs tiếng Anh:** Input, Password input và Stat strip có lại các dòng "dùng khi" / "không dùng khi" còn thiếu. Có thêm test để bản vi và en luôn cùng số dòng.

## 1.10.0 (2026-12-05)

Góp ý của Transcoder về 1.9.0: checker bắt thêm hai lỗi dùng sai component, ô nhập có chỗ đặt nút chép / hiện, và hai lỗi hiển thị.

- **`adtrue-ui check`, hai cảnh báo mới:**
  - `AT-DATE-01`: ô `date` / `datetime-local` / `month` / `time` nằm ngoài picker của AdTRUE thì báo, kèm tên picker nên dùng (lọc theo khoảng ngày thì dùng Date range picker);
  - `AT-ACTIONS-01`: `at-page-header__actions` hoặc `at-card__actions` có từ 3 `at-btn`, hoặc từ 2 nút `--filled`, thì báo và gợi ý gom thao tác phụ vào `at-menu` "Thao tác". Nút nằm trong menu và `at-icon-btn` không bị tính.
- **Nút trong ô nhập:**
  - element mới `at-input__actions` chứa một hoặc hai `at-input__action` (nút icon nằm ở mép phải ô), dùng cho URL server, stream key, link m3u8;
  - modifier `at-input--mono` cho chữ mono.
- **JS:**
  - `data-at-copy` trỏ vào `input` / `textarea` thì chép giá trị của ô (trước đây chép ra chuỗi rỗng);
  - behavior mới `data-at-reveal="<id>"`: hiện / che ô, có `aria-pressed` và icon con mắt.
- **React:**
  - `Input` nhận `actions` và `mono`;
  - component mới `InputAction` (`copy` hoặc `reveal`).
- **Sửa lỗi:**
  - `.at-table-wrap` có `position: relative`: chữ `at-sr-only` trong bảng cuộn ngang không còn làm cả trang có thanh cuộn ngang;
  - menu và popover gần mép màn hình không còn hiện một khung ở sai chỗ rồi nhảy về (trông như trượt từ phải sang).

## 1.9.0 (2026-12-04)

Trang đăng nhập đầy đủ hơn, và mẫu cho dịch vụ chỉ đăng nhập qua AdTRUE ID.

- **Panel thương hiệu (từ 768px):**
  - logo 48px;
  - `at-auth__eyebrow` (tên sản phẩm);
  - `at-auth__headline`: câu chào 2–3 dòng, chữ trong `<em>` màu tím nhạt;
  - `at-auth__pitch`;
  - `at-auth__showcase` chứa các `at-auth__tile` (ô trắng, hoặc `at-auth__tile--subtle` nền navy);
  - hai vòng tròn trang trí vẽ bằng CSS, không cần thêm markup.

  Trên điện thoại, panel là dải trên cùng chỉ có logo (40px) và câu chào.
- **Thẻ form:**
  - `at-auth__card` có nền, viền 1px, bo góc 12px;
  - đầu thẻ là `at-theme-icon` tròn cỡ lg;
  - phần tử mới: `at-auth__desc` (mô tả dưới tiêu đề), `at-auth__row` (ghi nhớ / quên mật khẩu), `at-auth__note` (ghi chú cuối thẻ), `at-auth__legal` (bản quyền dưới thẻ);
  - ô nhập và nút trong thẻ dùng cỡ lg (44px);
  - nút "Đăng nhập bằng AdTRUE ID" là link `at-btn`, đặt sau đường "hoặc".
- **React:** `AuthEyebrow`, `AuthHeadline`, `AuthShowcase`, `AuthTile` (prop `subtle`), `AuthDesc`, `AuthRow`, `AuthNote`, `AuthLegal`.
- **Chỉ AdTRUE ID:**
  - Auth layout có thêm ví dụ "AdTRUE ID only";
  - màn demo "Sign in" có thêm trang "Đăng nhập bằng AdTRUE ID" (HTML và Next);
  - pattern `auth` cho AI có mục "AdTRUE ID only".
- **Icon mới:** `id`, `login-2`, `shield-check`, `mail`, `player-play`.
- **Thay đổi giao diện:**
  - markup 1.8 vẫn chạy, nhưng form giờ nằm trong thẻ có viền;
  - panel có hai vòng tròn trang trí, logo to hơn;
  - nội dung panel xếp từ trên xuống thay vì đẩy câu giới thiệu xuống đáy.

## 1.8.1 (2026-12-04)

Góp ý từ Transcoder về 1.8.0, và ô chọn file.

- **Bảng trong thẻ flush trên điện thoại:** dưới 768px, bảng xếp mỗi dòng thành thẻ con. Trong `at-card--flush`, các dòng giờ là một danh sách phẳng:
  - không viền quanh, không bo góc;
  - chỉ có đường kẻ giữa các dòng;
  - chữ thẳng hàng với tiêu đề thẻ.

  Không còn "thẻ trong thẻ" và khe ở đáy thẻ. Bảng ngoài thẻ giữ nguyên.
- **`at-stats` trong thẻ flush:** dải số liệu bỏ khung riêng để thẻ vẽ khung. Docs của Stat strip ghi rõ: không đặt dải trong thân `at-card` thường (ra viền đôi), mà dùng `at-card--flush`.
- **Ô chọn file:** `at-input` trên `<input type="file">` có nút chọn file kiểu nút light của AdTRUE (nền tím nhạt, bo góc), thay cho nút xám của trình duyệt; ô vẫn cao 36px. Chữ "Choose File" và tên file do trình duyệt hiển thị, theo ngôn ngữ của trình duyệt. Trang Input có ví dụ "File".
- **Thay đổi giao diện:**
  - bảng trong thẻ flush ở màn hẹp;
  - `at-stats` trong thẻ flush;
  - nút chọn file.

## 1.8.0 (2026-12-04)

Góp ý từ Transcoder về 1.7.0, và làm lại tin nhắn trợ lý trong Chat.

- **`hidden` luôn ẩn:** `[hidden] { display: none !important }` trong `base.css`, nên thuộc tính `hidden` ẩn được mọi component, kể cả component tự đặt `display`.
- **Bảng trong thẻ:** bảng (hoặc `at-table-wrap`) đặt trong `at-card--flush` không còn viền đôi; bảng nằm ngoài thẻ vẫn giữ viền. Card và Table có ví dụ "Table in a card".
- **Biểu đồ:**
  - **Màu và trạng thái:**
    - bảng màu `--at-color-chart-1…8` mới, tươi hơn, vẫn đạt 3:1 ở cả sáng và tối;
    - `at-chart-status-success|warning|danger|info` tô chuỗi theo trạng thái;
    - legend React nhận `status`;
    - dataset Chart.js nhận `atColor` (`"success"`, `"danger"`, `3`…);
    - `AdtrueChart.color()`, `series()`, `alpha()` cho code khác.
  - **Kiểu dáng sẵn:**
    - cột bo góc, có khe;
    - không lưới dọc;
    - đường không chấm, vùng tô 16%;
    - donut mỗi lát một màu;
    - tooltip bo góc, hiện nhanh theo cả cột.

    Màu đúng ngay khung đầu và khi đổi sáng / tối. Biểu đồ bị huỷ không còn bị giữ trong bộ nhớ.
  - **Trục thời gian** `type: "time"` chạy không cần thư viện ngày (adapter `Intl` vi-VN, có sẵn trong `adtrue-chart.js` và `@adtrue/js/chart`).
  - **Trang docs:** trang Chart có 5 biểu đồ Chart.js chạy thật.
- **Tin nhắn trợ lý gọn kiểu Claude Code:**
  - **Bước công cụ:** mỗi bước `at-tool-call` là một dòng chữ trơn, không hộp viền. Dòng gồm:
    - icon trạng thái: dấu check, vòng xoay hoặc dấu chấm than;
    - tên dễ đọc `at-tool-call__title` (mới, React `title`);
    - tên công cụ chữ mono nhạt;
    - thời gian;
    - mũi tên mở rộng.

    Markup cũ (icon `tool` và chấm `at-status`) vẫn hiện đúng.
  - **Chân tin nhắn trợ lý** là một hàng: giờ bên trái, nút (chép, đánh giá) bên phải. Avatar dùng màu thương hiệu.
  - **Khoảng cách giữa các khối:** các khối trong câu trả lời cách nhau đều. Trước đây file card, `at-prose` và nhóm bước tự đặt margin 0 nên dính sát nhau.
  - **`at-prose`** giữ dấu đầu dòng cả khi trang có CSS reset kiểu Tailwind (`ol, ul { list-style: none }`).
  - **File card:** ô icon nền nhạt 32px (`at-theme-icon--light`), và nút tải về gọn chỉ có icon (`compact` trong React, `at-icon-btn` có `aria-label`).
- **Thay đổi giao diện:**
  - màu biểu đồ;
  - kiểu dáng mặc định của Chart.js;
  - bước công cụ, chân tin nhắn trợ lý, avatar trợ lý, ô icon của file card;
  - khoảng cách trong câu trả lời của trợ lý.

  Không đổi tên hay bỏ class, token, prop nào.

## 1.7.0 (2026-12-04)

Góp ý từ Transcoder (dịch vụ Node / TypeScript sinh HTML bằng template string).

- **Checker đọc `.ts`, `.js`, `.mjs`, `.cjs`, `.mts`, `.cts`:** chỉ quét HTML trong template literal (kể cả template lồng trong `${…}`, như `.map()` dựng danh sách), bỏ qua code trong `${…}`, chuỗi thường và comment; dòng / cột báo đúng file gốc. `--migrate` cũng chạy trên các file này. Không quét `.d.ts` và `.min.js`.
- **AT-FONT-01 "Use what AdTRUE UI ships":** báo khi trang nạp thứ AdTRUE UI đã có (font ngoài, bộ icon khác như Font Awesome / Material, Bootstrap / Tabler CSS và JS, thư viện hành vi trùng `adtrue.js` như Popper, Tippy, Flatpickr, Select2, Tom Select, Choices.js, và Chart.js), kèm thứ của AdTRUE UI nên dùng. Thư viện AdTRUE UI không có (hls.js, bản đồ, trình phát…) do dự án tự quyết; dự án đặt CSP chặt thì tự cho phép nguồn đó.
- **Dialog:** `at:openchange` khi mở có `detail.trigger`, phần tử đã mở dialog (như `relatedTarget` của Bootstrap), để điền tên bản ghi và `action` của form vào một dialog dùng chung. `rules.md` có ví dụ.
- **Chart.js đi kèm:** `adtrue-chart.js` (Chart.js 4, MIT, kèm `adtrue-chart.LICENSE.txt`; khoảng 73 KB gzip, có bản `.br` / `.gz`) và `AdtrueChart.create(canvas, config)`: màu chuỗi `--at-color-chart-1…8`, chữ, lưới, tooltip, font Inter, số vi-VN lấy từ token; tự đổi màu khi chuyển sáng / tối; màu dự án tự đặt được giữ. Dự án có bundler dùng `createChart(Chart, canvas, config)` từ `@adtrue/js/chart` (`chart.js` là peer dependency tuỳ chọn). Trang Chart và guide Data visualization hướng dẫn theo.
- **Icon của dự án:** AT-ICON-01, `tokens.md` và trang Icons ghi rõ: AdTRUE UI không có lệnh hay gói nào để gói icon cho dự án; icon nào sprite không có thì dự án tự lấy từ Tabler theo cách hợp với stack của mình, gắn lớp `at-icon`.
- **Gói phát hành:** thêm `adtrue-ui-runtime-<phiên bản>.zip` chỉ gồm phần trang tải (CSS, JS, font, icon, logo, dưới 1 MB) cho dự án commit dist vào repo, và `SHA256SUMS` (mã SHA-256 của mọi file, kiểm bằng `shasum -a 256 -c SHA256SUMS`).
- **Thay đổi giao diện:** không có.

## 1.6.1 (2026-12-04)

- **Bản nén sẵn cho dịch vụ Go:** `http.FileServer` của Go không tự nén, nên trước đây CSS đi nguyên 167 KB. Zip dist và gói `@adtrue/ui` giờ có bản `.br` và `.gz` của `adtrue.css`, `adtrue.min.css`, `adtrue-reset.css`, `adtrue.js` và `icons/sprite.svg`. `AdtrueHandler` trong `assets.go` mẫu gửi bản `.br`, hoặc `.gz`, theo `Accept-Encoding` của trình duyệt (kèm `Content-Encoding` và `Vary: Accept-Encoding`); file không có bản nén thì gửi bản gốc. `adtrue.min.css` còn khoảng 21 KB với gzip, ít hơn với brotli. Khối cài trong recipe Go chép cả các bản nén.
- **Thay đổi giao diện:** không có.

## 1.6.0 (2026-12-04)

G2 từ đợt 2 feedback ATT MCP Hub: `adtrue-ui check --migrate` hiểu ngữ cảnh dự án.

- **Ngữ cảnh dự án:** `--migrate` đọc stylesheet trong thư mục chạy lệnh (bỏ `node_modules`, `dist`, `vendor`, thư mục dist AdTRUE) để biết dự án có dùng Tailwind không (`@import "tailwindcss"`, `@tailwind`, `@utility`, `tailwind.config.*`), có dùng theme Tailwind của AdTRUE không, và các `@utility` riêng của dự án.
- **AT-MIGRATE-01 trong dự án Tailwind:** class trùng tên Bootstrap / Tabler (`card`, `badge`, `mb-3`) không còn bị gắn nhãn Bootstrap 5, mà được ghi là `@utility` của dự án hoặc tiện ích Tailwind. Gợi ý class AdTRUE vẫn giữ (`card` → `at-card`); class spacing nhận lời khuyên dùng khoảng cách sẵn có của component, `at-stack` hoặc `var(--at-space-*)`. Chạy trên 25 template của ATT MCP Hub: 0 nhãn Bootstrap 5 (trước là 469).
- **AT-MIGRATE-02 khi dự án không dùng theme Tailwind của AdTRUE:** gợi ý dạng token CSS (`color: var(--at-color-text-muted)`, `font-size: var(--at-font-size-md)`…), ưu tiên dùng component AdTRUE; thông báo không còn nói class "không có style" vì theme riêng của dự án vẫn tạo style. Dự án dùng theme AdTRUE vẫn nhận gợi ý dạng tiện ích như 1.5.0.
- `@adtrue/lint` xuất thêm `projectContext()`; `legacyFindings()` và `tailwindFindings()` nhận ngữ cảnh tuỳ chọn.
- **Thay đổi giao diện:** không có.

## 1.5.1 (2026-12-03)

Sửa theo đợt 2 feedback ATT MCP Hub.

- **Docs chỉ đăng phiên bản đã phát hành (G1):** trước đây docs được deploy mỗi lần push `main`, nên ghi phiên bản mới (và link tải) khoảng 10 phút trước khi GitHub Release có file. Giờ workflow Pages chỉ deploy khi phiên bản trong repo đã có GitHub Release, và workflow Release gọi lại Pages ngay sau khi tạo bản phát hành.
- **Zip dist có đủ `tokens.css` và `tailwind.css` (G3),** như gói `@adtrue/ui`; một test giữ hai bản cùng bộ file.
- **Icon Tabler dùng nguyên văn (G4):** lớp `.at-icon` đặt `stroke-width: 1.5`, nên file SVG gốc của `@tabler/icons` (nét 2) gắn `class="at-icon"` là về đúng nét chuẩn, không phải sửa file hay gói thành sprite. `atIcon` trong recipe Go chèn `web/static/icons/<tên>.svg` khi sprite không có tên đó. Trang Icons, `tokens.md` và các recipe cập nhật theo.
- **Thay đổi giao diện:** không có (icon trong sprite vốn đã nét 1.5).

## 1.5.0 (2026-12-03)

F6 (thu nhỏ) từ feedback ATT MCP Hub: tìm class Tailwind đã chết khi chuyển sang AdTRUE UI.

- **AT-MIGRATE-02** trong `adtrue-ui check --migrate`: báo các class Tailwind mà theme AdTRUE (`@adtrue/tokens/tailwind.css`) không còn tạo style, vì theme đặt lại màu, cỡ chữ, bo góc, bóng và font. Gồm bảng màu mặc định (`text-gray-500`), tên của TailAdmin (`bg-brand-50`, `text-theme-sm`, `shadow-theme-xs`) và cỡ không có (`rounded-2xl`, `text-base`, `font-normal`). Mỗi chỗ báo kèm tiện ích AdTRUE nên dùng (`text-text-muted`, `bg-primary-light`, `border-border`, `text-md`, `font-regular`…); class màu `dark:` được gợi ý bỏ vì token tự đổi theo chế độ tối. Quét `class` / `className` và chuỗi trong `cn()` / `clsx()`. Chạy thử trên 21 template của ATT MCP Hub: 264 class đã chết, 263 chỗ có hướng dẫn cụ thể.
- `@adtrue/tokens` có thêm `tailwind-theme.json`: danh sách màu, cỡ chữ, bo góc, bóng, font mà theme cung cấp.
- Recipe Next.js + Tailwind v4 nhắc chạy `check --migrate` khi chuyển từ TailAdmin hay bảng màu mặc định.
- **Thay đổi giao diện:** không có.

## 1.4.0 (2026-12-03)

F4 và F5 từ feedback ATT MCP Hub.

### Breaking (ngoại lệ trong bản minor)

Chính sách phiên bản chỉ cho bỏ tên ở bản major; bản này là ngoại lệ có chủ đích vì chưa dự án nào tích hợp AdTRUE UI.

- **Sprite chỉ còn icon mà hệ thống dùng** (66 → 50): bỏ `affiliate`, `apps`, `arrow-down`, `clock`, `keyboard`, `loader-2`, `logout`, `mail`, `message`, `minus`, `moon`, `network`, `photo`, `sun`, `tag`, `world`. Một test quét repo giữ sprite đúng bằng tập icon được dùng.
- **Cách thay:** dự án cần các icon này, hay bất kỳ icon Tabler nào khác, thì tự cài Tabler Icons: `@tabler/icons-react` cho Next.js, SVG từ `@tabler/icons` (gói thành `<symbol>` nét 1.5) cho dự án render phía server, luôn với class `at-icon`; không dùng bộ icon khác, không CDN. `adtrue-ui check` báo tên đã bỏ kèm hướng dẫn. AT-ICON-01, trang Icons, `tokens.md` và các recipe ghi rõ quy tắc này.

### Thêm

- **Prop `icon` của component React** (Sidebar, IconButton, menu, BottomNav, Topbar, ThemeIcon, Notification, FileCard, Attachment) nhận cả tên trong sprite lẫn một icon element, ví dụ `<IconKey className="at-icon" stroke={1.5} />` từ `@tabler/icons-react`.
- **Bảng cột đầu cố định:** `at-table--sticky-first-col` (React `<Table stickyFirstCol>`, thêm `stickyHeader`). Cột đầu, và cột chọn hàng trước nó, đứng yên khi cuộn ngang; dùng cùng `at-table--sticky-header` thì khung bảng cuộn bên trong (cao tối đa 70vh), ô góc nằm trên cả hai; thanh công cụ và thanh thao tác hàng loạt không trôi ngang; điện thoại vẫn xếp thẻ.
- **Thẻ chọn:** `at-radio-card` và `at-checkbox-card` (React `RadioCard`, `CheckboxCard`, `RadioCardGroup`, `CheckboxCardGroup`): lựa chọn có tiêu đề và mô tả, cả thẻ bấm được, chọn bằng `:has(:checked)`, không cần JavaScript; có trạng thái vừa chọn vừa khoá. Guide Forms chỉ khi nào dùng.

### Thay đổi giao diện

Không có.

## 1.3.0 (2026-12-03)

Đợt 1 feedback từ ATT MCP Hub và tầng design language.

- **Gói `@adtrue/ui`** (`adtrue-ui-1.3.0.tgz`): đúng nội dung zip dist (CSS, JS, font, icon, logo, `tokens.css`, `tailwind.css`, tài liệu AI, lệnh `adtrue-ui`) trong một tarball, không có phụ thuộc; `npm i <URL>` không gọi npm registry. `adtrue-ui outdated` / `upgrade` nâng được gói này; `adtrue-ui init` ghi đường dẫn ổn định `node_modules/@adtrue/ui/ai`. Trang Download có cách cài một lệnh.
- **Recipe Go viết lại:** tải zip bằng `curl`, dừng nếu mã băm không khớp `manifest.json`, chép vào `web/static/adtrue-ui/` và `third_party/adtrue-ui-<phiên bản>/` (không dùng `vendor/`, để `go build` không chuyển sang `-mod=vendor`); `web/assets.go` mẫu dùng `go:embed`, đọc phiên bản từ `VERSION`, phục vụ `/adtrue-ui/<phiên bản>/…` cache một năm, có `atAsset` và `atIcon`. Ghi chú CSP: `at-progress` cần `style-src-attr 'unsafe-inline'`. `adtrue-ui upgrade` từ chối dự án Go và chỉ sang khối cài trong recipe.
- **Nhận diện:** Inter + `#5b3cc4` thay bộ màu AdTRUE Platform 10/2026 (`adtrue_ssp`: Montserrat, `#6941d9`); PO duyệt 30/11/2026, Platform đã đồng ý. `rules.md` có bảng đổi tên màu Platform / Hub sang token `--at-*`.
- **AT-COLOR-04:** dải gradient 3px sáu màu logo ở đầu sidebar bị bỏ ở mọi sản phẩm, không có trong `brand/`.
- **Chính sách phiên bản** ở Getting started, `rules.md` và đầu nhật ký này.
- **Design language trên docs:** Foundations thêm Principles (mở đầu), Layout, Responsive, Content; mục mới UI patterns (Navigation, Forms, Data tables & lists, Loading, Saving, Empty states, Notification messaging, Degraded experiences, Progressive disclosure, Data visualization) và Scenarios (Create, Edit, Delete, Filter, Search, View, Sign in & authorize, gồm trang đồng ý OAuth và đăng nhập bằng mã email). Mỗi quy tắc có lý do, ví dụ Nên / Không nên bằng HTML sống và cách mở rộng khi foundation chưa có sẵn. Trang component có dòng "Dùng trong" trỏ tới các trang này.
- **Component mới `at-bottom-nav`** (React `BottomNav`, `BottomNavItem`): thanh tab dưới đáy cho điện thoại, tối đa 5 mục, ẩn từ 768px; app shell thêm `at-shell--bottom-nav` (React `<AppShell bottomNav>`) để cuối trang không bị thanh che.
- **`ai/`** thêm `foundations/`, `ui-patterns/`, `scenarios/`; `llms.txt`, `decision-tree.md` và bộ khởi động cho AI trỏ tới Principles khi gặp màn hình foundation chưa có.
- **Thay đổi giao diện:** không có (chỉ thêm).

## 1.2.1 (2026-12-02)

- **Ô nhập không đổi viền khi hover** (như Mantine): input, textarea và select giữ viền nghỉ `#d4d4d8` khi rê chuột; viền chỉ đổi khi focus (primary + vòng focus) hoặc lỗi. Token `border-strong` không còn dùng cho hover ô nhập.
- **Docs:** header có badge phiên bản (`v1.2.1`) bên phải, bấm vào mở trang Nhật ký thay đổi.

## 1.2.0 (2026-12-02)

- **Viền ô nhập nhạt theo Mantine:** `--at-color-border-input` đổi từ `#8a8a94` sang `#d4d4d8` (tối: `#3f3f46`). Áp dụng cho input, textarea, select, multi-select, tags input, search, number input, date range picker, chip và nút / icon button biến thể default. Hover, focus và lỗi giữ nguyên; checkbox, radio, switch không đổi. Viền nghỉ của ô nhập giờ dưới 3:1 có chủ đích, hover và focus vẫn đạt 3:1.
- **App shell trên điện thoại:** drawer sidebar có nền mờ phía sau, bấm ra ngoài thì đóng (trả focus về nút menu). Drawer trượt vào từ trái khi mở và trượt ra khi đóng, nền mờ hiện dần theo; tắt chuyển động khi bật `prefers-reduced-motion`.
- **Button:** nút giữ class Tabler (`btn btn-primary at-btn`) khi focus bằng bàn phím không còn đổi sang màu hover, chỉ thêm viền focus như nút AdTRUE.
- **`adtrue-ui outdated` và `adtrue-ui upgrade`:** kiểm tra bản mới trên GitHub Releases (in ghi chú phát hành ở giữa) và nâng mọi gói `@adtrue/*` hoặc thư mục dist lên cùng một phiên bản. Bộ khởi động cho AI (`AGENTS.md`, skill, rule Cursor, `llms.txt`) có thêm mục nâng cấp để AI của dự án tự kiểm tra và cập nhật.

## 1.1.0 (2026-12-02)

Bản phát hành đầu tiên lên GitHub Releases (1.0.0 chưa từng được tag). Gồm toàn bộ nội dung 1.0.0 (xem mục 1.0.0 trong `CHANGELOG.md`) và các thay đổi sau.

- **Card phẳng mặc định:** card, stat strip, composer chỉ còn viền, không bóng; muốn bóng thì thêm `at-card--shadow` (React: `<Card shadow>`). Segmented, range slider và lớp nổi vẫn giữ bóng.
- **App shell vừa màn hình:** `at-shell--fit` (React: `<AppShell fit>`) khoá shell ở 100dvh, chỉ vùng nội dung cuộn; dùng cho trang Trợ lý AI để ô nhập luôn ở đáy.
- **Stack căn đáy:** `at-stack--align-end` (React: `align="end"`) cho hàng lọc có ô có nhãn và ô không nhãn; `at-field` trong hàng ngang bỏ margin dưới. Sửa gợi ý / lỗi của field vẫn hiện khi có `hidden`.
- **Date range picker một khung** kiểu Mantine: "từ – đến" và nút lịch trong một ô 36px khi có JavaScript; không JavaScript vẫn là hai ô có nhãn.
- **Lịch:** ngày của tháng bên cạnh không còn mang trạng thái chọn / trong khoảng / hôm nay; lịch chọn khoảng ẩn hẳn các ô đó (trước đây chọn 24/11–30/11 tô tím 3 ô).
- **Picker:** click vào ô ngày / ngày giờ / tháng / khoảng ngày mở lịch ngay, focus vẫn ở ô; ArrowDown đưa focus vào lịch.
- **Range slider:** thanh và núm nằm dưới dòng giá trị, không đè chữ. **Accordion:** trượt chiều cao khi đóng mở (Chrome 129+), tắt khi giảm chuyển động.
- **Docs:** theme Starlight Nova, code tô màu github-light / github-dark (đạt AA). Mọi tên (component, nhóm, nền tảng, màn demo, thanh bên, tiêu đề trang) là tiếng Anh kể cả ở bản tiếng Việt; chỉ nội dung là tiếng Việt.

## 1.0.0 (2026-12-01)

Bản phát hành đầu tiên. Giao diện lấy cảm hứng từ [Mantine UI](https://mantine.dev), giữ màu AdTRUE; Mantine chỉ là nguồn tham khảo, không phải thư viện phụ thuộc.

- Phong cách Mantine: control cao 36px (5 cỡ 28–52px), bo góc 8px (thang 4–16px), khoảng cách thoáng, chữ thân và bảng 14px, thẻ có bóng nhẹ; biến thể và màu là hai trục (`variant` × `color`: filled, light, outline, subtle / default; primary, success, warning, danger, info, gray).
- Token mới: `size-control-*`, `radius-xs`…`xl`, `shadow-xs`…`xl`, bộ `color-<c>-light / -light-hover / -light-text / -filled / -filled-hover / -on-filled` cho mọi màu kể cả `gray`. Token cũ đã bỏ có trong `migrate-map.json`.
- Icon: Tabler Icons (outline, stroke 1.5, MIT, kèm `icons/LICENSE`), dùng tên của Tabler; `adtrue-ui check` (luật `AT-ICON-01`) gợi ý tên mới cho tên cũ.
- 18 component mới: number input, password input, pin input, tags input, chip, range slider, date-time picker, month picker, fieldset, accordion, indicator, theme icon, ring progress, kbd, spoiler, hover card, loading overlay, notification (Autocomplete của Mantine là `combobox`). Mỗi trang component có link tới component Mantine tương ứng.
- Cài đặt: tarball từng gói trên GitHub Releases (không có trên npm) hoặc `adtrue-ui-dist-1.0.0.zip` cho dự án render phía server; zip có `VERSION` và `manifest.json` (mã băm từng file), CSS / JS mở đầu bằng `/*! AdTRUE UI 1.0.0 */`, đọc được lúc chạy qua `AdtrueUI.version` và `--at-version`.
- Cho AI của dự án: `adtrue-ui init` cài khối quy tắc vào `AGENTS.md`, skill Claude Code `adtrue-ui` và rule Cursor; `@adtrue/lint/stylelint` và `@adtrue/lint/eslint` chạy cùng bộ quy tắc với `adtrue-ui check`.
- Eval: 4 đề (chuyển trang Drupal 7 từ Tabler, trang danh sách Drupal có lọc và phân trang, form Next.js, khối cài đặt Go không JavaScript); kết quả trong `evals/results/`.
- Docs có trang Tải về và Nhật ký thay đổi; mọi trang có bản tiếng Anh.

## 0.2.0 (2026-11-30)

Bản xem trước đầu tiên, chưa phát hành.

- Token sáng / tối, font Inter, bộ icon tự host, theme Tailwind v4.
- `@adtrue/css` và `@adtrue/js`: khoảng 70 component chạy không cần JavaScript, kể cả bộ Agent kit (chat, composer, tool call, file…).
- `@adtrue/react`: component React ra đúng markup của bản HTML.
- 10 màn demo (HTML và Next.js), sáng / tối, desktop / điện thoại.
- Bộ file cho AI (`ai/`): quy tắc có mã, token, component, pattern trang, công thức cho từng stack, hướng dẫn chuyển từ Tabler / Bootstrap.
- `adtrue-ui check`, kể cả `--migrate` để chuyển dần từ Tabler / Bootstrap.
