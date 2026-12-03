## Mục đích

Xem là nhìn kỹ một bản ghi: chiến dịch, màn hình, playlist. Người dùng đến với một câu hỏi ("chiến dịch này có đúng tiến độ không?", "sao màn hình này im?") và phải tìm thấy câu trả lời ở phần trên trang mà không cần cuộn. Trang chi tiết xếp thông tin theo mức cần dùng: danh tính và trạng thái, rồi số liệu chính, rồi xu hướng, rồi chi tiết và lịch sử.

## Luồng

1. Người dùng mở bản ghi từ danh sách, kết quả tìm kiếm hoặc link trong thông báo.
2. [Page header](/components/page-header/) trả lời "đây là gì và có ổn không?": tên là h1, trạng thái bằng chấm kèm chữ, mã và chủ sở hữu, các thao tác trên bản ghi gom trong một menu "Thao tác".
3. [Stat strip](/components/stat-strip/) hiện ba bốn con số trả lời câu hỏi chính, mỗi số kèm tổng hoặc so sánh.
4. Bên dưới, [Chart frame](/components/chart/) cho thấy xu hướng, điều rút ra được viết thành chữ.
5. Sau đó là chi tiết ít xem hơn: lịch phát, thuộc tính trong [Description list](/components/description-list/), lịch sử trong [Timeline](/components/timeline/). Nếu nhiều, chia thành [Tabs](/components/tabs/) dạng link.
6. Từ đây người dùng sửa, xuất hoặc dừng bản ghi qua menu thao tác.

## Quy tắc

- **Đặt danh tính và trạng thái lên đầu.** Người dùng phải chắc mình đang ở đúng bản ghi và biết nó có cần chú ý không trước khi đọc gì khác.
- **Cho mỗi con số một ngữ cảnh.** "38.420 / 120.000" hay "+0,4 điểm so với tuần trước" nói con số tốt hay xấu; con số trơ trọi thì không.
- **Định dạng giá trị cho người đọc, không cho máy.** `1.234.567 ₫`, `dd/mm/yyyy`, `14:30` và trạng thái đã dịch đọc được trong một cái liếc; giá trị thô từ API dễ đọc sai.
- **Viết điều rút ra từ biểu đồ thành chữ.** Chữ phục vụ người dùng trình đọc màn hình và bất kỳ ai cần con số chính xác.
- **Gom thao tác trên bản ghi vào một menu.** Một hàng nút tranh chỗ với nội dung, và thao tác phá huỷ nằm cuối menu, như trong [Delete](/scenarios/delete/).
- **Hiện tối đa bốn con số chính.** Hơn bốn thì không số nào nổi bật; chuyển phần còn lại xuống chi tiết.

## Nên và không nên

<!-- example: stats-with-context -->

<!-- example: chart-summary -->

<!-- example: chart-no-text -->

<!-- example: raw-values -->

## Trợ năng

- Một h1 (tên bản ghi); mỗi card có h2 (`at-card__title`, `at-chart__title`) nối bằng `aria-labelledby`, để trang đọc lên như một dàn ý.
- Trạng thái là chấm kèm chữ, không bao giờ chỉ có màu; phần thay đổi của stat nói hướng bằng chữ ("+0,4 điểm", "2 offline").
- `at-chart__canvas` có `role="img"` và `aria-label` nêu điều rút ra; SVG bên trong có `aria-hidden`. Khi người dùng cần mọi giá trị, thêm bảng ẩn khỏi mắt hoặc link tới dữ liệu.
- Bảng giữ `caption` (có thể là `at-sr-only`) và `data-label` trên mọi ô, để thành thẻ có nhãn trên điện thoại.
- Tabs là link (`href="?tab=…"`), chạy được không cần JavaScript; danh sách tab có `aria-label`.

## Mở rộng

- **Xếp theo câu hỏi:** với chiến dịch là tiến độ so với kế hoạch; với màn hình là trạng thái online và lần đồng bộ cuối; với playlist là đang phát ở đâu. Stat strip hiện câu trả lời, không hiện mọi con số đang có.
- **Nhiều phần:** dùng lưới hai cột `at-grid at-grid--cols-2` các card cho nhóm thuộc tính ngắn, và chuyển sang tabs khi trang cần cuộn hơn khoảng hai màn hình.
- **Giá trị trực tiếp:** giá trị tự làm mới (số màn hình online) nói thời điểm đo ("lúc 14:30"); chỉ dùng thời gian tương đối ("5 phút trước") trong 24 giờ gần nhất.
- **Thiếu dữ liệu:** con số chưa tính được hiện "Chưa có dữ liệu" ở giá trị của stat, không hiện 0, vì 0 là một câu trả lời thật. Biểu đồ không có dữ liệu dùng `at-chart__empty`.
- **Màu biểu đồ:** dùng `at-chart-series-1` … `8` theo thứ tự và đặt tên từng chuỗi trong chú thích; không tự chọn màu.

Không tự chế ô KPI, card tô màu hay header gradient. Stat strip phẳng, có vạch ngăn; điểm nhấn đến từ cỡ chữ, không từ màu.

## Ví dụ AdTRUE

Chi tiết chiến dịch. Header nói đây là chiến dịch nào và đang chạy; bốn con số trả lời "có đúng tiến độ không?"; biểu đồ cho thấy xu hướng trong tuần kèm lời tóm tắt; lịch phát liệt kê khung giờ, ngày và nhóm màn hình.

<!-- example: campaign-detail -->
