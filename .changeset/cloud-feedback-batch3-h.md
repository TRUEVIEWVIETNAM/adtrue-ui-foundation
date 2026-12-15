---
"@adtrue/css": minor
"@adtrue/lint": minor
"@adtrue/react": minor
---

Góp ý AdTRUE Cloud đợt 3, nhóm H (mục 83–87, 89–92).

- **Thay đổi giao diện:** trên điện thoại (dưới 768px) `at-quick-filter` mặc định là một hàng vuốt ngang, không còn xuống nhiều dòng. Muốn giữ cách cũ thì thêm `at-quick-filter--wrap`. Hàng có menu "Thêm" (`__more`) vẫn xuống dòng. `--scroll` vẫn nhận nhưng không còn cần.
- **Drawer** mở dạng modal giữ header và footer trong khung nhìn, chỉ phần thân cuộn, kể cả khi một `<form>` bọc cả ba.
- **Khoá cuộn trang:** khi `at-dialog` hoặc `at-drawer` đang mở dạng modal, trang phía sau không cuộn theo (`overflow: hidden`, giữ chỗ thanh cuộn); dialog và thân drawer có `overscroll-behavior: contain`.
- **Swatch** nhận màu bất kỳ trong `--at-swatch` (mã hex đã lưu trong dữ liệu cũ); biến mới `--at-swatch-on` đổi màu dấu check cho màu sáng. Ví dụ mới "Custom colours"; React `SwatchOption.on`. AT-COLOR-01 không báo màu trong hai biến này.
- **Metric** có `at-metric__hint` (dòng ghi chú trung tính, React `hint`). Thẻ là link (`a.at-card`, React `<Card as="a" href>`) không gạch chân, có hover và vòng focus. Ví dụ mới "Clickable metric with a note".
- **`at-tabs--pills` không còn khuyên dùng** (CSS vẫn chạy tới 2.0): bỏ ví dụ Pills và các chỗ gợi ý "or pills"; meta có trường `deprecated`, trang docs và `ai/components/tabs.md` ghi rõ dùng gì thay. Rule mới **AT-TABS-01** (warn): `at-tabs--pills`, tab có `aria-pressed`, tabs trong `role="group"`.
- **Checker:** AT-CLASS-01 bỏ qua chuỗi không phải tên class (regex trong PHP). AT-MIGRATE-03: chuỗi trong phép so sánh không bị đọc thành class; `check_plain($class)` đọc phép gán của `$class`; helper có thẻ docblock `@adtrue-ui-classes` (cùng file hoặc trong project) được coi là đã kiểm; gợi ý sửa ghi rõ ba cách viết sạch.
- **Pattern list và kịch bản Filter:** trên hàng lọc chỉ có ô tìm và tối đa hai bộ lọc; phần còn lại sau nút "Bộ lọc khác (n)", popover tới bốn ô, drawer từ năm ô (ví dụ "Filters in a drawer"). Góc nhìn đã lưu dùng quick filter thay cho tabs.
