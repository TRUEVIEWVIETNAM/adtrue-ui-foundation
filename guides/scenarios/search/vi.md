## Mục đích

Tìm kiếm là tìm một bản ghi từ chữ người dùng còn nhớ: một phần tên, mã trên hoá đơn, tên khách hàng. Khác [Filter](/scenarios/filter/), người dùng không chọn từ giá trị có sẵn, nên màn hình phải nói tìm theo gì, cho thấy đã hiểu từ khoá ra sao, và giúp đỡ khi không tìm thấy.

Có hai loại. **Tìm trong danh sách** thu hẹp danh sách ở trang hiện tại (màn hình, chiến dịch) và đứng đầu hàng bộ lọc. **Tìm toàn cục** nhảy tới bản ghi bất kỳ từ bất cứ đâu; nằm ở top bar hoặc [Command palette](/components/command-palette/). Trang này nói về tìm trong danh sách; tìm toàn cục theo cùng các quy tắc.

## Luồng

1. Người dùng gõ vào ô tìm. Placeholder nói tìm được theo gì ("Tên hoặc mã chiến dịch…").
2. Họ nhấn Enter (không có JavaScript thì form gửi đi dạng `?q=`); có JavaScript thì kết quả có thể cập nhật sau một nhịp ngừng gõ.
3. Trang nhắc lại từ khoá và số lượng: "3 chiến dịch khớp “tết”". Từ khoá giữ trong ô và trong URL.
4. Mỗi kết quả hiện đủ thông tin để phân biệt các bản ghi giống nhau (mã, ngày, khách hàng, trạng thái).
5. Không có gì khớp thì [Empty state](/components/empty-state/) nhắc lại từ khoá và gợi ý bước tiếp: kiểm tra mã, tìm theo tên, tìm cả bản ghi đã lưu trữ, xoá tìm kiếm.
6. Xoá ô tìm ("Xoá tìm kiếm" hoặc Esc) đưa danh sách đầy đủ trở lại.

## Quy tắc

- **Nói trong placeholder và tên ô là tìm được theo gì.** Người dùng gõ mã vào ô chỉ tìm theo tên rồi kết luận bản ghi không tồn tại.
- **So khớp không phân biệt dấu và hoa thường.** Người dùng hay gõ "tet" thay cho "Tết", so khớp chặt sẽ biến thói quen gõ thành "không tìm thấy".
- **So mã chính xác, so tên một phần.** Mã được chép từ giấy tờ nên phải trúng một bản ghi; tên thì chỉ nhớ lờ mờ.
- **Nhắc lại từ khoá cùng kết quả.** Lời nhắc lộ ra lỗi gõ và cho biết tìm kiếm đã chạy.
- **Không bao giờ kết thúc ở trang trống.** Mỗi trạng thái không có kết quả phải có ít nhất một đường đi tiếp, vì ngõ cụt trông như dữ liệu bị mất.
- **Giữ từ khoá trong URL.** Kết quả khi đó gửi được cho người khác, và nút quay lại đưa về đúng chỗ.

## Nên và không nên

<!-- example: named-search -->

<!-- example: no-result-echo -->

<!-- example: unnamed-search -->

<!-- example: bare-no-result -->

## Trợ năng

- `at-search` là `form` có `role="search"` và `aria-label`; ô nhập có `aria-label` riêng nói tìm theo gì. Placeholder là gợi ý, không phải tên.
- Dòng kết quả có `role="status"`, để số lượng được đọc lên khi kết quả cập nhật tại chỗ.
- Không chuyển focus tới kết quả khi người dùng còn đang gõ; để họ tự nhấn Tab hoặc phím mũi tên.
- Nút xoá chỉ hiện khi có JavaScript (`data-at-js-only hidden`); không có JavaScript thì nút xoá sẵn của `type="search"` và gửi form rỗng làm thay.

## Mở rộng

- **Tìm kèm bộ lọc:** ô tìm đứng đầu hàng lọc, sau đó là các bộ lọc có nhãn; tất cả gửi trong cùng một form để URL giữ cả hai, như trong [Data tables & lists](/ui-patterns/data-tables/).
- **Kết quả dạng bảng hay danh sách:** giữ bố cục bình thường của danh sách ([Data table](/components/table/) cho màn hình, [List](/components/list/) cho chiến dịch). Không dựng bố cục "kết quả tìm kiếm" riêng.
- **Tô sáng chỗ khớp:** nền tảng chưa có class tô sáng. Thay vào đó nhắc lại từ khoá; không tự thêm kiểu cho `mark`.
- **Gợi ý khi đang gõ:** dùng [Combobox (Autocomplete)](/components/combobox/) khi mục đích là chọn đúng một bản ghi (chọn chiến dịch để gắn), không dùng để thu hẹp danh sách.
- **Tìm kiếm gần đây** thuộc về [Command palette](/components/command-palette/), hiện khi chưa gõ gì; không lưu lại mà không nói. [Suggestions](/components/suggestions/) dành cho gợi ý của trợ lý, không phải lịch sử tìm kiếm.

## Ví dụ AdTRUE

Tìm chiến dịch theo tên hoặc mã. Gõ "tết" (có dấu hay không đều được) khớp ba chiến dịch; mỗi kết quả có mã, ngày, khách hàng và trạng thái để dễ nhận ra đúng cái cần tìm. Một mã như `CD-2027-0115` sẽ khớp đúng một chiến dịch.

<!-- example: campaign-search -->
