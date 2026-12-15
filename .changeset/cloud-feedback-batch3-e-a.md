---
"@adtrue/tokens": minor
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/react": minor
---

Góp ý AdTRUE Cloud đợt 3, nhóm E-a (sửa bố cục và overlay):

- Trong `at-stack` và `at-grid`, gap là khoảng cách duy nhất: `at-page-header`, `at-breadcrumb`, `at-field` (kể cả field là con duy nhất của một wrapper như `div.form-item` của Drupal), `at-pagination` và `at-tabs` không có panel tự bỏ margin trên dưới. Đứng ngoài stack thì giữ margin như cũ. (71, 72)
- `at-pagination--start` (React `<Pagination align="start">`): canh trái ở mọi cỡ màn hình, tránh nút nổi ở góc dưới phải. (73)
- Radio không còn tô màu theo `:indeterminate`: nhóm radio chưa chọn hiện ô trống, không còn trông như đã chọn hết. (74)
- `at-table__sub` đặt `display: block` ở độ ưu tiên 0, nên `at-table__sub at-stack at-stack--row` trên cùng phần tử vẫn là một hàng. (75)
- `--at-z-dropdown` đổi từ 1000 lên 1200: menu, popover, listbox nằm trên sidebar và topbar (1100), dưới dialog (1300). Lịch khoảng ngày mở từ mép trái của trường (`bottom-start`), không từ nút lịch ở cuối, nên không còn bị đẩy xuống dưới sidebar. (77)
- Menu và popover có JS giờ nằm ở `position: fixed` (trong suốt) cho tới khi JS đặt xong vị trí: mở menu ở dòng cuối của bảng cuộn không còn làm thanh cuộn nháy lên. (79)
