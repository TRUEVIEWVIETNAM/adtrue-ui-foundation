---
"@adtrue/lint": patch
---

Góp ý AdTRUE Cloud đợt 2, nhóm F (recipe Drupal 7):

- Theme function mới cho form opt-in: `password` (`at-password-input`), `file` (`at-upload`), `container` (`at-form-actions` cho actions, `at-stack` cho container khác), fieldset `#collapsible` (`at-accordion`).
- `theme('table')` / `theme('pager')` với `'adtrue_ui' => TRUE` hoặc biến `adtrue_ui_tables`: `at-table` (`data-label`, `aria-sort`) và `at-pagination` giữ query; `adtrue_ui.js` đổi tay nắm tabledrag thành `at-drag-handle`.
- `preprocess_page` dựng sidebar 3 cấp từ `menu_tree_page_data()` (biến `adtrue_ui_menu`): section, group, subitem, số đếm qua `hook_adtrue_ui_menu_count()`, mục đang chọn theo path và query.
- Checker: `form-wrapper` cạnh `at-stack` không bị báo.
