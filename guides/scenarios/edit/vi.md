## Mục đích

Sửa là thay đổi một bản ghi đã có và có thể đang được dùng: playlist đang phát trên màn hình, chiến dịch đang chạy. Người dùng cần thấy giá trị hiện tại, biết rõ thay đổi sẽ chạm tới đâu, và có đường lui an toàn nếu đổi ý.

Sửa dùng cùng form với [Create](/scenarios/create/), chỉ khác là đã điền giá trị. Giữ hai form giống hệt nhau về thứ tự và câu chữ để người dùng chỉ phải học một bố cục.

## Luồng

1. Người dùng mở bản ghi và chọn "Sửa" (từ menu thao tác ở trang chi tiết hoặc thao tác trên một dòng của danh sách).
2. Form mở ra, mọi ô đã điền giá trị hiện tại. Chưa có gì được lưu.
3. Nếu bản ghi đang được dùng, một thông báo phía trên form nói lưu sẽ ảnh hưởng tới đâu ("12 màn hình").
4. Người dùng đổi những gì cần đổi. Ô không chạm tới giữ nguyên giá trị.
5. "Lưu …" lưu một lần rồi quay về bản ghi kèm xác nhận ngắn; "Huỷ thay đổi" rời đi mà không lưu. Nếu còn thay đổi chưa lưu thì hỏi trước khi rời.

## Quy tắc

- **Điền sẵn giá trị hiện tại vào mọi ô.** Người dùng sửa bằng cách so với cái đang có; ô trống trông như "sẽ bị xoá".
- **Nói trước thay đổi ảnh hưởng tới đâu.** Sửa playlist là sửa trên mọi màn hình đang phát nó, người dùng không nên biết điều đó sau khi đã lưu.
- **Đặt tên nút lưu theo bản ghi.** "Lưu playlist" xác nhận thứ đang được lưu; "OK" hay "Gửi" thì không.
- **Để nút Huỷ nhẹ nhàng.** Huỷ là link subtle gray để không tranh chỗ với nút lưu filled duy nhất.
- **Hỏi trước khi bỏ thay đổi chưa lưu.** Mất mười phút sắp xếp vì một cú bấm nhầm là lỗi khó chịu nhất khi sửa.
- **Chỉ sửa tại chỗ khi chỉ có một giá trị.** Đổi tên một ô ngay trên dòng thì được, bằng [Inline edit](/components/inline-edit/); nhiều ô cần form đầy đủ để kiểm tra và lưu ở một chỗ.

## Nên và không nên

<!-- example: prefilled -->

<!-- example: scope-said -->

<!-- example: icon-no-label -->

<!-- example: vague-save -->

## Trợ năng

- Mỗi thao tác chỉ có icon trên dòng (đưa lên, đưa xuống, bỏ) có `aria-label` nêu tên mục: "Đưa Tết sum vầy 15s lên".
- Sau khi di chuyển, giữ focus ở nút của chính mục đó để người dùng bàn phím di chuyển tiếp.
- Thông báo phạm vi dùng `at-alert` với `role="status"`, được đọc lên nhưng không ngắt lời.
- Sắp xếp chạy được không cần JavaScript: mỗi nút di chuyển là nút submit có `name` và `value`, máy chủ vẽ lại danh sách. Kéo thả, nếu thêm sau, chỉ là cách bổ sung, không bao giờ là cách duy nhất.

## Mở rộng

- **Danh sách mục bên trong một bản ghi** (video trong playlist, màn hình trong nhóm) là [List](/components/list/) đặt trong `at-card at-card--flush`, thao tác trên dòng là [Icon button](/components/icon-button/) cỡ nhỏ trong `at-list__actions`. Header của card chứa nút thêm dạng `at-btn--light at-btn--sm`.
- **Bỏ một mục khỏi danh sách đang sửa** không cần xác nhận: chưa mất gì cho tới khi bấm lưu. Xoá chính bản ghi là kịch bản khác, xem [Delete](/scenarios/delete/).
- **Trạng thái chưa lưu:** nói bằng chữ ở phần mô tả của page header ("Có thay đổi chưa lưu"), không dùng chấm màu hay đổi viền.
- **Sửa cùng lúc:** nếu bản ghi đã đổi kể từ khi mở form, hiện `at-alert--warning` phía trên form nói cái gì đã đổi, kèm link tải lại, thay vì ghi đè lặng lẽ.

Không tự chế class tay kéo, kiểu ô "đã sửa" hay thanh lưu nổi. Nền tảng không có những thứ này; dùng các class ở trên.

## Ví dụ AdTRUE

Sửa playlist của một màn hình: thứ tự phát là một danh sách có nút di chuyển và nút bỏ, một thông báo nói khi nào màn hình nhận thay đổi, cuối form là một nút lưu.

<!-- example: playlist-editor -->
