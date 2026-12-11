# Góp ý AdTRUE Cloud đợt 2, nhóm F: recipe Drupal 7 đầy đủ

**Spec:** `docs/superpowers/specs/2026-12-11-cloud-feedback-batch2-design.md`, nhóm F (F1, F2).

## Ràng buộc chung
- PHP 5.6, mọi giá trị in ra đều qua `check_plain` / `filter_xss_admin` / `url`.
- Form chỉ đổi markup khi opt-in (`#adtrue_ui`); còn lại về hàm của base theme hoặc core (`ADTRUE_THEME_at_fallback`).
- Test render bằng PHP CLI (`tools/ai-gen/test/drupal7/render-f.php`), HTML ra qua `adtrue-ui check` và `check --migrate` sạch.

## Task
1. **F1 form:** `password` → `at-password-input`; `file` → `at-upload` (input `files[...]` giữ tên của core); `container` → `at-form-actions` khi có class `form-actions`, còn lại giữ `form-wrapper`; fieldset `#collapsible` → `at-accordion` (`details`, mở trừ khi `#collapsed`).
2. **F1 bảng và phân trang:** `table` → `at-table-wrap` / `at-table`, `th scope`, `data-label` từ tiêu đề, `caption`, `empty`, tiêu đề sắp xếp qua `tablesort_header` của core; `pager` → `at-pagination` giữ query hiện tại. `adtrue_ui.js` biến `a.tabledrag-handle` của core thành `at-drag-handle` (icon `grip-vertical`, `aria-label` theo ô đầu của dòng) và bật `data-dragging` khi kéo.
3. **F2 cây menu:** `preprocess_page` đọc `menu_tree_page_data(variable_get('adtrue_ui_menu'))` khi biến này có: cấp 1 có con → `at-sidebar__section`, cấp 2 có con → `at-sidebar__group` (mở khi chứa mục đang chọn), cấp 3 → `at-sidebar__subitem`; số đếm từ `hook_adtrue_ui_menu_count($link)`; mục đang chọn khớp path và query. Không đặt biến thì giữ `main_menu` phẳng như cũ.

## Quyết định (ruling)
- Bảng và phân trang không thuộc form nên opt-in riêng: `'adtrue_ui' => TRUE` trong biến của `theme('table' | 'pager', …)`, hoặc `variable_set('adtrue_ui_tables', TRUE)` cho cả site. Đổi mọi bảng ngay sẽ phá trang chưa chuyển.
- Tay nắm kéo: tabledrag.js của core tự chèn `a.tabledrag-handle` sau khi trang tải, nên recipe đổi nó bằng JS (behavior trong `adtrue_ui.js`) thay vì in nút từ PHP.
- Mục đang chọn: trong các link cùng path, link có query trùng đúng query hiện tại thắng; không có thì link không query. Chỉ một mục được chọn.
