# Lịch: ngày ngoài tháng không mang trạng thái (sửa lỗi tô tím 3 ô)

Ngày: 2026-12-02. Cỡ việc: thay đổi nhỏ. Trạng thái: đã duyệt.

## Vấn đề
Trên `screens/report.html`, chọn khoảng 24/11–30/11 thì popover tô tím 3 ô: 24/11, 30/11 ở lịch tháng 11 và 30/11 ở ô lấp đầu lịch tháng 12. Ngày hôm nay (02/12) cũng có viền ở cả hai lịch.

Nguyên nhân: `Calendar.draw()` (`packages/js/src/calendar.ts`) vẽ 6 hàng gồm cả ngày tháng bên cạnh (`data-outside`) và gắn `data-selected`, `data-range`, `data-today` cho mọi ô, không trừ ngày ngoài tháng. Hai lịch đứng cạnh nhau làm ngày giáp ranh hiện hai lần kèm trạng thái.

## Mục tiêu
- Mỗi ngày mang trạng thái chọn / trong khoảng / hôm nay ở đúng một ô trong popover.
- Khoảng 24/11–30/11: đúng 2 ô `data-selected`, 1 ô `data-today` trong cả popover.

## Không làm
- Nối dải tô nhạt liền vào ô đầu và cuối khoảng (để sau).
- Đổi hành vi bàn phím.

## Cách đã cân nhắc
1. **Ẩn hẳn ô ngoài tháng ở lịch hai tháng, lịch một tháng giữ ô mờ nhưng bỏ trạng thái** (đã chọn): lịch khoảng không còn ngày trùng; lịch một tháng vẫn có ngữ cảnh tuần đầu/cuối.
2. Mọi nơi giữ ô mờ, bỏ trạng thái, không bấm được: ít thay đổi hơn nhưng lịch khoảng vẫn hiện trùng số ngày, dễ gây rối.
3. Ẩn ô ngoài tháng ở mọi lịch: đơn giản nhưng lịch một tháng mất ngữ cảnh, khác Mantine mặc định.

## Thiết kế
- `Calendar` nhận tuỳ chọn ẩn ngày ngoài tháng (cách đặt tên là việc của người làm). `daterange` bật tuỳ chọn này cho cả hai lịch.
- Khi ẩn: ô vẫn giữ chỗ trong lưới (`<td>` trống, không có nút) để hai lịch cao bằng nhau; không bấm, không focus được.
- Khi không ẩn (datepicker, datetimepicker): ô ngoài tháng vẫn mờ và bấm được, nhưng không có `data-selected`, `data-range`, `data-today`, và `aria-selected="false"`.
- Bàn phím giữ nguyên: mũi tên qua ranh giới tháng chuyển tháng; focus luôn nằm trong tháng đang hiện nên không rơi vào ô bị ẩn.

## Kiểm thử
- TDD trong `packages/js/test/new-inputs.test.ts`: test khoảng 24/11–30/11 (2 ô chọn, 1 ô hôm nay) viết trước.
- Thêm test cho lịch một tháng: ô ngoài tháng không mang trạng thái.
- Ảnh chụp kiểm thử giao diện của date picker / date range picker có thể đổi, cần chụp lại. `pnpm check` phải xanh.
