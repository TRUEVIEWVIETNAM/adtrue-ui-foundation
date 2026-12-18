## Mục đích

Form là nơi người dùng đưa dữ liệu vào AdTRUE: một chiến dịch DOOH mới, một playlist, cài đặt của một màn hình. Form tốt được đọc từ trên xuống một lượt, điền không phải đoán, và khi có gì sai thì nói rõ sai ở đâu, cần làm gì. Mẫu dưới đây giữ mọi form ở mọi sản phẩm cùng một dáng, để người dùng thôi để ý tới form mà nghĩ về chiến dịch của họ.

## Cấu tạo

1. **Ô nhập** ([Form field](/components/form-field/), `at-field`): nhãn ở trên, control, rồi gợi ý hoặc lỗi ở dưới.
2. **Nhóm** ([Fieldset](/components/fieldset/), `at-fieldset` có `legend`): các ô cùng trả lời một câu hỏi ("Lịch phát"). Form dài dùng mỗi nhóm một `at-card`, như pattern form.
3. **Bố cục**: một cột (`at-stack at-stack--gap-4` giữa các ô, `--gap-6` giữa các nhóm). Hai ô ngắn liên quan có thể đứng cạnh nhau bằng `at-grid at-grid--cols-2`; trên điện thoại chúng tự xếp dọc.
4. **Tóm tắt lỗi** (chỉ cho form dài): một `at-alert at-alert--danger` trên đầu form, liệt kê từng lỗi thành link tới ô của nó.
5. **Hành động**: một hàng ở cuối, nút gửi chính đứng đầu (`at-btn--filled`), sau đó là hành động phụ (`at-btn` mặc định, hoặc `at-btn--subtle at-btn--gray` cho Huỷ).

## Quy tắc

- **Đặt nhãn phía trên control, xếp một cột.** Mắt đi thẳng xuống không phải chạy zig-zag, nhãn tiếng Việt dài vẫn đủ chỗ, và bố cục giữ nguyên trên điện thoại.
- **Luôn có `label for` nhìn thấy được, không dùng placeholder làm nhãn.** Placeholder biến mất ngay khi gõ, người dùng quên ô này để làm gì.
- **Đánh dấu ô bắt buộc bằng `at-field--required` kèm thuộc tính `required`; khi phần lớn ô là bắt buộc, chỉ ghi "(không bắt buộc)" ở vài ô tuỳ chọn.** Đánh dấu phần ít hơn thì đỡ rối mắt, và thuộc tính mới là thứ trình duyệt và trình đọc màn hình dùng (dấu sao chỉ để trang trí).
- **Báo lỗi ngay tại ô: `aria-invalid="true"` trên control và một `at-field__error` nối bằng `aria-describedby`.** Người dùng sửa lỗi ở chỗ họ đang nhìn, và trình đọc màn hình đọc câu lỗi khi ô được focus.
- **Viết câu lỗi là việc cần làm, không phải lời phán** ("Nhập ngân sách từ 1.000.000 ₫", không phải "Giá trị không hợp lệ"). Một chỉ dẫn thì làm theo được; một lời phán thì không.
- **Form dài thêm tóm tắt lỗi trên đầu và chuyển focus tới đó sau khi gửi.** Khi lỗi đầu tiên nằm dưới màn hình, không có tóm tắt thì người dùng tưởng chẳng có gì xảy ra.
- **Mỗi form đúng một nút tô đậm, là nút gửi.** Màu đậm nghĩa là "hành động chính"; hành động phụ để mặc định hoặc subtle để không tranh với nó.
- **Gom các ô liên quan vào `fieldset` có `legend`.** Legend đặt tên nhóm cho trình đọc màn hình và chia form dài thành từng khúc dễ lướt.

## Nên và không nên

Nhãn nằm trên control, hai ô bắt buộc có dấu sao, ô tuỳ chọn duy nhất ghi rõ trong nhãn.

<!-- example: labels-above -->

Câu lỗi nói việc cần làm, có icon để không chỉ dựa vào màu, và nối với ô bằng `aria-describedby`.

<!-- example: field-error -->

Ở form dài, phần tóm tắt trên đầu có link tới từng ô bị lỗi.

<!-- example: error-summary -->

<!-- example: fieldset-actions -->

<!-- example: placeholder-label -->

<!-- example: error-color-only -->

<!-- example: two-primary -->

## Trợ năng

