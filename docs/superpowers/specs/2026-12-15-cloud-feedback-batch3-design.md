# Góp ý AdTRUE Cloud, đợt 3: các mục còn mở sau 1.16.0

Ngày: 2026-12-15. Trạng thái: chờ duyệt.
Nguồn: `adtrue.cloud/.claude/worktrees/ui-pilot/.tools/ui/adtrue-ui-feedback.md` (bản 2026-12-14/15).
Đợt 1 và 2 đã phát hành trong 1.16.0. Spec này gồm **mọi mục còn mở phía DS**: 16, 42, 43 (mới giải quyết một phần) và 51–69.

## Chia nhóm và phát hành

| Nhóm | Mục | Loại | Phát hành |
|---|---|---|---|
| **A. Lỗi P1 và bảng** | 67, 68 + 43, 64, 51, 16 | CSS, recipe JS, JS core | **1.16.1** (patch, chỉ sửa lỗi) |
| **B. Thêm mới** | 61, 62, 63, 65, 42 | token, CSS, JS, React | 1.17.0 |
| **C. Checker** | 52, 53, 55, 56 (phần checker), 57, 58, 60, 66 | `@adtrue/lint` | 1.17.0 |
| **D. Tài liệu** | 54, 59, 69, 56 (thứ tự migrate) | guides, meta, recipe, ví dụ | 1.17.0 |

Thứ tự A → B → C → D. Các nhóm không phụ thuộc nhau, trừ chỗ ghi rõ (D dùng `at-btn-group` có sẵn, không dùng gì của B/C).

## Nhóm A: quyết định

**67. Flyout sidebar bị nội dung đè.**
- Từ 768px `.at-shell__sidebar` có `z-index: calc(var(--at-z-sticky) + 1)` (1101) thay cho `auto`. Sidebar sticky tạo lớp chồng riêng nên flyout `position: fixed` bị giam trong lớp đó; nâng cả lớp lên trên mọi khối `position` của nội dung (dropdown 1000, sticky 1100). Overlay (1300) và toast (1400) vẫn đè sidebar, nên dialog / drawer / toast không bị ảnh hưởng.
- Flyout: `max-height: calc(100vh - 2 * var(--at-space-2))`, `overflow-y: auto`, `overscroll-behavior: contain`. JS đặt vị trí (`float(…, "right-start")`) phải giữ đáy flyout trong khung nhìn.
- Docs sidebar: nhóm nhiều mục đặt trong `at-sidebar__nav`, không đặt trong `at-sidebar__footer` (footer không cuộn).

**68 + 43. Luật link của DS đè lớp riêng của dự án.**
- Luật link nền đổi thành `:where(.at-root a:not([class^="at-"], [class*=" at-"]))`: độ ưu tiên 0,0,0, vẫn không layer (để thắng UA, thua mọi luật của dự án kể cả `a {}`).
- Luật link trong bảng (`table.css`, 4 luật) bọc toàn bộ vào `:where(…)`: 0,0,0, đứng sau luật nền trong bundle nên thắng luật nền.
- Luật link ở vùng nền tối (sidebar, alert `--filled`, `at-auth__brand`) giữ một class gốc, phần còn lại bọc `:where`: `.at-sidebar :where(a:not(…))` = 0,1,0. Lý do: ở nền tối, màu link mặc định của dự án dễ dưới 4.5:1, nên DS phải thắng `a {}` của host.
- Quy ước gạch chân (43): link trong đoạn văn giữ gạch chân (WCAG 1.4.1: màu link `#5b3cc4` so với chữ thường dưới 3:1, nên không được phân biệt chỉ bằng màu). Link trong ô bảng: không gạch chân, gạch chân khi hover (đã có). Ghi vào `guides/foundations/content` mục "Links".
- Recipe Drupal 7: thư viện AdTRUE UI nạp ở nhóm `CSS_SYSTEM` (trước CSS module), `adtrue-reset.css` trước `adtrue.min.css`.

**64. Behavior mẫu Drupal 7 làm hỏng AJAX.**
- Sửa ở hai nơi:
  - `init(root)` / `destroy(root)` trong `@adtrue/js` nhận thêm đối tượng dạng mảng (jQuery, NodeList, mảng phần tử): chạy cho từng phần tử là `Element` / `Document` / `DocumentFragment`, bỏ qua phần tử khác (nút chữ). Không nhận gì khác thì không làm gì và không ném lỗi.
  - Recipe `adtrue_ui.js` có hàm `nodes(context)` (`context.jquery ? context.toArray() : [context]`, lọc `nodeType` 1 / 9 / 11) và dùng cho cả `adtrueUi` lẫn `adtrueTabledrag` (hiện bỏ qua mọi lần attach sau AJAX vì `context.querySelectorAll` không có).

