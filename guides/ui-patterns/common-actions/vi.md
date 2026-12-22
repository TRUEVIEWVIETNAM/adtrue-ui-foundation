## Mục đích

Cùng một hành động mà ba màn hình gọi là "Lưu", "Cập nhật" và "OK"; hai nút tranh nhau làm nút chính; "Xoá" vừa là mất hẳn vừa là bỏ khỏi playlist. Trang này chốt hành động nào là chính, hành động đặt ở đâu và mỗi hành động hay gặp gọi tên gì, để người dùng nhận ra hành động qua tên và vị trí trên mọi màn hình AdTRUE.

## Cấu tạo

| Vùng | Hành động chính | Hành động khác | Component |
|---|---|---|---|
| Form, dialog | Một nút filled, đứng cuối | Nút phụ đứng trước, căn cuối dòng | [Form actions](/components/form-actions/), [Confirm](/components/confirm/) |
| Page header | Một nút filled | Tổng cộng tối đa 3 nút; phần còn lại vào menu "…" | [Page header](/components/page-header/), [Dropdown menu](/components/dropdown-menu/) |
| Dòng bảng | Không có (dòng không có nút filled) | Tối đa 2 nút subtle; phần còn lại vào menu "…" | [Overflow content](/ui-patterns/overflow-content/) |
| Các dòng bảng đang chọn | Một nút filled trên thanh thao tác hàng loạt | Các nút khác đứng cạnh | `at-table__bulk` của [Table](/components/table/) |
| Thanh công cụ icon | Không có | Nút icon có `aria-label` | [Icon button](/components/icon-button/), [Button group](/components/button-group/) |

### Nhãn chuẩn

| Hành động | Nhãn | Icon Tabler | Khi nào | Hay bị nhầm với |
|---|---|---|---|---|
| Thêm | Thêm | `plus` | Đưa mục có sẵn vào một nhóm ("Thêm màn hình" vào chiến dịch) | Tạo: tạo bản ghi mới |
| Tạo | Tạo | `plus` | Tạo bản ghi mới ("Tạo chiến dịch") | Thêm |
| Sửa | Sửa | `pencil` | Mở bản ghi hoặc một ô để sửa | — |
| Lưu | Lưu | không có | Giữ thay đổi của form ("Lưu playlist") | Gửi duyệt |
| Huỷ | Huỷ | không có | Rời đi, bỏ thay đổi; không xoá gì | Xoá |
| Xoá | Xoá | `trash`, màu danger | Bản ghi mất hẳn; hỏi lại bằng [Confirm](/components/confirm/) | Gỡ |
| Gỡ | Gỡ | `x` | Bỏ mục khỏi nhóm, bản ghi vẫn còn. Dùng [Popconfirm](/components/popconfirm/) hoặc toast có "Hoàn tác" | Xoá (cặp delete / remove của Carbon) |
| Đóng | Đóng | `x` | Đóng overlay; không mất dữ liệu | Huỷ |
| Xuất | Xuất | `download` | Tải dữ liệu về thành tệp | — |
| Nhập | Nhập | `upload` | Nạp dữ liệu từ tệp | — |
| Lọc | Lọc | `filter` | Thu hẹp danh sách theo trường | Tìm |
| Tìm | Tìm | `search` | Tìm theo chữ gõ vào | Lọc |
| Làm mới | Làm mới | `refresh` | Tải lại dữ liệu mới nhất | Đặt lại |
| Đặt lại | Đặt lại | không có | Về giá trị mặc định; hỏi lại nếu mất dữ liệu | Làm mới |
| Nhân bản | Nhân bản | `copy` | Tạo bản ghi mới từ bản ghi này | Chép |
| Chép | Chép | `copy` | Đưa chữ vào clipboard | Nhân bản |
| Gửi duyệt | Gửi duyệt | `send` | Gửi cho người duyệt | Lưu |

## Quy tắc

- **Mỗi vùng một nút filled.** Page header, form, dialog và thanh thao tác hàng loạt mỗi nơi có tối đa một `at-btn--filled`; hành động phụ dùng `at-btn`, hành động ít quan trọng dùng `at-btn--subtle`.
- **Nút phụ trước, nút chính sau, căn cuối dòng** trong form và dialog, như [Form actions](/components/form-actions/) và [Confirm](/components/confirm/) đang làm.
- **Page header tối đa 3 nút, dòng bảng tối đa 2 nút,** phần còn lại vào menu "…".
- **Hành động nguy hiểm màu đỏ và đứng cuối menu.** Xoá hỏi lại bằng [Confirm](/components/confirm/); gỡ dùng [Popconfirm](/components/popconfirm/) hoặc toast có "Hoàn tác". Trên trang cài đặt, chúng nằm trong vùng nguy hiểm: một [Card](/components/card/) riêng (`at-card--danger`) sau form, không đặt cạnh nút Lưu.
- **Nhãn là động từ + danh từ** ("Lưu playlist", "Thêm màn hình"). Không dùng "OK", "Gửi" hay "Đồng ý": nhãn phải nói điều gì sẽ xảy ra.
- **Dùng nhãn chuẩn ở bảng trên** cho các hành động này, kèm đúng icon hoặc không icon, giống nhau ở mọi màn hình.
- **Nút icon mang động từ trong `aria-label`** ("Gỡ khỏi playlist: Tết 2027 · 15 giây"), kèm tên mục khi trang có nhiều nút giống nhau.

## Nên và không nên

<!-- example: dialog-actions -->

<!-- example: page-header-actions -->

<!-- example: remove-from-group -->

<!-- example: two-filled -->

<!-- example: delete-for-remove -->

<!-- example: vague-labels -->

## Trợ năng

- Nút được gọi bằng nhãn nhìn thấy; nút icon bằng `aria-label` bắt đầu bằng đúng động từ của nhãn chuẩn.
- Thứ tự trong DOM là thứ tự đọc: trong form, hành động chính là nút cuối, cả với người dùng bàn phím.
- Nút mở menu "…" nói nó tác động lên gì ("Thao tác khác với danh sách màn hình"), không để trơ "…".
- Màu danger không bao giờ là tín hiệu duy nhất: nhãn ghi "Xoá" và hộp xác nhận nói rõ cái gì sẽ mất.

## Mở rộng

- **Thêm một hành động hay gặp mới** (lưu trữ, xuất bản): thêm vào bảng này trước, kèm nhãn, icon và hành động hay bị nhầm, rồi mới dùng.

### Chọn component để chọn nhiều mục

| Nếu người dùng chọn… | Dùng |
|---|---|
| vài lựa chọn vừa đủ chỗ trên form | Nhóm [Checkbox](/components/checkbox/) |
| nhiều lựa chọn trong danh sách phẳng, có tìm | [Multi-select](/components/multi-select/) |
| nhiều mục trong dữ liệu nhiều tầng, trong một ô | [Tree select](/components/tree-select/) |
| một nút ở bất kỳ cấp nào của dữ liệu nhiều tầng (một thư mục) | [Tree select](/components/tree-select/) chọn một |
| rất nhiều mục, cần rà lại trước khi lưu | [Transfer](/components/transfer/) |
