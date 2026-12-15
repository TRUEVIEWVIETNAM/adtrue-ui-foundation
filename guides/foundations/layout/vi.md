## Mục đích

Mọi màn hình AdTRUE nằm trong cùng một khung: sidebar navy, topbar và vùng chính bắt đầu bằng page header. Dùng lại khung này thì người dùng không phải học lại vị trí điều hướng, tiêu đề trang hay hành động chính. Trang này giải thích khung, độ rộng và lưới của nội dung, khoảng cách giữa các khối, để màn hình chưa có trong bộ nền vẫn thẳng hàng với các màn hình khác.

## Cấu tạo

| Phần | Class | Vai trò |
|---|---|---|
| App shell | `at-shell` (`data-at-shell`) | Lưới gồm sidebar, topbar và vùng chính. `at-shell--fit` làm khung cao đúng một màn hình (chat, bản đồ, trình soạn). |
| Sidebar | `at-shell__sidebar` chứa `at-sidebar` | Điều hướng nền navy `#1b1440` kèm logo. Rộng đủ 240px trên màn hình lớn, thu thành dải icon trên tablet, thành drawer trên điện thoại (xem [Responsive](/foundations/responsive/)). |
| Topbar | `at-shell__topbar` chứa `at-topbar` | Nút menu (điện thoại), tên công ty hoặc workspace, thao tác tài khoản. |
| Vùng chính | `at-shell__main` | Nội dung trang. Lề trong `--at-space-4`, từ 768px là `--at-space-6`. |
| Page header | `at-page-header` | h1 duy nhất của trang, một dòng mô tả (số lượng hoặc trạng thái) và các hành động của trang. |
| Nội dung | `at-stack at-stack--gap-4` | Các khối của trang (card, bộ lọc, bảng), cách nhau `--at-space-4` (16px). |

Nền trang là `--at-color-bg` (khoảng `#fafafa`); card và bảng là bề mặt trắng (`#fff`) có viền 1px (khoảng `#e4e4e7`).

## Quy tắc

- **Mở đầu mỗi trang bằng một `at-page-header` và một h1.** Tiêu đề cho người dùng và trình đọc màn hình biết họ đang ở đâu, h1 thứ hai làm hỏng dàn ý của trang.
- **Page header có tối đa một nút đậm.** Đó là hành động chính của trang ("Tạo chiến dịch"); xuất báo cáo và hành động phụ dùng `at-page-header__link` hoặc nút mặc định.
- **Tạo khoảng cách giữa các khối bằng `at-stack at-stack--gap-4`, không dùng margin.** Một khoảng 16px chung cho mọi khối giữ nhịp giống nhau ở mọi trang, còn margin đặt riêng từng khối sẽ lệch dần theo thời gian. Trong `at-stack` và `at-grid`, gap là khoảng cách duy nhất: page header, breadcrumb, field, pagination và tabs không có panel tự bỏ margin ngoài ở đó.
- **Xếp các card ngang hàng bằng `at-grid`, không dùng bảng hay flex tự viết.** Lưới đã tự về một cột trên điện thoại (2 cột từ 768px, tối đa 4 cột từ 1024px) và giữ thứ tự DOM trùng thứ tự hiển thị.
- **Để app shell quyết định độ rộng; chỉ dùng `at-container` bên ngoài shell, và `at-container--narrow` cho một form đơn.** Nội dung trong shell lấp đầy vùng chính; trang đứng riêng dừng ở 1440px, còn form dễ đọc nhất khi rộng tối đa 720px.
- **Giữ khoảng cách trên lưới 4px bằng token `--at-space-*`.** Giá trị lệch lưới (10px, 30px) làm các khối gần thẳng mà không thẳng, nhìn như lỗi.

<!-- example: page-structure -->
<!-- example: margin-spacing -->
<!-- example: two-titles -->

## Mở rộng

**Hai cột.** Dùng `at-grid at-grid--cols-2` và gắn thêm `at-grid__cell` cho từng card (`at-card at-grid__cell`). Hai cột bằng nhau, khoảng cách `--at-space-4`, trên điện thoại xếp chồng theo thứ tự DOM, nên đặt khối quan trọng hơn lên trước.

<!-- example: two-column -->

**Form.** Trang chỉ có một form đặt trong `at-container at-container--narrow`; các ô xếp dọc bằng `at-stack at-stack--gap-4`. Hai ô ngắn đặt cạnh nhau (ví dụ ngày bắt đầu và ngày kết thúc) dùng `at-grid at-grid--cols-2` với `at-field at-grid__cell`.

<!-- example: narrow-form -->

**Layout bộ nền chưa có** (cột chính rộng kèm cột phụ hẹp, thanh công cụ ghim phía trên danh sách): ghép từ `at-stack` (hàng ngang với `at-stack--row`, `at-stack--wrap`, `at-stack--between`, `at-stack--align-end`) và `at-grid`. Nếu buộc phải viết CSS, viết trong layer riêng và chỉ dùng token (`gap: var(--at-space-4)`, `padding: var(--at-space-6)`), đặt tên class không có tiền tố `at-`, về một cột dưới 768px, giữ thứ tự DOM trùng thứ tự hiển thị. Không lồng `at-container`, không thêm sidebar thứ hai, không đưa điều hướng vào page header.

Cột chính kèm panel bên có độ rộng cố định (ví dụ hai phần ba và một phần ba) chưa có trong bộ nền; hỏi nhóm AdTRUE UI trước khi tự dựng để đưa nó vào bộ nền.