**51. Menu ⋮ đang mở ở `sticky-last-col` bị dòng sau che.**
- `.at-table--sticky-last-col tr > :last-child:has(.at-menu[open], [aria-expanded="true"])` và cùng luật cho ô ghim của `sticky-first-col`: `z-index: 3`.

**16. Bảng thường bóp cột tới từng ký tự.**
- Từ 768px `.at-table th, .at-table td` dùng `overflow-wrap: break-word` (dưới 768px, bảng xếp thẻ, giữ `anywhere`). min-content của cột không còn là 1 ký tự. Đổi lại, một chuỗi dài không khoảng trắng (URL, mã) làm cột rộng theo nó và bảng cuộn ngang trong `at-table-wrap` (trang không tràn); cột như vậy nên rút gọn nội dung (`at-table__sub`, cắt bớt) thay vì in nguyên.

## Nhóm B: quyết định

**61. Số lớn.**
- Token `font-size.display` = `40px`, `line-height.display` = `1.2`.
- Component mới `at-metric` (React `Metric`): `__label`, `__value`, `__total`, `__delta` + `--up` / `--down` (cùng màu với `at-stats__delta`). Biến thể `at-metric--display` dùng `--at-font-size-display`; mặc định `--at-font-size-2xl`. Dùng trong `at-card__body` (không tự vẽ khung), là cách thay `at-stats` trong thẻ có padding.

**62. Hộp thông báo một nút.**
- `AdtrueUI.alert(opts: AlertOptions): Promise<void>`, `AlertOptions = { title: string; text?: string; danger?: boolean; ok?: string }`. Markup `at-confirm` một nút, `role="alertdialog"`, nút OK nhận focus, Esc đóng, trả focus.
- `confirm` và `alert` dùng chung một hàm dựng nội bộ.
- Tài liệu: Promise resolve sau khi dialog đã đóng hẳn (sau hiệu ứng đóng).

**63. Dòng trống trong bảng.**
- `td.at-table__empty` (thường `colspan` đủ cột): canh giữa, chữ `text-muted`, padding `--at-space-8` dọc; ở layout thẻ (dưới 768px) không in nhãn `data-label` và thẻ không có viền thừa. Có thể chứa `at-empty`.
- Luật AT-ARIA-01 của bảng bỏ qua `td.at-table__empty`.

**65. Tô màu con số trong bảng.**
- `at-table__num--success` / `--warning` / `--danger` (trục màu, không phải hướng lên / xuống, vì "vượt" có thể là xấu). Màu `--at-color-<c>-light-text`, đậm `medium`.
- Quy tắc: không chỉ dùng màu. Con số mang dấu (`+12`) hoặc tiêu đề cột / chú thích nói nghĩa của màu.
- Chữ ≥ 4.5:1 trên `surface` và `surface-subtle` (dòng chẵn) ở cả hai chế độ.

**42. Chữ trên màu phân loại do người dùng chọn.**
- Bảng màu phân loại `--at-color-category-1` … `-8`, **giá trị cố định ở cả hai chế độ**, mỗi màu ≥ 4.5:1 với chữ trắng: `#5b3cc4`, `#1d4ed8`, `#0e7490`, `#047857`, `#b45309`, `#be123c`, `#a21caf`, `#475569`.
- `--at-color-category-on` = `#ffffff` ở cả hai chế độ.
- Dùng cho dữ liệu có màu do người dùng chọn (lịch phát, nhãn). Dự án lưu chỉ số 1–8, không lưu hex. `--at-color-chart-*` vẫn dành cho biểu đồ.

## Nhóm C: quyết định

