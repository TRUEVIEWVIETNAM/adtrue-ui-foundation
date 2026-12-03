## Mục đích

Lúc lưu là lúc người dùng tin sản phẩm hoặc thôi tin nó. Người quản lý chiến dịch sửa playlist cho 120 màn hình cần biết ba điều ở mọi thời điểm: việc của mình đã lưu chưa, đang lưu, hay đã lỗi. Trang này quy định cách sản phẩm AdTRUE lưu (bằng nút hay tự động), cách hiện từng trạng thái, và cách giữ an toàn cho phần việc chưa lưu.

## Cấu tạo

| Phần | Component | Vai trò |
|---|---|---|
| Nút lưu | [Button](/components/button/) `at-btn--filled` ở cuối form | Lưu tường minh; chuyển sang bận bằng `aria-busy="true"` trong lúc lưu. |
| Trạng thái tự lưu | [Status dot](/components/status-dot/) (`at-status`) cạnh tiêu đề hoặc thanh công cụ của trình soạn | "Đã lưu lúc 14:30", "Đang lưu…", "Chưa lưu được". |
| Đã lưu, sau khi đổi trang | [Alert](/components/alert/) `at-alert--success` dưới page header | Xác nhận lần lưu có chuyển hướng (POST, rồi GET `?saved=1`). Chạy không cần JavaScript. |
| Đã lưu, vẫn ở trang cũ | [Toast](/components/toast/) `at-toast--success` | Xác nhận thay đổi nhỏ ngay tại chỗ (đổi thứ tự, bật tắt). |
| Lỗi | [Alert](/components/alert/) `at-alert--danger` có nút thử lại | Nói cái gì lỗi, giữ nguyên dữ liệu, có "Thử lại". |
| Lưu lâu hoặc chạy nền | [Notification](/components/notification/) | Đồng bộ xuống nhiều màn hình: tiến độ trước, kết quả sau. |

### Lưu bằng nút hay tự lưu

| Chọn | Khi nào |
|---|---|
| Lưu bằng nút | Tạo bản ghi mới, hoặc thay đổi có hiệu lực trên màn hình thật hay tốn tiền: chiến dịch, lịch phát, ngân sách. Người dùng muốn xem lại trước khi chạy thật, và lưu là một quyết định. |
| Tự lưu | Bản nháp và chỉnh sửa nhỏ an toàn để giữ từng bước: thứ tự playlist, ghi chú, chiến dịch nháp chưa xuất bản. Mất việc tệ hơn một lần lưu thừa. |

Không trộn cả hai trên cùng các ô. Một bản nháp tự lưu vẫn có thể kết thúc bằng nút "Xuất bản" tường minh, chính là quyết định.

## Quy tắc

- **Dùng nút lưu khi thay đổi chạy thật hoặc tốn tiền; chỉ tự lưu bản nháp và chỉnh sửa an toàn.** Người dùng muốn xác nhận thứ sẽ lên màn hình thật, và không muốn mất bản nháp.
- **Hiện trạng thái đang lưu ngay trên nút bằng `aria-busy="true"` và nhãn đang diễn ra ("Đang lưu playlist").** Phản hồi hiện đúng chỗ vừa bấm, và `aria-busy` chặn lần bấm thứ hai.
- **Chặn gửi hai lần trong code nữa, không chỉ dựa vào kiểu bận.** Nhấn Enter trong một ô có thể gửi form lần nữa; request thứ hai có thể tạo ra chiến dịch trùng.
- **Lưu xong mà đổi trang thì hiện `at-alert` thành công dưới page header; chỉ dùng toast cho thay đổi nhỏ tại chỗ.** Alert còn nguyên sau chuyển hướng và chạy không cần JavaScript; toast biến mất sau 5 giây và dễ bị bỏ lỡ.
- **Lưu lỗi thì giữ nguyên dữ liệu, nói cái gì lỗi trong `at-alert--danger`, và có "Thử lại".** Lỗi cần một hành động, và phải gõ lại phần việc đã mất là thứ khiến người dùng thôi tin sản phẩm.
- **Không bao giờ chỉ báo lỗi lưu bằng toast.** Toast tự ẩn, còn lỗi phải ở lại cho tới khi người dùng xử lý xong.
- **Cảnh báo trước khi rời trang có thay đổi chưa lưu, và chỉ khi đó.** Mất mười phút sửa vì một cú bấm nhầm tệ hơn một câu hỏi; hỏi cả khi chẳng có gì thay đổi thì người dùng sẽ quen bỏ qua câu hỏi.
- **Hiện thời điểm tự lưu gần nhất ("Đã lưu lúc 14:30").** Giờ cụ thể chứng minh việc lưu đã xảy ra; một dấu tick trơ trọi không nói là khi nào.

