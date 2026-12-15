---
"@adtrue/tokens": minor
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/react": minor
---

Góp ý AdTRUE Cloud đợt 3, nhóm B (thêm mới):

- **Token:** `--at-font-size-display` (40px) và `--at-line-height-display` (1.2) cho số lớn. Bảng màu phân loại `--at-color-category-1` … `-8` cùng `--at-color-category-on` (trắng): giá trị cố định ở cả chế độ sáng và tối, chữ trắng đạt 4.5:1 trên mọi màu, dành cho màu người dùng tự chọn cho dữ liệu của họ (lưu chỉ số 1–8, không lưu mã màu).
- **Component mới `metric`** (React `Metric`): một con số lớn kèm nhãn, tổng và mức thay đổi, đặt trong thân thẻ; `at-metric--display` dùng cỡ 40px. Thay cho `at-stats` một mục trong thẻ có padding.
- **`AdtrueUI.alert({ title, text, danger, ok })`:** hộp thông báo một nút thay `window.alert()`, cùng markup `at-confirm`, giữ và trả focus. Promise của `alert` và `confirm` resolve sau khi dialog đã đóng hẳn.
- **Bảng:**
  - `td.at-table__empty` (React `TableCell kind="empty"`): ô của dòng "chưa có dữ liệu", trải hết các cột; trên điện thoại không in nhãn, không có khung thẻ. AT-ARIA-01 không đòi `data-label` cho ô này.
  - `at-table__num--success` / `--warning` / `--danger` (React `TableCell tone`): tô màu con số cần nổi bật, đạt 4.5:1 trên dòng thường, dòng chẵn và dòng đang chọn.
- **Schedule:** ví dụ khối theo màu phân loại (`--at-schedule-block: var(--at-color-category-N)`).
