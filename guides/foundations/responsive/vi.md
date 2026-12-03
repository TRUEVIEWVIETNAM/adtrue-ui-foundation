## Mục đích

Màn hình AdTRUE được mở trên màn hình văn phòng, trên laptop trong cuộc họp, và trên điện thoại của nhân viên hiện trường khi kiểm tra một màn hình ở trung tâm thương mại. Cùng một trang phải chạy ở mọi bề rộng mà không cần bản mobile riêng. Trang này chốt bộ breakpoint chính thức và một số cách component thay đổi theo chúng, để màn hình mới đổi bố cục ở đúng những bề rộng như phần còn lại của sản phẩm.

## Cấu tạo

Bộ token breakpoint là bộ chính thức:

| Token | Giá trị | Thiết bị |
|---|---|---|
| `--at-breakpoint-sm` | 600px | Điện thoại dưới 600px |
| `--at-breakpoint-md` | 768px | Tablet từ 600px; sidebar thành drawer dưới 768px |
| `--at-breakpoint-lg` | 1024px | Desktop từ 1024px |
| `--at-breakpoint-xl` | 1280px | Desktop rộng |
| `--at-breakpoint-2xl` | 1440px | Độ rộng nội dung tối đa (`at-container`) |

Điện thoại là dưới `sm` (600), tablet là `sm`–`lg` (600 đến 1023), desktop là từ `lg` (1024). Thiết kế và kiểm ở 360px (điện thoại hẹp nhất được hỗ trợ), 768px, 1024px và 1440px.

Những gì bộ nền đã làm sẵn theo các mốc này:

- **App shell:** dưới 768px sidebar là drawer, mở bằng nút menu trên topbar (chạy không cần JavaScript nhờ `:target`); từ 768px là dải icon nền navy; trên màn hình lớn là sidebar đầy đủ 240px.
- **Bottom nav:** `at-bottom-nav` kèm `at-shell--bottom-nav` hiện thanh tab tối đa năm mục dưới 768px thay cho drawer, dành cho ứng dụng dùng chủ yếu trên điện thoại. Khi nào chọn cái nào được giải thích ở [Navigation](/ui-patterns/navigation/).
- **Bảng:** dưới 768px mỗi hàng thành một thẻ, mỗi ô hiện tên cột lấy từ `data-label`. `adtrue-ui check` báo lỗi ô thiếu nhãn (AT-ARIA-01). Bảng nhỏ vừa màn hình có thể giữ nguyên bằng `at-table--no-stack`.
- **Lưới:** `at-grid` một cột trên điện thoại, hai cột từ 768px, đủ số cột từ 1024px.
- **Cảm ứng:** trên màn hình cảm ứng (`pointer: coarse`) mục sidebar, tabs, phân trang, radio và các control tương tự cao lên 44px (`--at-size-control-touch`).

## Quy tắc

- **Chỉ đổi bố cục ở các mốc token: 600, 768, 1024, 1280 và 1440.** Khi mọi màn hình đổi ở cùng bề rộng, cả sản phẩm co giãn đồng bộ thay vì vỡ ở những cỡ ngẫu nhiên.
- **Gắn `data-label` cho mọi ô bảng, trùng với tiêu đề cột.** Trên điện thoại bảng thành các thẻ có nhãn; thiếu nhãn thì thẻ chỉ là một dãy giá trị không ai hiểu.
- **Không để trang cuộn ngang ở 360px.** Nội dung tràn sang bên là nội dung không ai thấy; chỉ bảng hay biểu đồ trong vùng cuộn riêng mới được cuộn, trang thì không.
- **Vùng chạm tối thiểu 44px khi `pointer: coarse`.** Ngón tay kém chính xác hơn chuột, hai icon 28px cạnh nhau dễ bị bấm nhầm.
- **Dùng drawer hoặc bottom nav, không tự làm menu mobile.** Cả hai đã đạt trợ năng và chạy không cần JavaScript; thêm kiểu thứ ba nghĩa là người dùng phải học lại điều hướng ở mỗi sản phẩm.

<!-- example: table-labels -->
<!-- example: table-no-labels -->
<!-- example: grid-collapse -->
<!-- example: fixed-width -->

## Mở rộng

**Media query không đọc được biến CSS.** `@media (min-width: var(--at-breakpoint-md))` không chạy, nên khi tự viết CSS hãy viết số của đúng các mốc này: `@media (min-width: 768px)` cho tablet trở lên, `@media (max-width: 767px)` cho điện thoại, `@media (min-width: 1024px)` cho desktop. Ghi chú tên token bên cạnh (`/* --at-breakpoint-md */`) để sau này dễ tìm. Không tự đặt mốc như 900px hay 1100px.

**Dự án Tailwind** dùng các giá trị `--breakpoint-*` đã sinh sẵn trong `tailwind.css` (`sm` 600, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1440), nên tiền tố `md:` và `lg:` đã khớp token. Không ghi đè bằng giá trị mặc định của Tailwind.

**Cảm ứng.** Với control tự dựng, thêm `@media (pointer: coarse)` và đặt `min-height: var(--at-size-control-touch)`; nhận biết theo kiểu nhập liệu chứ không theo bề rộng màn hình, vì có tablet gắn bàn phím và laptop cảm ứng.

**Ngoại lệ đã biết.** App shell có sẵn một media query `min-width: 1200px` (chỗ sidebar chuyển từ dải icon sang đầy đủ). Mốc này nằm ngoài bộ token, chỉ giữ lại để tương thích; không chép nó vào CSS mới.
