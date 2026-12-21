## Mục đích

Chữ chiếm phần lớn giao diện: nhãn, nút, thông báo, con số. Sản phẩm AdTRUE được dùng bằng tiếng Việt bởi những người đọc ngân sách, lượt phát và lịch phát cả ngày, nên chữ phải ngắn, nhất quán và không gây hiểu nhầm. Trang này chốt văn phong và định dạng; màn hình nào theo đúng thì đọc lên giống phần còn lại của AdTRUE, dù ai viết.

## Quy tắc

- **Không dùng đại từ: không "bạn", không "quý khách".** Giao diện nói với mọi người trong công ty cùng lúc, đại từ hoặc quá thân mật hoặc quá khách sáo; một câu chỉ dẫn trơn ("Nhập email") vừa rõ vừa lịch sự.
- **Viết nút là động từ: "Lưu", "Tạo chiến dịch", "Xoá màn hình".** Nhãn nói đúng việc sẽ xảy ra khi bấm, để người dùng thao tác mà không phải đọc hết màn hình.
- **Câu lỗi nói việc cần làm: "Nhập email", "Chọn ít nhất một màn hình".** Người dùng cần cách sửa chứ không cần lời phán; bỏ "Lỗi!", dấu chấm than và lời trách.
- **Viết số dạng `1.234.567`, thập phân bằng dấu phẩy (`98,5`).** Đây là kết quả của `Intl` vi-VN (và là cách `@adtrue/js` đang làm), nên số gõ tay và số sinh ra khớp nhau.
- **Viết ngày dạng `dd/mm/yyyy` (`01/12/2026`).** Các picker dùng cùng định dạng, và người Việt đọc ngày trước tháng.
- **Viết tiền dạng `1.234.567 ₫`: ký hiệu đặt sau số, có khoảng trắng.** Đây là đầu ra của `Intl` vi-VN; không viết `₫1,234,567` hay `VND 1.234.567`.
- **Viết giờ theo 24h: `14:30`.** Lịch phát của màn hình chạy suốt ngày đêm, AM/PM dễ đọc nhầm.
- **Chỉ dùng thời gian tương đối ("5 phút trước") trong 24 giờ gần nhất, quá mốc đó thì hiện ngày.** "3 tuần trước" bắt người đọc tự đếm lùi; qua một ngày thì ngày cụ thể hữu ích hơn.
- **Viết hoa kiểu câu: chỉ viết hoa chữ đầu và tên riêng ("Tạo chiến dịch", "Thư viện media").** Viết Hoa Mọi Chữ là thói quen tiếng Anh, trong tiếng Việt trông như đang hét.
- **Đặt khoảng trắng giữa số và đơn vị ("24,6 MB", "15 giây", "1920 × 1080"); dấu phần trăm viết liền số ("98,5%").** Cách này khớp đầu ra của `Intl` vi-VN và giữ mọi cột trong bảng thẳng hàng như nhau.
- **Liên kết trong đoạn văn luôn gạch chân; trong bảng và danh sách chỉ gạch chân khi hover.** Chỉ màu thì không đủ để nhận ra liên kết (WCAG 1.4.1), còn bảng đầy gạch chân thì khó đọc lướt. Trong `.at-root`, mọi liên kết không mang class `at-`, kể cả liên kết chỉ có class của host (`active` của Drupal), dùng màu `--at-color-link`.

## Nên và không nên

### Nút

<!-- example: button-verbs -->
<!-- example: button-wordy -->

### Số, tiền, ngày, giờ

Mọi giá trị dưới đây theo đúng quy ước: số `1.234.567`, tiền `1.234.567 ₫`, thập phân `98,5%`, ngày giờ `01/12/2026 14:30`, đơn vị `24,6 MB`, thời gian tương đối trong 24 giờ.

<!-- example: formatted-values -->
<!-- example: formatted-mixed -->

### Câu lỗi

<!-- example: error-action -->
<!-- example: error-blame -->

### Liên kết

Liên kết nằm trong đoạn văn luôn có gạch chân: màu liên kết so với chữ thường dưới 3:1, nên không thể chỉ dựa vào màu để nhận ra (WCAG 1.4.1). Liên kết trong ô bảng và danh sách không gạch chân, chỉ gạch khi hover, vì vị trí của nó đã cho biết bấm vào được. Liên kết có class `at-` tự định kiểu; liên kết chỉ mang class riêng của dự án thì theo style của dự án, vì luật liên kết của AdTRUE UI có độ ưu tiên 0 và không bao giờ đè lên.

## Mở rộng

**Định dạng bằng code, không gõ tay.** Dùng `Intl.NumberFormat("vi-VN")` cho số, `Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" })` cho tiền và `Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })` cho ngày (thiếu các tuỳ chọn này nó in `1/12/2026`, không phải `01/12/2026`); tự ghép giờ sau ngày (`01/12/2026 14:30`), vì tuỳ chọn `dateStyle` / `timeStyle` đặt giờ lên trước; các component của `@adtrue/js` dùng cùng định dạng bên trong, nhưng gói chưa có hàm định dạng công khai. `Intl` đặt khoảng trắng không ngắt dòng giữa số và `₫`, giữ ký hiệu cùng dòng với số; giữ nguyên khi chép kết quả. Trên nền server (Go, PHP) hãy sinh đúng chuỗi như vậy: dấu chấm phân nghìn, dấu phẩy thập phân, ký hiệu đặt sau.

**Chữ mới.** Trạng thái trống: nói cái gì chưa có và bước tiếp theo ("Chưa có playlist. Tạo playlist đầu tiên."). Hộp xác nhận: nêu đối tượng và hệ quả ("Xoá màn hình LED 01? Lịch phát của màn hình sẽ bị huỷ."). Thông báo thành công: nói việc đã làm ("Đã lưu playlist"). Nhãn chỉ vài chữ; phần giải thích đặt ở dòng gợi ý của ô, không nhét vào nhãn.

**Đơn vị.** Dùng dạng ngắn mà người dùng đã quen: MB, GB, px, giây, phút, giờ. Trong bảng, đặt đơn vị ở tiêu đề cột ("Thời lượng (giây)") và để ô chỉ có số, để số luôn căn phải (`at-table__num`).

**Từ tiếng Anh.** Giữ các thuật ngữ sản phẩm mà người dùng vẫn nói bằng tiếng Anh (playlist, media, DOOH, CTR) và tên component trong tài liệu; còn lại dịch hết. Không trộn nhãn tiếng Anh và tiếng Việt trên cùng một màn hình.

**Nội dung do AI tạo.** Gắn [AI label](/components/ai-label/) ngay cạnh chỗ nội dung xuất hiện (tiêu đề đoạn tóm tắt, nhãn ô AI điền sẵn), không gom vào một ghi chú cuối trang. Phần giải thích nói cụ thể AI đã làm gì và từ dữ liệu nào ("Tóm tắt từ số liệu lượt phát 24/11–30/11/2026"), kèm lời nhắc kiểm tra lại. Không đặt chữ "AI" vào tiêu đề ("Tóm tắt AI") thay cho nhãn: tiêu đề không mở được giải thích và trình đọc màn hình không biết đó là nội dung do máy tạo.
