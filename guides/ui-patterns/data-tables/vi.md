## Mục đích

Phần lớn công việc trên AdTRUE diễn ra trong danh sách: màn hình, chiến dịch, playlist, media, công ty. Người dùng lướt qua, thu hẹp lại, so sánh số liệu, chọn nhiều hàng để thao tác cùng lúc, hoặc mở một bản ghi. Trang danh sách luôn có cùng các phần theo cùng một thứ tự thì người dùng làm được những việc đó mà không phải đọc bố cục trước, dù trên màn hình 1440px hay trên điện thoại giữa trung tâm thương mại.

## Cấu tạo

Từ trên xuống, trong `at-stack at-stack--gap-4`:

1. **Page header** có tiêu đề, một dòng đếm ("43 màn hình · 39 đang online") và tối đa một hành động chính ("Thêm màn hình").
2. **Hàng lọc**: [Search](/components/search/) đứng đầu, sau đó là các bộ lọc `at-select` hoặc `at-multiselect` có nhãn trong `at-field`, đặt trong `at-stack at-stack--row at-stack--wrap at-stack--align-end`. Bộ lọc là form GET, nên URL giữ được nó. Trong hàng, field chứa select rộng tối đa 16rem, nên một tùy chọn dài (tên công ty) không kéo giãn hàng.
3. **Bảng** ([Table](/components/table/)) trong `at-table-wrap` có `data-at-table`: thanh thao tác hàng loạt (`at-table__bulk`), cột chọn (`at-table__select`), tiêu đề sắp xếp được (`at-table__sort`, `aria-sort`), số canh phải (`at-table__num`), thao tác theo hàng ở cuối (`at-table__actions`).
4. **Phân trang** ([Pagination](/components/pagination/)) dưới bảng, căn phải (mặc định), mọi link giữ nguyên bộ lọc hiện tại. Trang đã tự chừa chỗ cho nút trợ lý (`at-chat__launcher`). Chỉ khi có nút nổi của bên thứ ba ở góc dưới phải (ví dụ khung hỗ trợ) mới dùng `at-pagination--start` để nút trang không bị che.

Khi không có kết quả, bảng được thay bằng trạng thái trống có lối ra (xem [Empty states](/ui-patterns/empty-states/)).

## Quy tắc

- **Mọi `td` có `data-label` mang tên cột.** Dưới 768px mỗi hàng thành một thẻ có nhãn; thiếu `data-label` thì giá trị mất nghĩa.
- **Đặt bộ lọc trong form GET phía trên bảng, ô tìm kiếm đứng đầu.** URL khi đó giữ nguyên góc nhìn, nên chia sẻ, lưu dấu và chuyển trang được mà không mất bộ lọc, và chạy không cần JavaScript.
- **Tiêu đề cột sắp xếp được là link (`?sort=…`), `th` mang `aria-sort`.** Server sắp xếp, dù có hay không có JavaScript (đúng cả khi bảng phân trang), và trình đọc màn hình đọc ra thứ tự hiện tại. Chỉ khi mọi dòng đã có trên trang mới thêm `data-at-sort="client"` vào `at-table-wrap` để sắp xếp tại chỗ (`clientSort` trên `DataTable`); framework tự giữ dữ liệu thì dùng `data-at-sort="external"` và nghe `at:sort`.
- **Canh phải số bằng `at-table__num` và định dạng `1.234.567`.** Các chữ số thẳng hàng thì so sánh dọc cột được trong một cái liếc.
- **Thể hiện trạng thái bằng `at-status` (chấm kèm chữ) hoặc badge nền nhạt, không tô màu cả hàng.** Hàng tô màu tranh nhau, và chẳng nói gì với người không nhìn thấy màu.
- **Giữ thao tác theo hàng nhẹ nhàng: một link chữ cho thao tác chính, phần còn lại vào dropdown menu.** Nút tô đậm lặp lại ở mỗi hàng át mất hành động chính của trang.
- **Chỉ hiện thao tác hàng loạt khi đang có hàng được chọn, trong thanh bulk.** Thao tác trên "không có gì" gây khó hiểu, và thanh này cho biết sắp thay đổi bao nhiêu hàng.
- **Dùng bảng cho bản ghi có nhiều thuộc tính cần so sánh; dùng `at-list` cho danh sách ngắn không cần cột, và lưới media cho bản ghi dạng hình.** Hình dạng dữ liệu quyết định bố cục, không phải thói quen.

## Nên và không nên

Hàng lọc canh đáy bằng `at-stack--align-end`, nên ô tìm kiếm không nhãn nằm ngang hàng với các select có nhãn.

<!-- example: filter-row -->

Mỗi hàng có `id`, mỗi ô có `data-label`, cột đang sắp xếp có `aria-sort="descending"`, trạng thái là chấm kèm chữ, và thao tác duy nhất trên hàng là một link.

