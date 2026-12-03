## Mục đích

Tạo là thêm một bản ghi mới: chiến dịch, playlist, nhóm màn hình, người dùng. Người dùng đến với một ý định và rời đi với một bản ghi đã tồn tại, tìm lại được. Màn hình phải làm rõ ba điều: ô nào bắt buộc, sai ở đâu, và bản ghi mới nằm ở đâu sau khi lưu.

Chọn vật chứa theo kích thước. Một hai ô (tên nhóm) đặt trong `dialog`. Nhiều nhóm ô (một chiến dịch) có trang riêng với [Page header](/components/page-header/) và mỗi nhóm một [Card](/components/card/), như trong [Forms](/ui-patterns/forms/).

## Luồng

1. Người dùng bấm hành động tạo ("Tạo chiến dịch"). Đây là nút filled duy nhất trong page header của trang danh sách.
2. Form mở ra với giá trị mặc định hợp lý đã điền sẵn (ngày hôm nay, bước ngân sách quen dùng của công ty) và ô đầu tiên sẵn sàng để gõ.
3. Người dùng điền các ô. Kiểm tra chạy khi rời ô và khi gửi, không chạy theo từng phím gõ.
4. Gửi mà còn lỗi: trang giữ nguyên, focus chuyển tới ô sai đầu tiên, mỗi lỗi ghi ngay dưới ô của nó.
5. Gửi thành công: bản ghi chỉ được lưu một lần (nút ở trạng thái bận trong lúc chờ), người dùng tới trang chi tiết của bản ghi mới, kèm một thông báo ngắn nói vừa tạo gì.

## Quy tắc

- **Đặt nhãn cho mọi ô, ở phía trên ô.** Nhãn vẫn hiện khi đang gõ nên người dùng không quên ô này để làm gì.
- **Chỉ hỏi những gì cần để tạo bản ghi.** Mỗi ô thừa là một lý do bỏ dở form; phần còn lại sửa sau được.
- **Viết lỗi thành việc cần làm, đặt dưới ô.** "Nhập tên chiến dịch" chỉ cách sửa, còn viền đỏ một mình thì không.
- **Để nút gửi luôn bấm được và kiểm tra khi gửi.** Nút bị khoá giấu mất lý do, còn form đã gửi chỉ được đúng ô cần sửa.
- **Dùng một nút filled, đặt tên bằng động từ và đối tượng.** "Tạo chiến dịch" nói rõ điều sẽ xảy ra; nút filled thứ hai sẽ tranh sự chú ý.
- **Đưa người dùng tới bản ghi vừa tạo.** Người dùng muốn kiểm tra hoặc làm tiếp thứ vừa tạo, không muốn đi tìm nó trong danh sách.

## Nên và không nên

<!-- example: error-says-what -->

<!-- example: one-primary -->

<!-- example: placeholder-label -->

<!-- example: disabled-submit -->

## Trợ năng

- Mọi control nằm trong `at-field` có `label for`; ô bắt buộc có `required` và `at-field--required`.
- Control sai có `aria-invalid="true"` và `aria-describedby` trỏ tới `at-field__error`, để lỗi được đọc cùng với ô.
- Gửi thất bại thì chuyển focus tới ô sai đầu tiên, không chỉ cuộn trang.
- Gom các ô liên quan (khoảng ngày) trong `fieldset` có `legend`, như [Date range picker](/components/date-range-picker/).
- Form gửi bình thường khi không có JavaScript; kiểm tra phía trình duyệt chỉ giúp nhanh hơn.

## Mở rộng

Dựng form tạo mới từ khung của [Forms](/ui-patterns/forms/): `at-page-header`, rồi `form` với `at-stack at-stack--gap-6`, mỗi nhóm ô một `at-card`, các ô cách nhau `at-stack--gap-4`, cuối cùng là hàng có nút gửi filled và link Huỷ dạng subtle gray.

- **Chọn control theo dữ liệu:** số chính xác dùng [Number input](/components/number-input/), một khoảng thời gian dùng [Date range picker](/components/date-range-picker/), nhiều mục từ danh sách có sẵn dùng [Multi-select](/components/multi-select/), mã xác thực dùng [Pin input](/components/pin-input/).
- **Đơn vị ghi trong nhãn** ("Ngân sách (₫)") vì ô nhập không có chỗ cho tiền tố hay hậu tố; không tự vẽ ký hiệu tiền trong ô.
- **Form dài:** chia thành nhiều card trước. Chỉ dùng [Stepper](/components/stepper/) khi bước sau thật sự phụ thuộc câu trả lời ở bước trước.
- **Lưu nháp** là một `at-btn` mặc định đặt cạnh nút filled, không bao giờ là nút filled thứ hai.
- **Sau khi lưu,** xác nhận bằng [Toast](/components/toast/) trên trang bản ghi, như mô tả trong [Saving](/ui-patterns/saving/).

Không tự chế thanh nút dính cuối trang, tiêu đề nhóm tô màu hay dấu sao bắt buộc riêng: `at-field--required` đã vẽ dấu đó.

## Ví dụ AdTRUE

Tạo chiến dịch DOOH: tên, thời gian chạy, ngân sách bằng đồng và các nhóm màn hình sẽ phát. Ô ngân sách còn trống nên hiện lỗi như sau khi bấm gửi.

<!-- example: campaign-form -->
