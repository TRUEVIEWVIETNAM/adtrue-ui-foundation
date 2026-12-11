# Bản 1.16.0: sửa nhóm lỗi từ góp ý migrate AdTRUE Cloud

Ngày: 2026-12-11. Trạng thái: chờ duyệt.
Nguồn: `adtrue.cloud/.claude/worktrees/ui-pilot/.tools/ui/adtrue-ui-feedback.md` (migrate AdTRUE Cloud, Drupal 7, sang 1.14.1). Đã đối chiếu với `main` @ 1.15.1 trong hội thoại.

## Vì sao

Pilot AdTRUE Cloud gặp các lỗi và mâu thuẫn thật của DS. Hiện dự án phải tự vá (CSS riêng, JS riêng, đổi tên class) hoặc chịu số liệu checker sai. Bản này chỉ sửa **nhóm lỗi**: ý 1, 2, 3, 4, 6, 7, 14, 15, 16, 17, 18, 28, 30, 33 của file góp ý. Các ý thiếu tính năng để sang backlog, làm sau.

## Mục tiêu, không làm, chống mục tiêu

**Mục tiêu**
- `adtrue-ui check --migrate` cho số liệu đúng trên một theme Drupal 7: không quét thư viện vendor, quét đủ `.inc` / `.module` / `.js`, không báo nhầm.
- Tài liệu không tự mâu thuẫn: tiền tố class cho dự án, AT-FONT-01 khi chạy song song Tabler, `data-at-js-only`, sắp xếp bảng.
- Bảng, gợi ý field, legend, con trỏ menu đúng ngay khi chỉ có CSS AdTRUE UI.
- Recipe Drupal 7 không làm hỏng `#states`.

**Không làm**
- Không làm component mới (sidebar nhiều cấp, skip link, progress màu, codemod…): để vào backlog.
- Không thêm comment bỏ qua dòng (ý 5): chưa tái hiện được, cần mẫu thật.
- Không bật chung mọi `data-at-js-only`: thanh thao tác hàng loạt phải ẩn cho tới khi có dòng được chọn, và command palette không bao giờ hiện.

**Chống mục tiêu**
- Không để checker im lặng với class cũ có trong `migrate-map.json`.
- Không đổi tên hay xoá class, token, rule ID.

## Ràng buộc

Đây là bản minor `1.16.0` (quyết định của Claude). Lý do: mặc định sắp xếp bảng đổi hành vi, giống tiền lệ "Pagination: mặc định căn phải" ở 1.15.0. Các ràng buộc khác:
- TDD, `pnpm check` xanh, chạy `pnpm ai`, thêm changeset và CHANGELOG.
- Docs: tên tiếng Anh, nội dung `/vi` tiếng Việt.
- Không commit khi chưa được yêu cầu.

## Các cách đã cân nhắc

**Sắp xếp bảng (ý 14)**, người dùng đã chọn **(a)**:
- **(a) Theo link mặc định.** Bấm tiêu đề cột thì đi theo `href`, server sắp xếp. Muốn sắp xếp tại chỗ thì phải bật `data-at-sort="client"`. Cách này khớp tài liệu ("sort headers are links the server handles") và đúng với bảng có phân trang. Bảng nào đang dựa vào sắp xếp tại chỗ phải thêm thuộc tính; điều này ghi trong CHANGELOG.
- (b) Giữ mặc định cũ, chỉ đi theo link khi có `at-pagination` hoặc `external`. Không làm hỏng ai, nhưng có quy tắc ngầm khó đoán. Không chọn.

**Tiền tố `adtrue-*` (ý 2)**, cách Claude đề xuất trong hội thoại:
- Bỏ luật prefix chung `adtrue-` trong `migrate-map.json`. Checker chỉ báo những class `adtrue-*` có thật của theme cũ, cùng hai prefix `adtrue-ai-`, `adtrue-auth-` (vẫn là họ class cũ).
  - Hiện map có 45 mục chính xác. 64 class cũ khác trong `test/fixtures/adtrue-tabler-classes.txt` chỉ được bắt nhờ prefix. Chúng được thêm thành mục chính xác, ghi chú như prefix cũ, để test "map covers every legacy class" vẫn đúng. (Phát hiện khi lập kế hoạch.)
- Đánh đổi: class `adtrue-*` không có trong danh sách class thật của theme cũ sẽ không bị báo. Bù lại, dự án được dùng tiền tố riêng mà không bị báo sai.
- Cách còn lại là giữ luật và chỉ ghi tài liệu "hãy dùng tiền tố khác". Cách này vẫn buộc dự án đổi tên hàng loạt, nên không chọn.

## Thiết kế

### 1. Checker (`packages/lint`)
- **Ý 1.** Mặc định bỏ qua file `*.min.css`, `*.min.js` và thư mục `libraries/` (ngoài `node_modules`, `vendor`, `dist`, `.git` đã có).
  - Thêm cờ `--ignore <glob>` (lặp được) và đọc `.adtrue-uiignore` ở thư mục chạy lệnh: mỗi dòng một glob, `#` là chú thích.
  - Khi một đường dẫn được truyền thẳng làm đối số thì vẫn quét, như hành vi hiện tại với file.
