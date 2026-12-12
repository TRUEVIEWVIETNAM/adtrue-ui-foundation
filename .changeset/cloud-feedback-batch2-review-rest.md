---
"@adtrue/css": patch
"@adtrue/js": patch
"@adtrue/react": patch
"@adtrue/lint": patch
---

Sửa nốt lỗi nhỏ từ review nhóm C–F:

- `fix --tokens`: màu trùng nhiều token (như `#fff`) chỉ gợi ý ba token hợp với thuộc tính, phần còn lại ghi "+N more".
- `icons build --scan`: tên không có trong Tabler được báo rồi bỏ qua; tên sai trong `--names` vẫn dừng lỗi.
- Combobox từ `<select>`: gõ đúng tên một lựa chọn (không phân biệt hoa thường, dấu) rồi rời ô thì chọn nó.
- React `Combobox`: prop `mode="text" | "select"` cho danh sách tải sau (trước đây danh sách rỗng luôn ra dạng gõ tự do).
- Kéo-thả: hàng đang kéo không còn mờ (đủ tương phản), bảng dùng nền `--at-color-bg`.
- Recipe Drupal 7: ô file giữ class `form-file`; câu "Drop a file here or !choose" là một chuỗi dịch. Checker không báo `form-file` cạnh `at-upload__input`.
