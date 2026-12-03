## Mục đích

Mỗi thông báo đều làm gián đoạn ai đó. Chọn đúng loại khung quyết định gián đoạn bao nhiêu: alert nằm yên trong trang, toast hiện lên rồi tự đi, dialog dừng mọi thứ cho tới khi có câu trả lời. Chọn loại nhẹ nhất vẫn làm được việc, và viết sao cho người dùng biết chuyện gì xảy ra và cần làm gì.

| Nhu cầu | Dùng | Tồn tại | Ví dụ |
|---|---|---|---|
| Một điều về trang này, còn đúng khi người dùng còn ở đây | `at-alert` trong trang | Tới khi tình huống thay đổi | "Chiến dịch sắp hết ngân sách" |
| Kết quả của thao tác vừa làm | Toast (`at-toast`) | Vài giây rồi biến mất | "Đã lưu playlist" |
| Thông báo dài hơn, đủ tiêu đề, mô tả, icon, thường từ hệ thống | Notification (`at-notification`) | Tới khi đóng, hoặc vài giây | "120 màn hình đã nhận lịch phát mới" |
| Quyết định phải đưa ra trước khi đi tiếp | Confirm (`at-confirm`) hoặc dialog (`at-dialog`) | Chặn tới khi trả lời | "Dừng chiến dịch?" |

## Cấu tạo

- **Alert**: icon, `at-alert__title` (một dòng nói chuyện gì xảy ra), `at-alert__text` tuỳ chọn (cần làm gì), form đóng tuỳ chọn. Nằm ngay dưới page header hoặc cạnh nội dung nó nói tới.
- **Toast**: chấm trạng thái, một dòng chữ (`at-toast__text`), link hành động tuỳ chọn (`at-toast__action`, thường là "Hoàn tác"), nút đóng. Các toast nằm trong một vùng `at-toaster` ở góc màn hình.
- **Notification**: theme icon, tiêu đề và mô tả, nút đóng cần JavaScript (`data-at-js-only`).
- **Confirm**: icon, tiêu đề dạng câu hỏi, một câu nói hệ quả, nút Huỷ và nút hành động gọi bằng động từ.

Mức độ là modifier màu trên từng loại: `info`, `success`, `warning`, `danger`. Mặc định là biến thể nhạt (nền nhạt từ `--at-color-<c>-light`, chữ từ `--at-color-<c>-light-text`); `at-alert--filled` dành cho thông báo hiếm hoi phải nổi hơn mọi thứ trên trang.

<!-- example: severities -->

## Quy tắc

- **Dùng khung nhẹ nhất làm được việc.** Mỗi bậc lên (alert, toast, dialog) tốn thêm sự chú ý, và người dùng sẽ quen tắt những thông báo làm phiền vô cớ.
- **Lỗi cần xử lý thì để trong trang, không để trong toast.** Toast biến mất sau vài giây, người dùng mất luôn chỉ dẫn để sửa lỗi.
- **Mỗi lúc chỉ một toast.** Một chồng toast che nội dung và vùi lỗi giữa các thông báo thành công; gộp thành một thông báo ("Đã lưu 5 màn hình, 1 lỗi").
- **Nói chuyện gì xảy ra, rồi cần làm gì.** "Không tải được video. Chọn file MP4 dưới 500 MB." giúp người dùng hành động; "Đã xảy ra lỗi" thì không.
- **Màu theo mức độ và không chỉ dựa vào màu.** Mọi thông báo có icon hoặc chấm và chữ nói rõ kết quả, vì không phải ai cũng phân biệt được màu.
- **Chỉ hỏi xác nhận trước việc không hoàn tác được.** Nếu hoàn tác được, làm ngay và đưa "Hoàn tác" vào toast; hỏi xác nhận ở mọi cú bấm khiến người dùng bấm qua theo quán tính.

## Nên và không nên

Alert về trang đang xem: còn hiện khi ngân sách còn thấp, nói rõ con số, hạn và cần làm gì.

<!-- example: page-alert -->

Kết quả thao tác: một toast, thì quá khứ, có hoàn tác thay cho hộp xác nhận.

<!-- example: toast-result -->

Quyết định chặn: câu hỏi gọi tên đối tượng, mô tả nói hệ quả, nút lặp lại động từ.

<!-- example: confirm-blocking -->

Năm toast cùng lúc che trang; lỗi duy nhất dễ bị bỏ qua.

<!-- example: toast-stack -->

Thông báo chỉ nói "đã xảy ra lỗi" kèm mã kỹ thuật không cho người dùng gì để làm.

<!-- example: vague-error -->

Alert thiếu role không được đọc khi xuất hiện.

<!-- example: alert-no-role -->

## Trợ năng

- `info` và `success` dùng `role="status"` (đọc khi rảnh); `warning` và `danger` dùng `role="alert"` (đọc ngay). Toast theo cùng quy tắc, và toaster là `role="region"` có tên ("Thông báo").
- Thông báo thêm vào sau khi trang tải phải được chèn vào một live region đã có sẵn, nếu không sẽ không được đọc.
- Không chuyển focus tới toast hay alert; chỉ chuyển focus vào dialog, và trả về nút mở khi dialog đóng. Trong confirm, autofocus nút Huỷ để một lần Enter nhầm không xoá dữ liệu.
- Toast có hành động ("Hoàn tác") phải ở đủ lâu để tới được bằng bàn phím, và dừng đếm khi đang hover hoặc focus.
- Sau POST và chuyển hướng, hiện kết quả bằng `at-alert` ở đầu nội dung: nó là một phần của trang, trình đọc màn hình tìm thấy mà không cần thông báo.

## Mở rộng

- **Flash message không cần JavaScript.** Toast cần JavaScript. Không có JS, máy chủ hiện cùng nội dung bằng `at-alert` ở đầu trang kế tiếp (POST, chuyển hướng, GET kèm thông báo); xem [Degraded experiences](/ui-patterns/degraded-experiences/).
- **Banner cho cả ứng dụng** (bảo trì, tài khoản bị tạm khoá): `at-alert--banner` dưới top bar, `info` hoặc `warning`, mỗi trang một cái.
- **Tiến độ của việc dài** (tải lên, đồng bộ): một `at-notification` có `at-spinner` thay icon, thay bằng kết quả khi xong; không thêm toast mới cho từng bước.
- **Kết quả hàng loạt**: một thông báo có số đếm ("Đã gỡ 12 màn hình, 2 màn hình lỗi") và link tới các mục lỗi, không phải mỗi mục một thông báo.
- **Thông báo primary hoặc gray**: `at-alert--primary` cho tin sản phẩm, `at-alert--gray` cho ghi chú trung tính; chúng không mang mức độ, nên không dùng cho lỗi.
- Không tự chế màu mức độ mới, vị trí toast riêng hay hiệu ứng nhấp nháy gây chú ý: bốn mức độ và token của chúng là toàn bộ từ vựng, thêm màu mới sẽ không có nghĩa gì với người dùng.
