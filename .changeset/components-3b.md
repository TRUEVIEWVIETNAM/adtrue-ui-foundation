---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/lint": minor
"@adtrue/react": minor
---

Bổ sung component và pattern, đợt 3b (bước 3 của lộ trình, spec `2026-12-17-components-3b-design.md`).

- Component mới: Inline edit, Transfer, Tree select, Cascader; React có `InlineEdit`, `Transfer`, `TreeSelect`, `Cascader`. Cả bốn chạy được khi tắt JS (form, danh sách checkbox, cây checkbox, các `<select>` theo tầng).
- `@adtrue/js`: behavior `inline-edit`, `transfer`, `tree-select`, `cascader`; sự kiện mới `at:search` (`{ query, pane? }`) cho tìm từ xa (`data-at-remote`); helper `filterItems` và `emptyNote`.
- `@adtrue/lint`: luật AT-INLINE-EDIT-01 (Inline edit không được nằm trong một form khác, vì Enter sẽ gửi form ngoài).
- Pattern mới: Common actions (thứ bậc nút, vị trí, bảng nhãn chuẩn cho 17 hành động, cách chọn component để chọn nhiều mục).
- `avoid` của Tree, Multi-select, Select và Combobox trỏ sang các component mới; trang Coverage cập nhật: không còn mục nào ở đợt 3b.
