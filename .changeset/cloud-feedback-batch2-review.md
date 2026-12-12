---
"@adtrue/js": patch
"@adtrue/react": patch
"@adtrue/lint": patch
---

Sửa theo review nhóm C–F:

- Sidebar thu gọn: bấm / chạm vào nhóm mở flyout (trước đây hover mở rồi click đóng ngay).
- Combobox từ `<select required>`: `required`, `aria-describedby`, `aria-invalid` chuyển sang ô nhập nhìn thấy được, nên trình duyệt báo lỗi khi chưa chọn thay vì chặn submit im lặng.
- `adtrue-ui fix --tokens`: không đụng biến Sass, `#{…}`, chuỗi trong ngoặc; giữ comment trong giá trị; hex có alpha chỉ được báo.
- AT-ICON-01: sprite dự án có `?v=…` không bị báo nhầm.
- Recipe Drupal 7: sidebar dựng từ `menu_tree_all_data()`; mục đang chọn khớp khi query của link nằm trong query hiện tại, hoặc theo đường dẫn cha; fieldset giữ id, class riêng, `form-wrapper` và mô tả; ô bảng nhận render array; `data-label` không escape hai lần. Checker không báo `form-wrapper` cạnh class `at-`.
