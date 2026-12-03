## Mục đích

Hiện dần (progressive disclosure) cho thấy cái phần lớn người dùng cần ngay và để phần còn lại cách một cú bấm. Nó giúp form dài và trang chi tiết dày đặc dễ đọc lướt hơn. Nhưng mọi thứ bị giấu cũng là thứ người dùng có thể không tìm thấy, nên dùng tiết chế và chỉ cho nội dung thật sự phụ.

| Công cụ | Dùng cho | Component |
|---|---|---|
| Mục "Nâng cao" trong form | Thiết lập tuỳ chọn có giá trị mặc định hợp lý | `at-accordion` một mục, hoặc `<details>` |
| Accordion | Nhiều phần độc lập, đọc từng phần một (câu hỏi thường gặp, nhóm thiết lập) | `at-accordion` |
| Spoiler | Một đoạn chữ dài mà phần đầu đã đủ với phần lớn người đọc | `at-spoiler` |
| Hover card | Xem nhanh, chỉ đọc, thông tin của đối tượng được link | `at-hover-card` |

## Cấu tạo

- **Control**: một `<summary>` (accordion, spoiler) hoặc một link (hover card), nhãn nói rõ phía sau có gì ("Nâng cao", "Xem thêm", tên đối tượng). Mũi tên chevron cho biết nó mở ra được.
- **Nội dung bị giấu**: panel, phần còn lại của đoạn chữ, hoặc phần xem nhanh.
- **Trạng thái mặc định**: đóng với nội dung tuỳ chọn; mở khi bên trong có lỗi, hoặc khi đó chính là thứ người dùng tìm.

Cả ba dựng trên phần tử gốc: `<details>` mở và đóng không cần JavaScript, còn hover card khi không có JS chỉ còn là link bình thường.

## Quy tắc

- **Không bao giờ giấu trường bắt buộc.** Người dùng gửi form rồi gặp lỗi ở trường họ chưa từng thấy, cảm giác như bị lừa.
- **Mở mọi mục có chứa lỗi.** Lỗi bị gập lại thì không thấy, nên không sửa được; khi máy chủ trả lỗi trong mục nào, hiện mục đó với `open`.
- **Chỉ giấu những gì có mặc định tốt.** Nếu phần lớn người dùng phải đổi một giá trị, nó thuộc về phần hiện của form.
- **Đặt tên control theo thứ nó mở ra.** "Nâng cao" hay "Lịch phát chi tiết" cho người dùng biết có nên mở; "Thêm" hay một icon trơn thì không.
- **Hover card chỉ chứa chữ.** Hover card không tới được bằng cảm ứng, và focus bàn phím không đi vào trong, nên nút bên trong sẽ không bấm được với nhiều người.
- **Không lồng các phần thu gọn vào nhau.** Accordion trong accordion giấu nội dung sâu hai tầng, và người dùng thôi tìm.

## Nên và không nên

Form hiện các trường bắt buộc; số lượt phát tuỳ chọn, đã có mặc định tốt, nằm trong "Nâng cao".

<!-- example: advanced-section -->

Mô tả chiến dịch dài hiện vài dòng đầu và "Xem thêm".

<!-- example: spoiler-description -->

Ngày bắt đầu bắt buộc bị giấu trong "Nâng cao": form không gửi được, và lý do nằm ngoài tầm mắt.

<!-- example: required-hidden -->

Lỗi trong mục đang đóng: trường không hợp lệ nhưng không ai thấy.

<!-- example: error-hidden -->

Nút thao tác trong hover card không tới được bằng bàn phím hay cảm ứng.

<!-- example: hover-card-actions -->

## Trợ năng

- `<summary>` chính là nút: Enter và Space để mở hoặc đóng, trình đọc màn hình đọc trạng thái mở hay đóng. Không thay nó bằng `div`.
- Có JavaScript, spoiler đổi control thành nút có `aria-expanded` và `aria-controls`; nội dung ngắn thì không có nút.
- `data-at-accordion="single"` (mỗi lúc chỉ mở một mục) cần JavaScript; không có JS thì mỗi mục mở riêng, vẫn ổn.
- Hover card mở khi hover và khi link được focus bằng bàn phím, nhưng focus không đi vào trong; link phải dẫn tới trang có cùng thông tin.
- Khi form trả về có lỗi, focus vào phần tóm tắt lỗi hoặc trường lỗi đầu tiên, và bảo đảm mục chứa nó đang mở.

## Mở rộng

- **"Nâng cao" trong form dài.** Dùng một mục `at-accordion` (hoặc vài mục, mỗi nhóm một mục) sau các trường bắt buộc và trước nút gửi. Bên trong dùng cùng markup `at-field` như phần còn lại của form. Nếu nhóm có tên riêng, đặt một `at-fieldset` trong panel.

<!-- example: faq-accordion -->

- **Trang chi tiết.** Hiện phần tóm tắt (trạng thái, số liệu chính); đưa các khối ít dùng (lịch sử, mã kỹ thuật) vào các mục accordion ở dưới. Dùng [Tabs](/components/tabs/) khi các phần ngang hàng, quan trọng như nhau.
- **Xem nhanh.** Hover card trên link đối tượng hiện hai, ba thông tin (trạng thái, một con số, lần cập nhật cuối). Mọi thứ cần thao tác thì dùng dropdown menu, drawer hoặc trang riêng của đối tượng.

<!-- example: hover-card -->

- **Xem thêm trong bảng.** Không đặt spoiler trong ô bảng; cắt ngắn chữ và link tới trang chi tiết, để các dòng giữ cùng chiều cao.
- Không tự chế panel thu gọn riêng, nút "xem thêm" cần JavaScript hay tooltip chứa nội dung phức tạp: accordion và spoiler dựa trên `<details>` cùng hover card chỉ có chữ đã đủ cho các trường hợp này và vẫn chạy khi không có JavaScript.
