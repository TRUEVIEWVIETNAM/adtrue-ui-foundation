---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/react": minor
---

Sửa các lỗi nhỏ còn lại sau khi rà cả nhánh.

- **Transfer:** sau khi chuyển mục bằng bàn phím, focus về danh sách thay vì nằm trên nút vừa bị vô hiệu; `form.reset()` bỏ các mục còn giữ lại từ danh sách cũ (tìm kiếm từ server).
- **Inline edit:** lời lỗi khi lưu có `role="alert"`, trình đọc màn hình đọc khi nó hiện.
- **Color picker:** mã 3 chữ số chỉ báo `at:change` khi đã xong (rời ô, Enter), không báo khi đang gõ dở mã 6 chữ số; các màu gợi ý theo `readOnly` / `disabled` đổi sau khi gắn (React).
- **Cascader:** một giá trị có thể lặp lại dưới các mục cha khác nhau; chọn đúng option và nhãn theo mục cha.
- **Tree select chỉ xem:** checkbox của cây bị `disabled` nên không đổi được trước khi JS chạy; mỗi mục đã chọn có một input ẩn để form vẫn gửi giá trị.
- **Tabs:** gỡ behavior trả lại `role` gốc của tab bị khoá.
- **Bảng:** sort giữ dòng chi tiết dưới dòng của nó, kể cả dòng không có `id`.
- **Back to top:** đích không có `tabindex` vẫn nhận focus (mượn `tabindex="-1"` tới khi focus rời đi).
