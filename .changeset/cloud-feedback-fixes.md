---
"@adtrue/lint": minor
"@adtrue/js": minor
"@adtrue/css": minor
"@adtrue/react": minor
---

Sửa nhóm lỗi từ góp ý migrate AdTRUE Cloud (Drupal 7).

- **Checker chọn file đúng:**
  - `adtrue-ui check` bỏ qua `*.min.css`, `*.min.js` và thư mục `libraries/` (Tabler và thư viện vendor khác);
  - thêm `--ignore <glob>` (lặp được) và đọc file `.adtrue-uiignore`;
  - đọc `.inc`, `.module`, `.install`, `.theme` như `.php`;
  - file nào được truyền thẳng vẫn được quét.
- **Checker đọc class đúng:**
  - `--migrate` quét chuỗi HTML của jQuery và các lời gọi `addClass` / `classList` trong file `.js`;
  - biến PHP nối trong chuỗi class (`$active`, `$row`) không còn bị đọc thành class;
  - `style="--x: <?php print $x; ?>"` không còn bị báo AT-STYLE-01.
- **Tiền tố class của dự án:**
  - `--migrate` chỉ báo class `adtrue-*` có thật của theme cũ, không còn báo mọi tên `adtrue-*`. Các class cũ trước đây chỉ bị bắt nhờ tiền tố đã thành mục riêng trong `migrate-map.json`;
  - AT-MIGRATE-01 ghi rõ dự án dùng tiền tố riêng (ví dụ `cloud-`);
  - AT-FONT-01 ghi rõ được nạp Tabler song song trong lúc migrate theo recipe, và gỡ ở bước cuối.
- **Bảng (`table.ts`, `DataTable`):**
  - bấm tiêu đề sắp xếp mặc định đi theo link `?sort=…`, để server sắp xếp, đúng như tài liệu;
  - muốn sắp xếp tại chỗ thì đặt `data-at-sort="client"` hoặc `clientSort` trên `DataTable`, và chỉ dùng khi mọi dòng đã có trên trang;
  - `data-at-sort="external"` / `onSortChange` giữ như cũ;
  - JS của bảng tự hiện thanh công cụ và ô chọn cột mang `data-at-js-only`.
- **CSS:**
  - từ 768px `at-table-wrap` luôn cuộn ngang, bảng rộng không còn đẩy cả trang tràn ngang;
  - riêng bảng chỉ có `--sticky-header` không cuộn trong khung, để tiêu đề vẫn dính theo trang; bảng `--no-stack` vẫn cuộn ở mọi độ rộng, kể cả điện thoại;
  - khung cuộn chừa `--at-space-1` (4px) bên dưới cho bóng của bảng; tooltip ở cột thao tác mở về phía bảng để không bị khung cắt;
  - tiêu đề cột được xuống dòng, trừ cột số, cột chọn, cột thao tác và bảng `--sticky-first-col` / `--sticky-last-col`;
  - thêm `at-table--sticky-last-col` (React `<Table stickyLastCol>`): từ 768px cột cuối (cột thao tác) đứng yên ở mép phải khi bảng cuộn ngang, có vạch ngăn bên trái, theo màu nền của hàng (hover, đang chọn); dùng cùng `--sticky-header` thì khung cuộn bên trong (cao tối đa 70vh); ô chỉ xuống dòng giữa các từ nên ngày và số tiền không bị bẻ; điện thoại vẫn xếp thẻ. Ví dụ mới "Sticky actions column" trong trang Data table;
  - `at-field__hint` / `at-field__error` là một đoạn chữ, chỉ thành hàng flex khi có icon;
  - legend của nhóm radio-card, checkbox-card, radio, checkbox có `float: none`, nên reboot của Bootstrap / Tabler không đẩy thẻ đầu sang cột 2;
  - `.at-menu__trigger` có con trỏ tay.
- **Recipe Drupal 7:**
  - wrapper `at-field` giữ `form-item form-type-* form-item-*` (thêm `form-wrapper` cho radios / checkboxes), để `#states` và autocomplete chạy;
  - checker không báo các class này khi chúng đi cùng `at-field`.
- **Thay đổi giao diện:**
  - tiêu đề sắp xếp đi theo link: bảng nào đang sắp xếp tại chỗ thì thêm `data-at-sort="client"` (HTML) hoặc `clientSort` (React);
  - tiêu đề cột dài xuống dòng, nên độ rộng cột có thể đổi vài pixel;
  - bảng từ 768px cuộn trong khung của nó;
  - nút mở menu hiện con trỏ tay.
