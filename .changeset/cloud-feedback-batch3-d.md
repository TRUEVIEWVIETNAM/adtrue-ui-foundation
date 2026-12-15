---
"@adtrue/css": minor
"@adtrue/react": minor
---

Góp ý AdTRUE Cloud đợt 3, nhóm D (tài liệu):

- **Tabs (54):** ghi rõ tabs không có `at-tabs__panel` (tabs điều hướng trang trong `at-stack`, tabs lọc trong hàng công cụ) cần `at-tabs--flush`, nếu không khoảng cách bị cộng thành 32px.
- **Search (59):** tên (`aria-label`) đặt trên chính khối `role="search"`; ô nhập có thể lặp lại cùng tên.
- **Thanh công cụ chỉ có icon (69):** mục mới trong Principles. Nút điều hướng là nút có viền ghép trong `at-btn-group`, menu ⋮ là `at-icon-btn` trong suốt đứng cuối. Thêm ví dụ **Record pager** của button-group ("2 / 142 lịch chờ", nút trước / sau, đầu mút là `<button disabled>`). `at-pagination` dành cho trang đánh số. React: `DropdownMenu` có prop `icon` cho trigger chỉ có icon.
- **Thứ tự migrate (56):** recipe migrate nói rõ phải xoá nhánh theme cũ và code không còn route trước, rồi mới đổi class phần còn chạy.

Các mục góp ý đã xử lý trong 1.17.0: 16, 42, 43, 51–69 (nhóm A–D).