<!-- example: table -->

Mọi link trang lặp lại bộ lọc (`?status=online&page=…`), nên chuyển trang vẫn giữ góc nhìn.

<!-- example: pagination -->

<!-- example: no-data-label -->

<!-- example: row-filled-buttons -->

### Bảng, danh sách hay lưới

| Dữ liệu | Dùng | Vì sao |
|---|---|---|
| Nhiều bản ghi có nhiều thuộc tính cần so sánh hoặc sắp xếp (màn hình, chiến dịch) | `at-table` | Cột giúp mắt so một thuộc tính dọc theo nhiều hàng. |
| Danh sách ngắn (dưới khoảng 10 mục) có tiêu đề, một dòng phụ và một thao tác (các playlist của một màn hình) | `at-list` | Không phải đọc tiêu đề cột, và vừa với chỗ hẹp như trong card hay panel bên. |
| Bản ghi dạng hình, nhận ra nhờ hình (video, banner) | Lưới media: `at-grid` chứa `at-media` | Ảnh thu nhỏ được nhận ra nhanh hơn tên file. |

<!-- example: short-list -->

<!-- example: media-grid -->

## Trợ năng

- Bảng có `caption` (ẩn bằng `at-sr-only` khi page header đã nói điều đó); mọi `th` có `scope`.
- Checkbox của hàng có `aria-label` gọi tên hàng ("Chọn Vincom Bà Triệu · LED 01"); checkbox ở tiêu đề là "Chọn tất cả".
- Tiêu đề cột thao tác trống với mắt nhưng có chữ ẩn ("Thao tác").
- Không có JavaScript, checkbox chọn hàng gửi theo form và tiêu đề sắp xếp là link; thanh bulk và nút ẩn hiện cột mang `data-at-js-only` và giữ ẩn.
- Trạng thái luôn có chữ, chấm màu mang `aria-hidden`.

## Mở rộng

### Hiện dữ liệu theo thời gian

| Người dùng cần xem… | Dùng |
|---|---|
| danh sách dài, lọc và sắp xếp được (chiến dịch, nhật ký) | [Table](/components/table/) |
| chiến dịch hay lịch phát theo ngày trong một tháng | [Event calendar](/components/event-calendar/) |
| lịch phát theo giờ trong một ngày | [Schedule](/components/schedule/) |
| chuỗi sự việc theo thứ tự (lịch sử thay đổi) | [Timeline](/components/timeline/) |

- **Chọn một trong vài lựa chọn có nhiều cột (gói dịch vụ, cấu hình màn hình): dùng `at-table--choice` (Structured list).** Mỗi dòng bắt đầu bằng radio mang tên dòng, bấm đâu trên dòng cũng chọn; tối đa khoảng 10 dòng, nhiều hơn thì dùng bảng thường có chọn nhiều.
- **Danh sách nằm trong thẻ có tiêu đề và nút: đặt `at-list` ngay trong `at-card--flush` (Contained list).** Tiêu đề thẻ đặt tên cho danh sách (`aria-labelledby`); với `--at-list-max-height` danh sách tự cuộn còn tiêu đề đứng yên.

- **Loại cột foundation chưa có** (ảnh thu nhỏ, tiến độ theo hàng): đặt component có sẵn vào ô (`at-media` cỡ nhỏ, `at-progress`) và giữ `data-label`. Không thêm class ô mới.
- **Nhiều thao tác theo hàng**: giữ thao tác dùng nhiều nhất là link chữ, phần còn lại cho vào `at-menu` (dropdown menu) với các mục `role="menuitem"`; mục phá huỷ dùng `at-menu__item--danger` và mở hộp xác nhận.
- **Bảng rộng**: mặc định ẩn các cột ít dùng bằng nút ẩn hiện cột trong `at-table__toolbar`, thay vì để bảng cuộn ngang trên máy tính. Chỉ dùng `at-table--no-stack` cho bảng buộc phải giữ dạng lưới trên điện thoại (một lịch nhỏ), khi đó để `at-table-wrap` cuộn.
- **Danh sách vô tận**: AdTRUE dùng phân trang, không cuộn vô tận, vì người dùng cần quay lại "trang 3" và với tới chân trang. Nếu một luồng tin thật sự cần, đặt một `at-btn` "Tải thêm" dưới danh sách thay vì tự tải khi cuộn.
- **Dashboard dày đặc**: dùng `at-table--compact` trong `at-card at-card--flush`; không thu chữ nhỏ hơn 14px.
- Không dựng bố cục thẻ riêng cho điện thoại, không tô màu cả hàng hay ô, không tự chế cột thao tác dính. Bảng đã tự xếp thành thẻ, và trạng thái đã có component riêng.