- **52.** Trong một thẻ HTML nằm trong chuỗi PHP, đoạn nối `' . expr . '` được thay bằng khoảng trắng cùng độ dài trước khi đọc thuộc tính, để thuộc tính sau đoạn nối vẫn được đọc.
- **53.** Bỏ qua file vendor theo tên: basename (bỏ `.min`, phiên bản) khớp danh sách thư viện phổ biến (`select2`, `video-js` / `video`, `daterangepicker`, `bootstrap-datepicker` / `datepicker`, `sumoselect`, `jquery.mCustomScrollbar`, `jquery-ui`, `bootstrap`, `font-awesome`, `slick`, `owl.carousel`, `moment`, `chosen`, `fullcalendar`, `dropzone`, `toastr`, `sweetalert`, `datatables`) và nằm trong thư mục con (không phải đối số trực tiếp). Đếm chung vào dòng "skipped N vendor file(s)" với lý do `(license header or library name)`. Thêm: `--migrate` in gợi ý cho file có ≥ 100 finding.
- **55.** Comment `adtrue-ui: legacy-start` … `adtrue-ui: legacy-end` trong mọi ngôn ngữ comment: finding nằm giữa hai dấu được tính vào "legacy theme" (không lỗi), file vẫn được tính sạch / chưa sạch theo phần còn lại. `legacy-start` không có `legacy-end` thì kéo tới hết file và có cảnh báo `AT-IGNORE-01`.
- **56.** JSON của `--migrate`: mỗi finding có thêm `scope` (tên hàm PHP / JS chứa nó, `null` nếu ở ngoài; closure gán biến ra `$tên`). Text: dòng tóm tắt 5 file nhiều finding nhất.
- **57.** Tái hiện bằng fixture closure trước, sửa đúng nguyên nhân gốc (nghi `blankExpr` xoá cả khối `{…}` không lồng nhau).
- **58.** Mục `[foreign]` trong `.adtrue-uiignore`: file theo design system khác, bỏ qua ở `check`, ở `--migrate` in `foreign design system: N files` và không tính finding.
- **60, 66.** Rule mới **`AT-MIGRATE-03`** (warn, mode migrate): (a) mảng literal PHP / JS ở bất kỳ đâu mà mọi phần tử là một từ dạng class và ít nhất một phần tử là class cũ có trong map; (b) chuỗi kết thúc bằng tiền tố họ class cũ rồi nối (`'col-md-' . $w`); (c) `class="' .` hoặc `class="' +` (class nối chuỗi, không kiểm được). Map thêm tiền tố `box-` (header, footer, title, tools…). Báo nhầm 66: tên biến JS nối vào chuỗi class (`'x ' + box[0]`) không phải class: biến JS được blank như biến PHP trong chuỗi class nối bằng `+`.

## Nhóm D: quyết định

- **54.** `tabs` meta: thêm mistake "Tabs that navigate between pages (no `at-tabs__panel`) inside `at-stack` or a toolbar use `at-tabs--flush`".
- **59.** `search` meta: dòng a11y "Name the `role=\"search\"` form (`aria-label`); the input can repeat it" và mistake "label only on the input".
- **69.** `principles` (en + vi) thêm mục "Icon-only toolbars": điều hướng / nhóm liên quan là `at-btn-group` viền (default), menu tràn ⋮ là `at-icon-btn` trong suốt đứng cuối; thêm ví dụ `record-pager` ("2 / 142 lịch chờ" + trước / sau) vào `button-group` (HTML + React), và một dòng trong `pagination` meta: "For moving between records (item 2 of 142), use the record pager of button-group".
- **56 (tài liệu).** Recipe migrate, bước 2: "Delete the old theme's branches and dead code first, then rename classes"; nhắc `scope` trong JSON và `legacy-start` / `legacy-end`.

## Không làm

- Không nhận diện nhánh `if (!adtrue_ui_enabled())` trong checker (riêng của Cloud); dùng `legacy-start` / `legacy-end`.
- Không khai báo bộ token thay thế theo selector cho DS khác (58): chỉ `[foreign]`.
- Không cảnh báo "file không được tham chiếu" (56): checker không biết Drupal nạp file nào. Gợi ý ≥ 100 finding thay thế.

## Ràng buộc

- TDD; `pnpm ai`; `pnpm check` xanh; mỗi nhóm một changeset (`.changeset/cloud-feedback-batch3-<a|b|c|d>.md`).
- Component / biến thể mới có đủ ví dụ HTML, React (parity), `meta.ts`, docs en + vi.
- Không đổi tên, không bỏ class / token / rule ID. Không gradient, không tài nguyên ngoài. Chữ ≥ 4.5:1, viền focus / đồ hoạ ≥ 3:1 cả hai chế độ.
- Không commit / push khi chưa được yêu cầu.
