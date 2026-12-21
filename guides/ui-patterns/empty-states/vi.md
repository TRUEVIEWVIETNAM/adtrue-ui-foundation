## Mục đích

Danh sách, bảng hay khung không có gì để hiện vẫn là một màn hình người dùng phải hiểu. Trạng thái trống cho biết vì sao trống và làm gì tiếp, để không ai phải nhìn một vùng trắng và tự hỏi trang có bị lỗi không. Có ba lý do khác nhau dẫn tới trống, mỗi lý do cần thông điệp và hành động riêng:

| Loại | Khi nào | Hành động tiếp theo |
|---|---|---|
| Chưa có dữ liệu (lần đầu) | Tài khoản chưa có playlist, chiến dịch hay màn hình nào | Tạo bản ghi đầu tiên |
| Không có kết quả | Bộ lọc hoặc tìm kiếm không khớp gì | Xoá hoặc nới bộ lọc |
| Lỗi tải | Yêu cầu lỗi hoặc quá thời gian | Thử lại |

## Cấu tạo

Trạng thái trống là một khối `at-empty` đặt đúng chỗ nội dung sẽ hiện, dưới page header (header vẫn giữ nguyên):

- một icon (`width="40"`) cùng họ với đối tượng của danh sách (icon `playlist` cho playlist, `search` cho kết quả tìm kiếm);
- `at-empty__title`: một dòng ngắn gọi tên tình huống ("Chưa có playlist");
- `at-empty__text`: một câu giải thích hoặc nói cần làm gì;
- `at-empty__actions`: một nút hoặc link đưa người dùng đi tiếp.

Lỗi tải không phải trạng thái trống: đó là lỗi, hiện bằng `at-alert` với `at-alert--danger` ở chỗ nội dung, kèm link thử lại.

## Quy tắc

- **Luôn có hành động tiếp theo.** Vùng trống không có lối đi là ngõ cụt, và người dùng rời màn hình.
- **Nói rõ đây là loại trống nào.** "Chưa có playlist", "Không tìm thấy màn hình" và "Không tải được" cần hành động khác nhau, nên một câu chung "Không có dữ liệu" sẽ gây hiểu lầm.
- **Giữ page header, bộ lọc và ô tìm kiếm trên màn hình.** Người dùng cần thấy bộ lọc gây ra "không có kết quả" để sửa nó, và header cho biết họ đang ở đâu.
- **Chỉ dùng nút đậm (filled) cho việc tạo bản ghi đầu tiên.** Khi không có kết quả, việc chính là sửa bộ lọc, nên "Xoá bộ lọc" là nút thường và trang chỉ giữ một hành động đậm.
- **Hiện lỗi tải là lỗi, không phải trống.** Ghi "Chưa có chiến dịch" khi yêu cầu bị lỗi khiến người dùng tưởng dữ liệu đã mất.
- **Không hiện trạng thái trống khi đang tải.** Chớp lên "Chưa có dữ liệu" trước khi các dòng về là thông tin sai; hiện skeleton cho tới khi biết kết quả.

## Nên và không nên

Lần đầu dùng: tiêu đề gọi tên đối tượng, câu mô tả nói lợi ích, hành động chính tạo bản ghi đầu tiên.

<!-- example: first-use -->

Không có kết quả: câu mô tả nhắc lại điều đã lọc, hành động xoá bộ lọc.

<!-- example: no-results -->

Lỗi tải: alert màu danger ở chỗ danh sách, nói chuyện gì xảy ra và có link thử lại tải lại đúng URL đó.

<!-- example: load-failed -->

Thân bảng rỗng không nói gì; người dùng không phân biệt được "chưa có", "đang tải" hay "đã lỗi".

<!-- example: bare-table -->

Một tiêu đề không giải thích, không hành động để người dùng ở ngõ cụt.

<!-- example: no-next-step -->

## Trợ năng

- Trạng thái trống là chữ thường trong luồng trang, trình đọc màn hình đọc theo thứ tự; không ẩn nó bằng `aria-hidden`.
- Icon chỉ để trang trí (`aria-hidden="true"`); tiêu đề mang ý nghĩa.
- Khi lọc hoặc tìm kiếm chạy mà không tải lại trang, thông báo số kết quả (ví dụ "0 màn hình") trong một vùng `role="status"` để người dùng trình đọc màn hình biết danh sách đã trống.
- Alert lỗi tải dùng `role="alert"` để được đọc ngay.
- Hành động là link hoặc nút thật với nhãn là động từ ("Tạo playlist", "Xoá bộ lọc", "Thử lại"), không bao giờ là "Bấm vào đây".

## Mở rộng

- **Trạng thái trống trong card hoặc biểu đồ.** Đặt `at-empty` trong thân card; `at-chart` đã có sẵn `at-chart__empty` cho biểu đồ chưa có dữ liệu. Giữ tiêu đề card để người dùng biết cái gì đang trống.
- **Trạng thái trống trong khung nhỏ** (danh sách bên, dropdown). Bỏ icon và vùng hành động, giữ `at-empty__title` và `at-empty__text`; hành động có thể là một link trong câu.
- **Trống vì thiếu quyền.** Nếu người dùng không được xem các bản ghi, đó là trang 403 ([Result](/components/result/) với `at-result__code`), không phải danh sách trống; xem [Degraded experiences](/ui-patterns/degraded-experiences/).
- **Hai hành động.** Một hành động đậm và tối đa một nút thường hoặc link bên cạnh ("Xem hướng dẫn"). Nhiều lựa chọn hơn thì thuộc về chính trang đó.
- **Trống một phần.** Nếu chỉ một cột hay một widget không có dữ liệu, ghi "Chưa có" hoặc "—" trong ô đó thay vì cả khối trạng thái trống; khối trạng thái trống dành cho cả danh sách.
- Không tự chế hình minh hoạ, class trạng thái trống riêng hay nền màu: foundation không có bộ hình minh hoạ, và `at-empty` cố ý nhẹ nhàng để hành động nổi bật.
