## Mục đích

Màn hình AdTRUE được dùng trên 4G chậm trong trung tâm thương mại, trên laptop văn phòng bị khoá chặt, bởi tài khoản có vai trò hạn chế, và cả lúc một dịch vụ phía sau đang lỗi. Màn hình chỉ chạy khi mọi thứ suôn sẻ sẽ hỏng đúng lúc người dùng cần nó. Trang này chỉ cách giữ mỗi màn hình hữu ích khi thiếu một thứ: JavaScript, mạng, quyền, hoặc một phần dữ liệu.

Thứ tự luôn như nhau: dựng màn hình chạy được chỉ với HTML và máy chủ, rồi để JavaScript làm nó nhanh và mượt hơn.

## Cấu tạo

| Thiếu gì | Cái gì vẫn chạy | Thành phần |
|---|---|---|
| JavaScript | Điều hướng, menu, tab, dialog, form | Drawer `:target`, menu `<details>`, tab là link, dialog theo route (`<dialog open>` trong trang), form thường |
| Một control thật sự cần JavaScript | Phần còn lại của trang; control không hiện | `data-at-js-only` kèm `hidden` |
| Mạng, hoặc một yêu cầu | Những gì đã tải; phần lỗi tự nói ra | `at-alert` có thử lại, giá trị ghi "—" |
| Quyền | Mọi thứ vai trò được xem; trang bị cấm giải thích vì sao | `at-result` kèm `at-result__code` (403) |
| Một phần dữ liệu | Những phần đã tải | Thông báo theo từng widget thay vì lỗi cả trang |

## Quy tắc

- **Mọi luồng phải chạy được khi không có JavaScript trước.** JavaScript không tải được thường xuyên hơn các nhóm nghĩ (mạng chậm, script bị chặn, lỗi trong một bundle), và màn hình dựng từ HTML vẫn chạy khi điều đó xảy ra.
- **Đánh dấu control chỉ chạy với JavaScript bằng `data-at-js-only` và `hidden`.** Mỗi behavior tự hiện control của nó khi chạy: thanh công cụ và ô chọn cột của bảng (table), nút đổi chế độ sáng / tối (scheme), nút sao chép (copy), nút hiện nội dung (reveal), nút thu gọn thanh bên (shell), nút hiện mật khẩu và nút đóng thông báo. Thanh thao tác hàng loạt giữ ẩn cho tới khi có dòng được chọn. Người không có JavaScript không bao giờ thấy một nút bấm không làm gì.
- **Mỗi trạng thái hiển thị phải có URL.** Tab, bộ lọc, sắp xếp và dialog là link (`?tab=…`, `?sort=…`, route của dialog) chạy được không cần JavaScript, giữ nguyên khi tải lại và chia sẻ được.
- **Giữ những gì đã tải khi một phần lỗi.** Một yêu cầu lỗi chỉ nên mất một widget, không phải cả trang; hiện lỗi ở chỗ dữ liệu, kèm thử lại.
- **Nói rõ là thiếu quyền, không giấu thành trống.** Danh sách trống khiến người dùng tưởng dữ liệu đã mất; trang 403 nói rằng dữ liệu có, và ai cấp được quyền.
- **Không bao giờ làm mất những gì người dùng đã nhập.** Khi lưu thất bại vì mất mạng, giữ nguyên form và nói rõ chưa lưu, vì gõ lại cả lịch phát tệ hơn mọi thông báo lỗi.

## Nên và không nên

Menu dùng `<details>`: không có JavaScript, summary vẫn mở và đóng danh sách.

<!-- example: details-menu -->

Tab là link: không có JavaScript, máy chủ hiện panel được chọn và đánh dấu tab bằng `aria-current="page"`.

<!-- example: link-tabs -->

Xuất file là link thường, chạy ở mọi nơi; "Sao chép bảng" cần API clipboard nên mang `data-at-js-only` và `hidden`, chỉ hiện khi JavaScript chạy.

<!-- example: js-only-control -->

Nút phụ thuộc vào script nhưng vẫn hiện khi không có script: bấm vào không có gì xảy ra.

<!-- example: js-only-visible -->

Tab là nút, không có URL: không có JavaScript thì không bao giờ mở được các panel khác, và không link được tới "Báo cáo".

<!-- example: button-tabs -->

## Trợ năng

- Không có JavaScript, drawer `:target` và menu `<details>` vẫn dùng bàn phím như mọi link hay summary; không cần thêm gì.
- Control ẩn bằng `hidden` cũng bị ẩn với trình đọc màn hình, đúng điều ta muốn khi nó chưa chạy được.
- Thông báo lỗi và mất mạng dùng `role="alert"` để được đọc; giá trị không tải được ghi "—" kèm chữ bên cạnh ("Không tải được"), không để trống, vì ô trống bị hiểu là số 0.
- Trang 403 hay 404 giữ nguyên app shell, để người dùng bàn phím và trình đọc màn hình vẫn đi nơi khác được; tiêu đề là h1 của trang.

## Mở rộng

- **Không có JavaScript.** Drawer thanh bên trên điện thoại mở bằng link menu `href="#at-nav"` qua `:target` và đóng bằng `href="#"`. Nút mở dialog link tới route riêng, route đó hiện `<dialog open>` trong luồng trang kèm link "Quay lại". Toast trở thành `at-alert` do máy chủ hiện sau khi chuyển hướng. Thanh thao tác hàng loạt và nút ẩn hiện cột của bảng là `data-at-js-only`; ô chọn vẫn gửi cùng form.
- **Mất mạng hoặc một yêu cầu lỗi.** Hiện alert `warning` ở đầu vùng bị ảnh hưởng khi mất kết nối, và alert `danger` ở chỗ widget có yêu cầu lỗi, kèm link thử lại tới cùng URL. Nếu việc lưu được xếp hàng chờ, nói rõ ("sẽ lưu lại khi có mạng"); nếu không, giữ form và nút "Lưu" để người dùng thử lại.

<!-- example: offline -->

- **Thiếu quyền.** Cả trang không được xem thì hiện [Result](/components/result/) với `at-result__code` 403, tiêu đề gọi tên thứ không được xem, và ai cấp được quyền. Trong một trang, ẩn hành động mà vai trò không làm được thay vì vô hiệu hoá không lý do; nếu vai trò cần biết hành động đó tồn tại, để disabled kèm gợi ý nói vì sao.

<!-- example: forbidden -->

- **Thiếu một phần dữ liệu.** Mỗi widget tự xử lý lỗi của mình: chỉ số ghi "—" kèm "Không tải được" và thử lại, biểu đồ hiện khối `at-chart__empty`, bảng hiện alert ở chỗ các dòng. Phần còn lại của trang giữ nguyên.

<!-- example: partial-data -->

- Không tự chế component banner "chế độ offline", kiểu disabled riêng hay skeleton không bao giờ kết thúc: alert, error page, empty state và `data-at-js-only` đã đủ cho các trường hợp này.
