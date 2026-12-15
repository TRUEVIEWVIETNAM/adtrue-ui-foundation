---
"@adtrue/lint": minor
---

Góp ý AdTRUE Cloud đợt 3, nhóm C (checker `adtrue-ui check`):

- **`--migrate` đọc được class cũ trong `#markup` / `#prefix` của closure (57):** nguyên nhân là bảng đối chiếu thiếu họ `box-*` của AdminLTE và lưới `col-*` của Bootstrap. Hai họ này chỉ khớp tên thật của framework, class riêng của dự án như `box-find-content` không bị báo.
- **AT-ARIA-01 đọc được thuộc tính đặt sau đoạn nối chuỗi PHP trong thẻ (52):** dấu `>` trong biểu thức (`=>`, `->`) không còn cắt thẻ giữa chừng. Thẻ có thuộc tính thêm theo điều kiện (`' . ($x ? ' aria-label="…"' : '') . '`) vẫn được coi là template.
- **Rule mới AT-MIGRATE-03 (cảnh báo, chỉ ở `--migrate`) (60, 66):** báo class cũ trong mảng chuỗi truyền vào helper (`array('btn', 'btn-primary')`), họ class nối chuỗi (`'col-md-' . $width`) và thuộc tính class chỉ dựng từ biến (`class="' . $class . '"`). Cảnh báo không làm file mất trạng thái "sạch".
- **Khối code theme cũ trong một file (55):** đặt giữa `adtrue-ui: legacy-start` và `adtrue-ui: legacy-end`, được đếm riêng như file `[legacy]`. Dấu mở mà không đóng, hoặc đóng mà không mở, bị báo AT-IGNORE-01.
- **`--migrate` chỉ ra chỗ nên xoá trước (56):** JSON có trường `scope` (tên hàm chứa finding); cuối bản text in tối đa 5 file nhiều finding nhất, file từ 100 finding trở lên có gợi ý ignore hoặc xoá.
- **Bỏ qua thư viện theo tên file (53):** `select2.js`, `daterangepicker.css`, `video-js-7.10.2.css`… dù không có header license. Mục `[foreign]` trong `.adtrue-uiignore` (58) dành cho file theo design system khác: `check` bỏ qua, `--migrate` đếm riêng. Mẫu thư mục (`adminlte/`) trong `[legacy]` / `[foreign]` giờ khớp mọi file bên dưới.
