---
"@adtrue/js": patch
"@adtrue/lint": patch
---

Sửa các lỗi nhỏ từ review nhóm C–F:

- Multiselect từ `<select required>`: ô nhập nhìn thấy được báo lỗi khi chưa chọn gì (`setCustomValidity`), mang `aria-required`, `aria-describedby`, `aria-invalid`.
- Tree chế độ tick: tick nhóm bỏ qua ô bị disable; reset form cập nhật lại trạng thái nhóm; `destroy` gỡ role, aria và tabindex đã thêm.
- Combobox: option trong optgroup có tên nhóm làm mô tả (`aria-describedby`) cho trình đọc màn hình.
- Recipe Drupal 7: số đếm của nhóm sidebar được in; dấu "…" của phân trang không che đúng một trang; chữ dịch trong thuộc tính được `check_plain`; nhãn tay nắm tabledrag không bị escape HTML.
