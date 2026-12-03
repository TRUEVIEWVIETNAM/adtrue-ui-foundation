## Mục đích

Đăng nhập là chứng minh mình là ai; cấp quyền là cho một ứng dụng khác thay mặt mình làm việc. Cả hai là cổng người dùng phải đi qua trước khi làm việc thật, nên phải ngắn, rõ và không thể hiểu nhầm. Đây cũng là chỗ kẻ tấn công nhắm tới đầu tiên, nên màn hình không được để lộ một tài khoản có tồn tại hay không, và trang đồng ý phải nói chính xác quyền nào đang được cấp.

Các màn hình này nằm ngoài ứng dụng: dùng [Auth layout](/components/auth-layout/) (`at-auth`), không bao giờ dùng app shell. AdTRUE ID là tài khoản chung cho mọi ứng dụng AdTRUE, nên các trang của nó mang panel thương hiệu AdTRUE, còn ứng dụng xin quyền được gọi tên bằng chữ.

## Luồng

1. **Đăng nhập.** Email và mật khẩu, cả hai có nhãn, trình quản lý mật khẩu của trình duyệt điền được. Một nút filled rộng hết card "Đăng nhập", và "Quên mật khẩu?" bên dưới card.
2. **Lỗi.** Sai email hoặc mật khẩu thì hiện một `at-alert--danger` phía trên form: "Sai email hoặc mật khẩu". Email giữ nguyên; mật khẩu được xoá.
3. **Mã một lần** (thiết bị mới, tài khoản nhạy cảm). Trang tiếp theo nói mã đã gửi tới đâu và còn hiệu lực bao lâu. Mã nhập vào [Pin input](/components/pin-input/) trong cùng card `at-auth`, bên dưới có "Gửi lại mã".
4. **Đồng ý cấp quyền** (chỉ khi một ứng dụng khác xin đăng nhập bằng AdTRUE ID). Trang nêu tên ứng dụng, tài khoản đang đăng nhập và từng quyền trong một [List](/components/list/). "Cho phép" là nút filled, "Từ chối" là nút mặc định. Hai nút dễ bấm như nhau.
5. **Quay về.** Thành công thì người dùng tới đúng nơi định tới (trang mở lúc đầu, hoặc ứng dụng đã xin quyền). Bấm "Từ chối" thì ứng dụng được báo và tự hiện thông báo của nó.

## Quy tắc

- **Không bao giờ nói phần nào của thông tin đăng nhập bị sai.** "Sai email hoặc mật khẩu" không cho kẻ tấn công biết một email có tài khoản hay không.
- **Đặt đúng `autocomplete` cho mọi ô.** `username`, `current-password` và `one-time-code` cho trình quản lý mật khẩu và điện thoại tự điền, vừa nhanh vừa an toàn hơn.
- **Nói mã đã gửi tới đâu, còn hiệu lực bao lâu và cách lấy mã mới.** Người dùng chuyển sang hộp thư rồi quay lại; thiếu thông tin này họ không biết nên chờ hay thử lại.
- **Nêu tên ứng dụng, tài khoản và từng quyền trên trang đồng ý.** Người dùng chỉ quyết định thật sự được khi thấy ai đang xin, với tư cách ai, và xin gì.
- **Để từ chối dễ như cho phép.** "Từ chối" nằm ngay dưới "Cho phép", cùng kích thước; giấu nó đi là biến việc đồng ý thành một cái bẫy.
- **Để trang đăng nhập ngoài app shell.** Sidebar khi chưa có phiên đăng nhập là điều hướng hỏng, và panel thương hiệu cho người dùng biết họ đang ở đúng AdTRUE ID.

## Nên và không nên

<!-- example: neutral-error -->

<!-- example: code-said-where -->

<!-- example: pin-no-label -->

<!-- example: vague-consent -->

## Trợ năng

- Tiêu đề card là h1 duy nhất của trang; `at-auth__main` là landmark `main`.
- Mọi ô nhập có `label for`. Ô đơn của pin input (`at-pin-input__single`) mang `id`, để mỗi ô được đọc là "Mã xác thực, ô 2 / 6".
- Lỗi đăng nhập dùng `role="alert"` để được đọc ngay khi hiện; đồng thời chuyển focus tới ô email.
- Danh sách quyền là `ul` thường có `aria-label`, được đọc là "danh sách, 3 mục" để người dùng nghe được có bao nhiêu quyền.
- Mọi thứ chạy được không cần JavaScript: form gửi bình thường, pin input là một ô có `maxlength` mà JavaScript tách thành nhiều ô, "Gửi lại mã" là nút submit.
- Không bao giờ chặn dán vào ô mật khẩu hay ô mã; người dùng dán từ trình quản lý mật khẩu và từ email.

## Mở rộng

- **Các cổng khác** (quên mật khẩu, đặt mật khẩu mới, chọn công ty sau khi đăng nhập) dùng cùng card `at-auth`: một h1, một câu ngắn, một form, một nút filled rộng hết card, một link trong `at-auth__foot`.
- **Lời giải thích ngắn** dưới tiêu đề là một `p` thường bên trong `at-auth__card`; card không có phần tử phụ đề, và khoảng cách của card đã giãn đoạn văn.
- **Quyền có rủi ro:** xếp từ yếu tới mạnh và nói giới hạn trong `at-list__meta` ("Không xoá được chiến dịch"). Với quyền nguy hiểm (thanh toán, xoá dữ liệu), thêm `at-alert--warning` phía trên các nút thay vì tô màu mục trong danh sách.
- **Danh tính ứng dụng:** gọi tên ứng dụng bằng chữ trong tiêu đề. Có thể đặt [Avatar](/components/avatar/) chữ viết tắt phía trên tiêu đề; không hiện logo của bên thứ ba mà mình không kiểm chứng được.
- **Mã qua SMS** dùng cùng trang; nói số điện thoại đã che bớt thay cho email.

Không tự chế card đồng ý, bộ icon quyền hay banner "Cho phép" tô màu. Trang này là `at-auth` + `at-list` + `at-btn`; nếu sau này có nhu cầu không đáp ứng được bằng các thứ đó, hãy đề xuất cho nền tảng thay vì tự thêm class.

## Ví dụ AdTRUE

AdTRUE ID theo từng bước: đăng nhập bằng email và mật khẩu, nhập mã một lần gửi qua email, và trang đồng ý cấp quyền khi ứng dụng AdTRUE Ads xin dùng tài khoản.

<!-- example: signin -->

<!-- example: email-code -->

<!-- example: consent -->
