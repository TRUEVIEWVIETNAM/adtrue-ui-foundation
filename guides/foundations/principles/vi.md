## Mục đích

AdTRUE UI là chuẩn giao diện chung cho các sản phẩm AdTRUE: quản lý màn hình DOOH, chiến dịch, playlist, media và báo cáo. Bộ nền có sẵn component và màn hình mẫu, nhưng sản phẩm nào cũng sẽ gặp màn hình chưa có. Các nguyên tắc dưới đây là lý do đứng sau mọi component; khi thiếu màn hình, áp dụng chúng thì kết quả vẫn trông và hoạt động như AdTRUE.

**Nhận diện.** Nhận diện AdTRUE UI, font Inter và màu chính `#5b3cc4`, thay bộ màu AdTRUE Platform 10/2026 (`adtrue_ssp`: font Montserrat, tím thương hiệu `#6941d9`). PO đã duyệt ngày 30/11/2026 và nhóm Platform đã đồng ý. Montserrat chỉ còn nằm trong ảnh logo; mọi chữ giao diện dùng Inter. Dải gradient 3px sáu màu logo ở đầu sidebar bị bỏ ở mọi sản phẩm: không có gradient nào ngoài logo (rule AT-COLOR-04). Sản phẩm còn dùng bộ màu Platform (Platform, ATT MCP Hub) chuyển sang token `--at-*`; bảng đổi màu nằm trong `ai/rules.md`.

