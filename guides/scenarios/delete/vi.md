## Mục đích

Xoá là bỏ đi thứ có thể không lấy lại được: playlist, file media, màn hình trong nhóm. Hai kiểu hỏng trái ngược nhau: xoá nhầm, và bị hỏi "chắc chưa?" nhiều tới mức câu hỏi mất nghĩa. Kịch bản này cân hai bên theo cái giá của một lần nhầm.

Chọn cách bảo vệ theo thứ bị mất:

| Ảnh hưởng | Cách bảo vệ |
|---|---|
| Lấy lại được, chỉ ảnh hưởng người đang làm (bỏ bộ lọc, mục nháp) | Không cần, làm luôn |
| Lấy lại được, ảnh hưởng người khác (bỏ màn hình khỏi nhóm, chuyển media vào thùng rác) | Làm luôn, rồi cho **Hoàn tác** |
| Không lấy lại được hoặc ảnh hưởng rộng (xoá playlist đang dùng trên 12 màn hình, xoá công ty) | Hỏi trước bằng [Confirm](/components/confirm/) (`at-confirm`) |
| Vừa ảnh hưởng rộng vừa có khoảng hoàn tác ngắn | Xác nhận, rồi vẫn cho Hoàn tác |

## Luồng

1. Người dùng tìm thao tác xoá ở chỗ khó bấm nhầm: cuối menu thao tác của bản ghi, sau vạch ngăn, màu danger.
2. Nếu ảnh hưởng lớn, hộp `at-confirm` nêu tên đối tượng và hậu quả. Focus nằm sẵn ở "Huỷ".
3. Người dùng xác nhận bằng nút lặp lại động từ ("Bỏ khỏi nhóm", "Xoá playlist").
4. Thao tác chạy một lần. Trang cập nhật (dòng biến mất, số đếm giảm).
5. Một notification nói điều đã xảy ra và, nếu đảo ngược được, có nút "Hoàn tác". Hết khoảng hoàn tác thì thông báo biến mất; thùng rác hoặc nhật ký vẫn là đường quay lại.

## Quy tắc

- **Nêu tên đối tượng và hậu quả trong câu xác nhận.** "Bỏ LED 01 khỏi nhóm Hà Nội? Màn hình sẽ ngừng phát 3 chiến dịch" giúp người dùng kiểm tra mình chọn đúng.
- **Đặt tên nút xác nhận bằng động từ, không dùng "Có" hay "OK".** Người dùng đọc lướt nút chứ không đọc câu hỏi, nên chính nút phải nói nó làm gì.
- **Đặt focus ban đầu ở "Huỷ".** Một lần nhấn Enter theo thói quen phải là huỷ, không phải xoá.
- **Ưu tiên hoàn tác hơn hỏi xác nhận với thao tác đảo ngược được.** Hộp thoại ở mọi lần gỡ khiến người dùng quen bấm qua, làm lần xoá nguy hiểm thật kém an toàn hơn.
- **Đặt thao tác phá huỷ ở cuối, sau vạch ngăn.** Khoảng cách và màu cùng nhau chặn cú bấm nhầm; chỉ màu thì người mù màu không nhận ra.
- **Nói điều đã xảy ra sau khi xoá.** Dòng biến mất lặng lẽ khiến người dùng không chắc đã xong chưa và ảnh hưởng tới đâu.

## Nên và không nên

<!-- example: menu-danger-last -->

<!-- example: undo-trash -->

<!-- example: vague-confirm -->

<!-- example: confirm-no-role -->

## Trợ năng

- `at-confirm` là `dialog` có `role="alertdialog"`, `aria-labelledby` (tiêu đề) và `aria-describedby` (hậu quả). Đặt `autofocus` trên nút Huỷ.
- Nút danger được nhận ra nhờ chữ, không chỉ nhờ màu đỏ.
- Notification kết quả dùng `role="status"` để được đọc lên mà không kéo focus. Nút Hoàn tác nằm bên trong, tới được bằng Tab.
- Không có JavaScript thì xác nhận là một trang riêng: thao tác xoá dẫn tới trang đó, hộp thoại hiện mở ngay trong luồng trang, "Huỷ" là link quay lại, nút xác nhận gửi form.
- Sau khi dòng bị xoá biến mất, chuyển focus tới chỗ hợp lý gần đó (dòng kế tiếp, hoặc tiêu đề danh sách), không về đầu trang.

## Mở rộng

- **Xoá hàng loạt** (chọn nhiều dòng trong [Data table](/components/table/)) dùng cùng `at-confirm`, số lượng ở tiêu đề ("Xoá 5 video?") và, nếu ngắn, liệt kê tên trong phần mô tả.
- **Gõ lại tên để xác nhận** chỉ dành cho thao tác hiếm và phá huỷ nhất (xoá công ty). Thêm `at-field` có `at-input` gắn nhãn vào form trong hộp thoại; đừng biến nó thành mặc định.
- **Khoảng hoàn tác:** giữ notification tới khi người dùng đóng hoặc rời trang; [Toast](/components/toast/) tự ẩn chỉ chấp nhận được khi JavaScript của nó thêm nút Hoàn tác `at-toast__action` và giữ đủ lâu để đọc và bấm.
- **Xoá mềm:** khi bản ghi vào thùng rác, nói rõ ("chuyển vào thùng rác") và nói sẽ giữ bao lâu.

Notification không có chỗ riêng cho nút thao tác: đặt nút Hoàn tác `at-btn at-btn--subtle at-btn--sm` trong một form nhỏ sau `at-notification__text`, như các ví dụ. Không tự chế banner đỏ hay thanh đếm ngược.

## Ví dụ AdTRUE

Bỏ một màn hình khỏi nhóm. Màn hình vẫn còn, nhưng ngừng phát các chiến dịch của nhóm, ảnh hưởng tới nhà quảng cáo, nên thao tác hỏi trước rồi vẫn cho Hoàn tác.

<!-- example: remove-confirm -->

<!-- example: remove-undo -->
