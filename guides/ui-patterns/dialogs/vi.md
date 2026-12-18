## Mục đích

Lớp phủ cắt ngang trang. Chọn đúng thì người dùng vẫn ở trong việc của mình: một câu "bạn chắc chứ" ngay cạnh nút, một form ngắn xong là quay về đúng chỗ, một trang chi tiết mà danh sách vẫn nằm phía sau. Chọn sai thì cửa sổ chồng lên cửa sổ, nút Lưu bị khuất, hoặc một lần bấm vội là xoá vĩnh viễn. Trang này nói loại lớp phủ nào hợp với việc nào, và mọi lớp phủ mở, đóng, đặt nút ra sao.

## Cấu tạo

| Nếu… | Dùng |
|---|---|
| người dùng xác nhận một việc không hoàn tác được | [Confirm](/components/confirm/) |
| người dùng xác nhận nhanh một việc nhỏ, ngay cạnh nút | [Popconfirm](/components/popconfirm/) |
| một việc ngắn, ít trường, phải xong mới quay lại trang | [Dialog](/components/dialog/) |
| form dài hơn, hoặc xem chi tiết mà vẫn giữ ngữ cảnh danh sách | [Drawer](/components/drawer/) |
| vùng làm việc song song, trang vẫn thao tác được | right panel của [App shell](/components/app-shell/) |
| thông tin ngắn, không có hành động | [Popover](/components/popover/) hoặc [Toggletip](/components/toggletip/) |
| việc nhiều bước, cần URL riêng để chia sẻ hoặc quay lại | trang riêng |

Mọi dialog và drawer có cùng ba phần: header chứa tiêu đề và nút đóng, phần thân cuộn được, và footer chứa các nút, đứng yên.

## Quy tắc

- **Không mở dialog từ dialog.** Ngoại lệ duy nhất là [Confirm](/components/confirm/) hỏi lại khi đóng mà còn thay đổi chưa lưu.
- **Tiêu đề là động từ + danh từ, trùng nhãn nút đã mở nó** (nút "Thêm màn hình" mở dialog "Thêm màn hình").
- **Nút theo [Common actions](/ui-patterns/common-actions/):** nút phụ trước, nút chính sau, một nút filled.
- **Kích thước theo nội dung:** `at-dialog--sm` cho xác nhận, `at-dialog--md` cho form, `at-dialog--lg` cho bảng hoặc xem trước. Dưới 600px dialog phủ toàn màn hình.
- **Phần thân cuộn, header và footer đứng yên.** Nút chính luôn trong tầm mắt.
- **Esc, nút đóng và bấm ra ngoài không bao giờ âm thầm làm mất dữ liệu đã nhập.** Còn thay đổi chưa lưu thì hỏi lại bằng [Confirm](/components/confirm/).
- **Không tự mở dialog khi vào trang.** Ngoại lệ duy nhất là hết phiên đăng nhập.
- **Mở ra thì focus vào ô đầu tiên, hoặc vào nút ít nguy hiểm nhất nếu là xác nhận;** đóng thì trả focus về nút đã mở.

## Nên và không nên

<!-- example: confirm-delete -->

<!-- example: popconfirm-remove -->

<!-- example: dialog-add -->

<!-- example: drawer-detail -->

<!-- example: nested-dialog -->

<!-- example: long-form-sm -->

<!-- example: popconfirm-delete -->

## Trợ năng

- Dialog là phần tử `<dialog>` gốc, mở dạng modal: focus ở trong, trang phía sau không thao tác được, Esc đóng. Hộp xác nhận là `role="alertdialog"` có `aria-describedby` trỏ tới phần mô tả.
- Mỗi lớp phủ được đặt tên bằng tiêu đề qua `aria-labelledby`; nút mở có `aria-haspopup="dialog"`.
- Right panel không phải modal trên màn rộng (Tab đi ra ngoài được); dưới 768px panel phủ màn hình và giữ focus bên trong.
- Popover và toggletip không chứa hành động hay ô nhập: việc gì người dùng phải làm thì đặt trong dialog.

## Mở rộng

- **Thêm một loại lớp phủ mới** (sheet trượt từ dưới lên, trình sửa toàn màn hình): thêm vào bảng trên, ghi rõ việc nó làm và lớp phủ nó thay thế, rồi dựng từ [Dialog](/components/dialog/) hoặc [Drawer](/components/drawer/).
