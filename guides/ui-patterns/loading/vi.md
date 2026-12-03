## Mục đích

Màn hình nào của AdTRUE cũng có lúc phải chờ: danh sách 2.000 màn hình, báo cáo tháng, video 300 MB đang tải lên. Phản hồi khi tải cho người dùng biết sản phẩm đã nhận lệnh và phải chờ bao lâu, mà không làm trang nhảy. AdTRUE có bốn công cụ cho việc này, chọn theo hai điều: vùng này tải lần đầu (trên màn hình chưa có gì) hay không, và việc sẽ mất bao lâu.

## Cấu tạo

| Công cụ | Component | Dùng cho |
|---|---|---|
| Skeleton | [Skeleton](/components/skeleton/) (`at-skeleton` trong `at-skeleton-group`) | Lần tải đầu của một vùng đã biết bố cục: card, bảng, danh sách. |
| Spinner / nút đang bận | [Spinner](/components/spinner/), [Button](/components/button/) có `aria-busy="true"` | Chờ ngắn bên trong một control sau một thao tác: xuất báo cáo, kiểm tra kết nối, tải lựa chọn của select. |
| Loading overlay | [Loading overlay](/components/loading-overlay/) (`at-loading-overlay` có `aria-busy="true"`) | Tải lại một vùng đang có dữ liệu (đổi bộ lọc, đổi khoảng ngày) và không được dùng trong lúc đó. |
| Progress | [Progress](/components/progress/) (`at-progress`) | Việc dài biết trước độ dài: tải file lên, đồng bộ playlist xuống 120 màn hình, nhập dữ liệu. |

### Ngưỡng thời gian

| Thời gian chờ dự kiến | Hiện gì |
|---|---|
| Dưới khoảng 300 ms | Không hiện gì. Spinner loé lên rồi tắt trông như lỗi. |
| Khoảng 300 ms tới 10 giây | Skeleton cho lần tải đầu, nút đang bận hoặc spinner trong control, overlay khi tải lại. Đã hiện thì giữ ít nhất khoảng 500 ms để không nhấp nháy. |
| Trên khoảng 10 giây, hoặc biết trước độ dài | Progress kèm chữ ("2/5 video · 40%") và, khi làm được, cho phép huỷ hoặc làm việc khác trong lúc chờ. |

## Quy tắc

- **Không hiện gì khi chờ dưới khoảng 300 ms, sau đó mới hiện đúng loại chỉ báo.** Phần lớn request xong rất nhanh, và spinner nháy 100 ms trông như lỗi.
- **Dùng skeleton có hình dạng giống nội dung cho lần tải đầu.** Người dùng thấy bố cục trước dữ liệu, và trang không nhảy khi dữ liệu về.
- **Đặt chỉ báo ngay chỗ việc đang diễn ra.** Nút đang bận hay overlay trên card đang tải lại cho biết chính xác cái gì đang bận; spinner phủ cả trang thì chặn mọi thứ chỉ vì một widget chậm.
- **Giữ dữ liệu cũ hiện dưới loading overlay khi tải lại.** Người dùng không mất chỗ đang xem, và chiều cao trang không sụp xuống rồi phồng lên.
- **Dùng progress có con số cho việc dài, và cho phép rời đi hoặc huỷ.** Spinner quay hai phút trông như treo; "40%" và nút huỷ trả lại quyền chủ động.
- **Chừa sẵn kích thước cuối cùng của thứ đang tải.** Bố cục xê dịch làm nút chạy dưới con trỏ và khiến người dùng bấm nhầm.
- **Đánh dấu vùng đang tải bằng `aria-busy="true"` và một tên, spinner có `role="status"` kèm chữ ẩn.** Không có thì trình đọc màn hình chỉ gặp im lặng hoặc một khối trống.

## Nên và không nên

Card đã có tiêu đề; chỉ phần thân là skeleton, với số dòng gần bằng danh sách thật thường có.

<!-- example: skeleton-list -->

Sau khi bấm, chính nút báo đang bận, giữ nguyên bề rộng và bỏ qua các lần bấm tiếp (`aria-busy="true"` tắt sự kiện con trỏ).

<!-- example: busy-button -->

Đổi khoảng ngày thì tải lại một card: số liệu cũ vẫn còn, mờ đi dưới lớp phủ.

<!-- example: overlay-reload -->

<!-- example: progress-upload -->

<!-- example: page-spinner -->

<!-- example: skeleton-unnamed -->

## Trợ năng

- Nhóm skeleton có `role="region"`, `aria-busy="true"` và `aria-label` ("Đang tải danh sách màn hình"); mỗi `at-skeleton` mang `aria-hidden`.
- Spinner có `role="status"` và chữ ẩn trong `at-sr-only` nói rõ đang tải gì, không chỉ "Đang tải" khi ngữ cảnh chưa rõ.
- Nút đang bận giữ nhãn (đổi sang động từ đang diễn ra, "Đang xuất báo cáo") và có `aria-live="polite"` để thay đổi được đọc ra.
- Thanh progress có `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` và tên; con số cũng hiện thành chữ.
- Bỏ `aria-busy` khi tải xong; trình đọc màn hình khi đó đọc vùng đã cập nhật.
- Chuyển động chậm lại khi có `prefers-reduced-motion`; không bao giờ để chuyển động là tín hiệu duy nhất.

## Mở rộng

- **Skeleton cho bố cục mới** (stat strip, lưới media): ghép `at-skeleton--text`, `--block` và `--circle` bên trong đúng các class bố cục mà nội dung thật dùng (`at-grid`, các ô `at-stats__item`). Không đặt chiều rộng, chiều cao inline; bố cục thật quyết định kích thước.
- **Đang tải trong select hay combobox**: hiện một lựa chọn bị khoá hoặc một dòng có `at-spinner--sm` trong listbox; không quay cả ô.
- **Việc chạy nền lâu hơn trang** (đồng bộ 120 màn hình): khởi động việc, hiện một `at-notification` có spinner ("Đang đồng bộ"), để người dùng đi tiếp, rồi thay bằng notification thành công hoặc lỗi khi xong. Xem [Saving](/ui-patterns/saving/).
- **Việc dài không biết độ dài**: dùng spinner kèm chữ cập nhật ("Đã xử lý 1.204 bản ghi"), không dùng thanh progress giả.
- Không tự chế hiệu ứng shimmer gradient, spinner riêng hay màu progress riêng: skeleton, spinner và progress của foundation đã theo theme, chế độ tối và giảm chuyển động.
