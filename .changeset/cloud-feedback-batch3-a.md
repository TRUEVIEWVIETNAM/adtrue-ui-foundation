---
"@adtrue/css": patch
"@adtrue/js": patch
---

Góp ý AdTRUE Cloud đợt 3, nhóm A (sửa lỗi):

- **Sidebar (67):** từ 768px, flyout của nhóm trong sidebar thu gọn không còn bị nội dung trang (bảng, khối có `position`) đè lên. Sidebar nằm ở lớp `--at-z-sticky + 1`; dialog, drawer, toast vẫn nằm trên. Flyout dài cuộn bên trong, không vượt khung nhìn.
- **Link (68, 43):** luật màu link của AdTRUE UI (link không có class `at-`, trong `.at-root` và trong ô bảng) có độ ưu tiên 0, nên mọi luật của dự án (`a {}`, `.lop-rieng`) thắng, bất kể thứ tự nạp. Ở vùng nền tối (sidebar, `at-alert--filled`, brand của trang đăng nhập) DS vẫn giữ màu link để đủ tương phản. Tài liệu Content thêm quy ước: link trong đoạn văn có gạch chân, link trong bảng / danh sách chỉ gạch chân khi hover. Recipe Drupal 7 nạp `adtrue-reset.css` rồi `adtrue.min.css` ở nhóm `CSS_SYSTEM` sau khi gỡ Tabler.
- **Drupal 7 AJAX (64):** `AdtrueUI.init()` / `destroy()` nhận đối tượng jQuery, NodeList hoặc mảng (bỏ qua nút chữ, `null`). Behavior mẫu `recipes/drupal7/adtrue_ui.js` tách các phần tử khỏi `context` jQuery trước khi gọi, nên AJAX của Form API không còn bị chặn, và tay nắm `tabledrag` được dựng lại sau AJAX.
- **Bảng ghim cột (51):** menu ⋮ đang mở trong ô ghim (`sticky-last-col`, `sticky-first-col`) nổi trên các dòng sau.
- **Bảng thường (16):** từ 768px ô bảng dùng `overflow-wrap: break-word`, nên bảng nhiều cột cuộn ngang trong `at-table-wrap` thay vì bóp chữ thành từng ký tự. Chuỗi dài không có khoảng trắng (URL, mã) làm bảng cuộn ngang thay vì xuống dòng.