**Phong cách.** Giao diện kết hợp tỷ lệ của [Mantine UI](https://mantine.dev) với độ tinh xảo Enterprise lấy cảm hứng từ Stripe Sail và Shopify Polaris: góc bo mềm, khoảng cách thoáng, biến thể nền nhạt kèm viền mảnh, và contact shadow cool-slate siêu mảnh (`--at-shadow-xs`) tách khối rõ ràng mà không rối mắt. Dựng bằng class, token AdTRUE và icon Tabler, không bao giờ dùng thư viện hay class của bên ngoài.

Các trang tiếp theo áp dụng những nguyên tắc này: [Layout](/foundations/layout/), [Responsive](/foundations/responsive/), [Content](/foundations/content/), rồi đến [UI patterns](/ui-patterns/).

## Quy tắc

- **Giữ bề mặt gọn sạch, viền 1px và contact shadow siêu mảnh.** Card, stat strip và bảng đứng riêng dùng `--at-shadow-xs` cùng viền 1px; thêm `at-card--flat` khi cần lồng phẳng vào khối khác, không chồng bóng tự viết hay gradient (gradient duy nhất nằm trong logo).
- **Chỉ dùng màu đậm cho hành động chính, mục đang chọn và badge hay indicator cần nổi bật.** Màu là tín hiệu; cái gì cũng đậm thì không còn gì nổi, và nền nhạt (`color-<c>-light`) là đủ cho trạng thái phụ.
- **Mỗi vùng chỉ có một hành động chính.** Mắt cần một điểm bắt đầu, người dùng không nên phải đọc hết các nút rồi mới bấm.
- **Giữ mật độ vừa phải: control 36px, chữ 14px, khoảng cách theo lưới 4px.** Người dùng dò bảng màn hình và chiến dịch cả ngày; một nhịp chung giữa các sản phẩm giúp màn hình nào cũng quen.
- **Làm cho chạy được khi không có JavaScript trước.** AdTRUE chạy trên Next.js lẫn các nền render phía server (Drupal 7, Go, Laravel); link, form và `details` vẫn chạy khi script đang tải hoặc bị lỗi.
- **Viết giao diện bằng tiếng Việt, giữ tên component bằng tiếng Anh.** Người dùng làm việc bằng tiếng Việt, còn lập trình viên và AI tìm tài liệu, mã nguồn theo tên tiếng Anh ("Date range picker", "Bottom nav").
- **Đạt WCAG AA ở mọi nơi.** Chữ cần 4,5:1, viền focus và đồ hoạ 3:1, mọi control cần có tên; người vận hành DOOH có cả người nhìn kém và người chỉ dùng bàn phím.

## Nên và không nên

### Bề mặt phẳng

Card nằm trên bề mặt sạch có viền 1px và contact shadow siêu mảnh (`--at-shadow-xs`). Dùng `at-card--flat` để tắt bóng khi cần lồng phẳng, hoặc `at-card--shadow` (`--at-shadow-sm`) khi một khối cần nổi bật lên trên các khối bên cạnh. Không trang trí bằng gradient hay bóng tự viết.

<!-- example: flat-card -->
<!-- example: gradient-strip -->

### Màu đậm là tín hiệu

Trạng thái dùng nền nhạt của màu tương ứng. Chỉ badge cần xử lý ngay (lỗi file) mới đậm. Màu và biến thể là hai trục: trên nút, modifier màu luôn đi cùng một biến thể (`at-btn--filled at-btn--danger`, rule AT-VARIANT-01); badge mặc định là nền nhạt, nên chỉ `at-badge--success` đã là nền nhạt (badge không có modifier nền nhạt).

<!-- example: status-light -->
<!-- example: status-all-filled -->
<!-- example: color-no-variant -->

### Một hành động chính mỗi vùng

Mỗi form, card hay page header có một nút đậm; các nút khác là mặc định, light hoặc subtle. Hành động phụ như Huỷ để màu xám, không để đỏ.

<!-- example: one-action -->
<!-- example: two-main-actions -->

#### Thanh công cụ chỉ có icon

Nút điều hướng và nhóm thao tác liên quan là nút mặc định có viền, ghép trong `at-btn-group` (`at-btn--sm` cạnh bộ đếm); menu tràn ⋮ là `at-icon-btn` trong suốt, đứng riêng ở cuối. Đừng xếp ba nút icon trong suốt ngang hàng. Chuyển giữa các bản ghi ("2 / 142") dùng record pager của button-group; `at-pagination` dành cho trang đánh số.

<!-- example: icon-toolbar -->
<!-- example: icon-toolbar-flat -->

### Mật độ vừa phải

Control mặc định cao 36px (28/32/44/52 cho trường hợp đặc biệt), chữ thân và chữ trong bảng 14px, tiêu đề trang 20–24px, khoảng cách là bội của 4px. Dùng modifier kích thước và token, không tự đặt kích thước.

<!-- example: density-default -->
<!-- example: density-cramped -->

### Chạy không cần JavaScript trước

Bộ lọc là form GET; menu là phần tử `details`; tabs là link. JavaScript chỉ làm tốt thêm thứ vốn đã chạy (`data-at-js-only` đánh dấu control chỉ có khi có script).

<!-- example: filter-form -->
<!-- example: filter-js-only -->

### Tiếng Việt là ngôn ngữ chính

Nhãn, nút và thông báo viết bằng tiếng Việt. Tên component, tên trang và tên nhóm giữ tiếng Anh trong tài liệu và mã nguồn.

<!-- example: vietnamese-ui -->
<!-- example: english-ui -->

### WCAG AA ở mọi nơi

Nút chỉ có icon nào cũng có `aria-label` nêu rõ đối tượng, ô nhập nào cũng có nhãn, và cặp màu lấy từ token, vốn đã được kiểm AA ở cả chế độ sáng lẫn tối.

<!-- example: icon-labelled -->
<!-- example: icon-unlabelled -->

## Mở rộng

Khi gặp màn hình chưa có, đi lần lượt qua các nguyên tắc:

1. Ghép từ component và class layout có sẵn (`at-stack`, `at-grid`, `at-card`). Đọc [UI pattern](/ui-patterns/) gần nhất trước.
2. Chọn một hành động chính và để nó là `at-btn--filled` duy nhất trong vùng.
3. Dùng token cho mọi giá trị (`--at-color-*`, `--at-space-*`, `--at-radius-*`). Nếu giá trị cần dùng chưa có token, lấy token gần nhất, không tự tạo token mới.
4. Kiểm trang khi tắt script, ở bề rộng 360px, bằng bàn phím và ở chế độ tối (`data-theme="dark"` trên `html`).
5. Chạy `adtrue-ui check`; màn hình xong là màn hình không còn lỗi nào.

Không tự đặt class có tiền tố `at-`, không chép class Mantine, không thêm gradient, nền màu hay bóng để màn hình trông "đặc biệt". Nếu bộ nền thật sự thiếu một mảnh, ghi lại chỗ thiếu và hỏi nhóm AdTRUE UI thay vì dựng một bản dùng một lần.