- Mọi control có `label for` trùng `id` của nó (hoặc `aria-label` với ô tìm kiếm không có nhãn hiện).
- Gợi ý và lỗi nối bằng `aria-describedby`; có cả hai thì ghi cả hai id, lỗi đứng trước.
- Chỉ đặt `aria-invalid="true"` sau khi người dùng đã thử gửi hoặc đã rời ô, không đặt khi họ còn đang gõ.
- Gửi không thành công thì chuyển focus tới tóm tắt lỗi (`tabindex="-1"`), hoặc với form ngắn thì tới ô lỗi đầu tiên.
- Nhóm checkbox hay radio dùng `fieldset` và `legend` (`at-checkbox__group`, `at-checkbox__legend`).
- Không khoá nút gửi để báo lỗi: nút bị khoá không focus được và không giải thích vì sao. Kiểm tra khi gửi rồi chỉ vào ô.
- Dùng đúng `type` và `inputmode` (`email`, `tel`, `inputmode="numeric"`) để điện thoại hiện đúng bàn phím.

## Mở rộng

- **Lựa chọn cần giải thích:** khi mỗi lựa chọn cần một dòng mô tả (vai trò, gói dịch vụ, kênh thông báo), dùng [Radio card](/components/radio-card/) hoặc [Checkbox card](/components/checkbox-card/) (`at-radio-card`, `at-checkbox-card`) thay vì radio kèm đoạn chú thích rời.
- **Ô mà foundation chưa có control** (ví dụ chọn màn hình trên bản đồ): bọc control của mình trong `at-field` với `at-field__label`, `at-field__hint` và `at-field__error`, cho nó một `id` để nhãn trỏ tới, và đặt `aria-invalid` lên nó. Chính khung field làm nó trông và chạy như AdTRUE.
- **Chọn control theo dữ liệu**: số chính xác dùng `at-number-input`, từ khoá tự do dùng `at-tags-input`, ngày kèm giờ dùng `at-datetimepicker`, vài lựa chọn ngắn dùng `at-chip` hoặc `at-radio`. Dùng `at-input` cho mọi thứ là bắt người dùng tự định dạng dữ liệu.
- **Giá trị hay dùng của một ô** (7 ngày tới, Sáng, T2–T6): đặt một hàng `at-preset` phía trên hoặc cạnh các ô ([Preset](/components/preset/)). Mỗi nút ghi ở dòng phụ giá trị nó sẽ điền (15/12 – 21/12), và người dùng vẫn sửa được ô sau khi bấm; đừng dựng hàng này bằng `at-tabs--pills` hay nút subtle, vì chúng trông như chữ thường.
- **Sửa nhanh một giá trị** (đổi tên playlist trong danh sách): dùng [Inline edit](/components/inline-edit/) cho một giá trị chữ ngắn mà việc đổi không ảnh hưởng gì ngoài chính bản ghi đó. Nhiều ô, giá trị cần kiểm tra phức tạp (ngày giờ, ngân sách) hoặc thay đổi lan ra nơi khác thì dùng form đầy đủ. Không bao giờ đặt inline edit trong một form khác.
- **Chọn màu:** màu phân loại dữ liệu (nhóm màn hình, trạng thái chiến dịch) chọn trong bảng có sẵn bằng [Swatch](/components/swatch/); màu tự do (màu thương hiệu, màu chữ trên layout) dùng [Color picker](/components/color-picker/) (`at-color-picker`). Ô màu chữ đặt `data-at-contrast-with` bằng màu nền để người dùng thấy ngay cảnh báo khi tương phản thấp. Server lưu mã hex chữ thường như trình duyệt gửi (`#5b3cc4`).
- **Nhắc tên đồng nghiệp:** ô bình luận hoặc ghi chú cần báo cho một người thì dùng [Mentions](/components/mentions/) (`at-mentions`). Server gửi thông báo theo các id trong `mentions[]`, không dò lại tên từ chữ, vì hai người có thể trùng tên. Hint dưới ô nói rõ "Gõ @ để nhắc đồng nghiệp".
- **Form rất dài** (hơn khoảng ba nhóm): chia thành các bước bằng `at-stepper`, mỗi bước một nhóm, tóm tắt lỗi theo từng bước.
- Không tự chế nhãn nổi (floating label), nhãn nằm bên trái ô, hay dấu bắt buộc riêng. Foundation không có, và mỗi thứ làm form ở các sản phẩm trông và đọc khác nhau.
