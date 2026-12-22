---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/react": minor
"@adtrue/lint": minor
---

Góp ý AdTRUE Cloud đợt 4 (phần 2):

- Tree: `data-at-tree-check="node"` (React `check="node"`), tick một nút là chọn chính nút đó; con hiện "đã gồm", bị khoá và không gửi. `TreeGroup` có `check`.
- Tree select: `checkMode="node"`, và chế độ chọn một (`data-at-tree-select="single"`, React `single`) với radio, trigger hiện đường dẫn "Media › 2026 › Tết".
- Card: `at-card--danger` (React `danger`) cho vùng nguy hiểm, kèm hướng dẫn trong mẫu Settings.
- Form actions: `at-form-actions--card` (React `card`) cho thanh lưu của trang nhiều thẻ.
- Inline edit: `data-at-saved-text` (React `savedText`) đổi câu đọc sau khi lưu.
- JS: `isVi()` và `langOf()`; `lang` viết hoa hoặc kiểu máy chủ (`VI`, `VI-VN`, `vi_VN`) là tiếng Việt ở mọi behavior.
- Checker: AT-ARIA-01 báo checkbox của cây `node` và radio của cây `single` thiếu `name` / `value`, hoặc khác `name`.

Thay đổi giao diện:

- Trang có `at-chat__launcher` trong `at-shell` tự chừa chỗ ở đáy (trang không có app shell tự đặt padding); toast và Back to top đứng trên nút; nút nâng lên khi có thanh dính đáy. Sản phẩm đã tự chừa chỗ thì xoá rule của mình.
- Điện thoại có `at-bottom-nav`: thanh `at-form-actions--sticky` đứng trên thanh điều hướng, không còn bị che.
- Preset dạng ô: dấu tích ở góc trên phải, ô không cao lên khi bấm.
- Bảng ẩn cột đầu hoặc cuối vẫn bo góc theo cột đang hiện; bảng trong thẻ flush vuông góc ở cả header và dòng tổng.
- Tree select: đặt lại form (reset) thì các tag về lựa chọn ban đầu.