- **Ý 4.** Thêm `.inc`, `.module`, `.install`, `.theme` vào danh sách đuôi file, xử lý như `.php`.
- **Ý 3.** Với `--migrate`, file `.js` / `.mjs` / `.cjs` / `.ts` đưa nguyên văn bản vào `legacyFindings`, không chỉ template literal. Khi đó `addClass` / `classList` (đã có code) và `class="…"` trong chuỗi HTML của jQuery đều được bắt. Quét mặc định (không `--migrate`) giữ như cũ.
- **Ý 6.**
  - Trong chuỗi class của PHP, phần nối `' . $bien . '` và `($x ? ' a' : '')` không được đọc thành class. Chỉ lấy literal trong chuỗi, bỏ tên biến.
  - Khi kiểm AT-STYLE-01, cắt `<?php … ?>` trong giá trị `style` trước khi tách khai báo, để `;` của PHP không thành khai báo lỗi.
- **Ý 2.** Như mục "Các cách". Cập nhật `rules.md` (AT-MIGRATE-01) và recipe migrate: dự án đặt tiền tố riêng (ví dụ `cloud-`) cho bố cục riêng, style bằng token.
- **Ý 33 (phần checker).** Test khẳng định `form-item`, `form-type-*`, `form-item-*` không bị báo.

### 2. Tài liệu (ý 7, 15)
- **Ý 7.** AT-FONT-01 ghi thêm: trong giai đoạn migrate theo recipe `drupal7-tabler` / `migrate-from-tabler-bootstrap`, được nạp Tabler song song. Bước cuối của recipe là gỡ Tabler.
  - Checker giữ nguyên: vẫn báo AT-FONT-01 cho thẻ nạp Tabler, kể cả khi `--migrate`. Đó là việc còn lại của dự án.
- **Ý 15.** `ui-patterns/degraded-experiences` sửa câu "The framework reveals them" thành: mỗi behavior tự hiện control của nó khi chạy. Liệt kê các control đó.

### 3. CSS (`packages/css`)
- **Ý 16.** Từ 768px trở lên, `.at-table-wrap` luôn có `overflow-x: auto`. Hai luật `:has(--no-stack)` và `:has(--sticky-first-col)` gộp lại.
  - Cần kiểm tra: popover, menu trong bảng và `--sticky-header` vẫn đúng. Menu `at-menu` trong ô bị cắt là rủi ro chính; nếu bị cắt thì người làm báo lại.
- **Ý 28.** `.at-table thead th` bỏ `white-space: nowrap`. Giữ `nowrap` cho `th.at-table__num`, `th.at-table__actions`, `th.at-table__select`.
- **Ý 17.** Thêm `float: none` cho `.at-radio-card__legend`, `.at-checkbox-card__legend`, `.at-radio__legend`, `.at-checkbox__legend`, đồng bộ với chip / fieldset.
- **Ý 18.** `.at-field__hint` / `.at-field__error` mặc định là `display: block`. Chỉ dùng flex khi `:has(> .at-icon)`. Ví dụ hiện có (icon + text) vẫn hiển thị như cũ.
- **Ý 30.** `.at-menu__trigger` có `cursor: pointer`. Lưu ý: kiểm tra `summary` của các component khác dùng `at-menu__trigger`.

### 4. JS, React, recipe Drupal
- **Ý 14, bảng (`behaviors/table.ts`).**
  - Mặc định không chặn click trên `.at-table__sort`: link chạy bình thường.
  - `data-at-sort="client"` thì chặn và sắp xếp tại chỗ (như cũ).
  - `data-at-sort="external"` thì chặn và phát `at:sort` (như cũ, React `onSortChange` dùng).
  - React `DataTable` thêm prop `clientSort` để đặt `data-at-sort="client"`. Đây là quyết định của Claude. `onSortChange` vẫn đặt `external`.
  - Cập nhật ví dụ `table.md` và demo đang sắp xếp tại chỗ.
- **Ý 15, bảng.** Behavior bảng gỡ `hidden` cho `.at-table__columns[data-at-js-only]` và toolbar chứa nó khi gắn.
- **Ý 33, recipe `drupal7/template.php`.** Trong `form_element`, wrapper `at-field` giữ class `form-item form-type-<type> form-item-<name>` như core, kèm `form-wrapper` cho nhóm radios / checkboxes. Ghi lý do: `misc/states.js` và autocomplete tìm các class này.

## Để lại cho người làm
- Cú pháp glob cụ thể: dùng `minimatch` nếu lint đã có, nếu không thì dùng glob đơn giản tự viết. Không thêm phụ thuộc lớn.
- Chọn đúng chỗ trong `migrate.ts` / `scan.ts` để bỏ biến PHP.
- Danh sách demo / screens cần thêm `data-at-sort="client"`.
