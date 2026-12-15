## Mục đích

Lọc là thu hẹp danh sách theo thuộc tính bản ghi đã có: tỉnh, trạng thái, nhóm, ngày. Người dùng lọc để trả lời một câu hỏi ("màn hình nào ở Hà Nội đang online?") hoặc để chọn ra một tập cần thao tác. Màn hình phải cho thấy đang lọc gì, còn bao nhiêu bản ghi trên tổng bao nhiêu, và làm sao quay lại xem tất cả.

Lọc khác [Search](/scenarios/search/): lọc chọn từ các giá trị đã biết, tìm kiếm so khớp chữ người dùng gõ. Hai thứ thường nằm cạnh nhau trên cùng một hàng, ô tìm đứng trước.

## Luồng

1. Người dùng mở danh sách. Mọi bản ghi hiện ra; mọi bộ lọc đang là "Tất cả".
2. Họ đặt một hay nhiều bộ lọc ở hàng phía trên bảng: [Select](/components/select/) cho danh sách giá trị dài (tỉnh), [Chip](/components/chip/) cho hai tới năm giá trị ngắn (trạng thái).
3. Họ bấm "Lọc", hoặc nếu có JavaScript thì danh sách cập nhật ngay khi đổi giá trị.
4. Trang nói kết quả: "3 / 43 màn hình · Hà Nội · Online". Bộ lọc giữ nguyên giá trị và có trong URL.
5. Không có gì khớp thì [Empty state](/components/empty-state/) nhắc lại bộ lọc và cho "Xoá bộ lọc".
6. "Xoá bộ lọc" đưa mọi bộ lọc về "Tất cả" trong một bước.

## Quy tắc

- **Đặt nhãn cho mọi bộ lọc.** Khi đã chọn giá trị, nhãn là thứ duy nhất cho biết ô đó lọc theo chiều nào.
- **Giữ bộ lọc trong URL.** Danh sách đã lọc khi đó lưu được, gửi được cho đồng nghiệp và không mất khi bấm quay lại.
- **Hiện số lượng và bộ lọc đang áp dụng bằng chữ.** Người dùng cần biết danh sách ngắn là vì ít bản ghi hay vì lọc hẹp.
- **Luôn có một thao tác bỏ mọi bộ lọc.** Bỏ từng cái một thì chậm, còn một bộ lọc bị quên khiến dữ liệu trông như bị mất.
- **Chọn control theo số lượng giá trị.** Chip cho thấy mọi lựa chọn trong một cái nhìn khi chỉ có vài giá trị; danh sách dài mà dùng chip thì thành bức tường.
- **Không bao giờ giấu bản ghi mà không nói.** Bộ lọc mặc định (chỉ màn hình đang hoạt động) phải hiện như một bộ lọc đã đặt, không phải luật ngầm.

## Nên và không nên

<!-- example: labelled-filters -->

<!-- example: empty-with-way-out -->

<!-- example: unlabelled-select -->

<!-- example: dead-end-empty -->

## Trợ năng

- Hàng bộ lọc là `form` với `method="get"` và `aria-label` ("Lọc màn hình"); chạy được không cần JavaScript và đưa bộ lọc vào URL.
- Nhóm chip là `fieldset` (`at-chip__group`) có `legend` (`at-chip__legend`), để mỗi chip được đọc kèm tên nhóm.
- Dòng kết quả ("3 / 43 màn hình") có `role="status"` để số mới được đọc lên khi danh sách cập nhật mà không tải lại trang.
- `caption` của bảng (ẩn khỏi mắt) mô tả tập đã lọc, ví dụ "Màn hình ở Hà Nội đang online".
- Trạng thái trong bảng là chấm kèm chữ ([Status dot](/components/status-dot/)), không bao giờ chỉ có màu.

## Mở rộng

- **Nhiều bộ lọc:** trên hàng chỉ có ô tìm và tối đa hai bộ lọc dùng nhiều nhất. Phần còn lại nằm sau nút "Bộ lọc khác" ghi số bộ lọc đang đặt ("Bộ lọc khác (2)"): [Popover](/components/popover/) khi có tới bốn ô, [Drawer](/components/drawer/) từ năm ô, chân có "Xoá lọc" và "Áp dụng" (drawer giữ chân trong khung nhìn khi thân cuộn). Không tự mở popover hay drawer khi trang đang lọc.
- **Nhiều giá trị của một thuộc tính:** [Multi-select](/components/multi-select/) cho danh sách dài, chip checkbox cho danh sách ngắn. Cả hai gửi đi dưới dạng tham số lặp lại.
- **Lọc theo ngày:** [Date range picker](/components/date-range-picker/) có khoảng chọn nhanh ("7 ngày qua"), ngày hiện dạng `dd/mm/yyyy`.
- **Tóm tắt bộ lọc đang áp dụng:** một câu thường hoặc vài [Badge](/components/badge/) light cạnh số lượng; không tự dựng viên bộ lọc có nút xoá bằng class riêng. Nếu cần bỏ từng bộ lọc, mỗi badge có thể nằm trong một link bỏ đúng tham số đó.
- **Góc nhìn đã lưu** ("Màn hình lỗi ở miền Bắc") là link tới URL đã lọc; liệt kê bằng [Quick filter](/components/quick-filter/) hoặc menu.

Không tự chế component thanh lọc, kiểu tô màu "đang lọc" hay cột checkbox bên trái. Hàng lọc là `at-stack at-stack--row at-stack--wrap at-stack--align-end at-stack--gap-3`, như trong [Data tables & lists](/ui-patterns/data-tables/).

## Ví dụ AdTRUE

Màn hình lọc theo tỉnh (Hà Nội) và trạng thái online. Dòng kết quả nói số lượng và bộ lọc, bảng hiện trạng thái bằng chấm kèm chữ, "Xoá bộ lọc" đưa về đủ 43 màn hình.

<!-- example: screens-filtered -->