## Nên và không nên

Trong lúc request chạy, nút giữ nguyên vị trí và bề rộng, nói việc đang làm, và bỏ qua các lần bấm tiếp.

<!-- example: save-busy -->

Sau chuyển hướng, alert thành công là thứ đầu tiên dưới page header. Nó gọi tên thứ vừa lưu và việc gì sẽ xảy ra tiếp.

<!-- example: saved-alert -->

Khi lưu lỗi, câu lỗi ở lại trên trang cùng nút thử lại, và form giữ mọi giá trị người dùng đã nhập.

<!-- example: save-failed -->

Trình soạn tự lưu hiện một trong các trạng thái này tại một thời điểm, trong vùng `aria-live="polite"` cạnh tiêu đề.

<!-- example: autosave-status -->

Với thay đổi nhỏ tại chỗ (kéo một video sang vị trí mới), toast là đủ.

<!-- example: saved-toast -->

<!-- example: busy-no-label -->

<!-- example: toast-error -->

### Rời trang khi chưa lưu

- Theo dõi form có khác với dữ liệu lúc tải hay không (không chỉ là đã chạm vào ô nào chưa).
- Khi điều hướng bằng trình duyệt (đóng tab, tải lại), dùng hộp hỏi `beforeunload` của chính trình duyệt. Chữ trong đó không đổi được, không sao.
- Khi điều hướng trong ứng dụng (bấm link sidebar), hỏi bằng [Confirm](/components/confirm/): tiêu đề "Rời trang khi chưa lưu?", câu nói rõ sẽ mất gì, nút "Ở lại" (mặc định, `autofocus`) và "Rời trang" (`at-btn--filled at-btn--danger`).
- Với tự lưu thì không có gì để cảnh báo, trừ khi một lần lưu còn đang chạy hoặc đã lỗi: khi đó phải cảnh báo.

## Trợ năng

- Nút đang bận giữ nhãn chữ và có `aria-live="polite"`; không bao giờ thay nhãn bằng một spinner trơ trọi.
- Alert thành công dùng `role="status"`, alert lỗi dùng `role="alert"`. Sau chuyển hướng, alert là một phần của trang khi tải, đặt dưới page header, nên không cần chuyển focus.
- Trạng thái tự lưu nằm trong vùng `aria-live="polite"` để thay đổi được đọc ra mà không cướp focus; đọc ra khi lỗi, nhưng không đọc "Đã lưu" sau mỗi phím gõ (gom lại bằng debounce).
- Không dùng `disabled` trên nút lưu để chặn gửi hai lần: nó đưa nút ra khỏi thứ tự tab và trình đọc màn hình mất vị trí. `aria-busy="true"` cùng một lớp chặn trong code là đủ.
- Nút thử lại là một `button` thật trong form, nên dùng được bằng bàn phím và không cần JavaScript.

## Mở rộng

- **Lưu nhiều bản ghi cùng lúc** (áp một playlist cho 120 màn hình): coi đó là việc chạy nền. Hiện một `at-notification` có spinner, để người dùng làm tiếp, rồi thay bằng notification thành công hoặc lỗi có liệt kê chỗ hỏng ("3 màn hình chưa nhận lịch"). Xem [Loading](/ui-patterns/loading/).
- **Lỗi một phần**: nói bao nhiêu thành công và cái nào lỗi, giữ các mục lỗi ở trạng thái được chọn, và chỉ cho thử lại những mục đó.
- **Cập nhật lạc quan** (công tắc lưu ngay khi bật): hiện trạng thái mới ngay, nếu lưu lỗi thì trả lại trạng thái cũ và hiện alert lỗi cạnh control.
- **Xung đột** (người khác vừa sửa cùng chiến dịch): hiện `at-alert--warning` nói ai sửa, lúc nào, và cho chọn tải lại hoặc giữ bản của mình. Không ghi đè trong im lặng.
- Foundation chưa có component hay hàm JavaScript cho "thay đổi chưa lưu": dùng `beforeunload` và một `at-confirm` từ code ứng dụng như mô tả ở trên. Không tự chế thanh lưu dính đáy hay badge báo "chưa lưu".
