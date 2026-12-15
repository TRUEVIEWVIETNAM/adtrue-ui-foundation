---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/react": minor
---

Góp ý AdTRUE Cloud đợt 3, nhóm E-b (component mới):

- `at-quick-filter` (React `QuickFilter`, `QuickFilterItem`, `QuickFilterMore`; behavior `quick-filter`): hàng chọn một bộ lọc của danh sách, mỗi mục kèm số đếm. Theo đề xuất của pilot, có chỉnh cho khớp DS: mục cao 36px (`--sm` 32px, điện thoại 44px), số đếm 24px, số đếm có tone dùng nền nhạt và chữ đậm màu, mục bằng 0 viền đứt với chữ `--at-color-text-muted` (đạt AA), bản `--scroll` trên điện thoại không dùng gradient. Thay cho `at-tabs--pills` khi có số đếm hoặc hơn 5 lựa chọn (mục 70). Mô tả "Use" của chip đổi thành "chọn vài giá trị ngắn trong form".
- `at-section-nav` (React `SectionNav`, `SectionNavLink`; behavior `section-nav`): mục lục cho trang cài đặt dài, cột dính bên trái từ 1024px, một hàng link trên điện thoại; JS đánh dấu phần đang xem. (76)
- `at-swatch` (React `SwatchPicker`): chọn một trong 8 màu phân loại bằng radio gốc, có vòng chọn, dấu check và tên màu cho trình đọc màn hình. (78)
