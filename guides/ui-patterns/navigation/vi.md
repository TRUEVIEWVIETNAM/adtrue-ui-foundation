## Mục đích

Điều hướng trả lời hai câu hỏi trên mọi màn hình: đang ở đâu, và đi được tới đâu. Mỗi sản phẩm AdTRUE có một điều hướng chính (sidebar màu navy), hiện theo dạng hợp với màn hình: sidebar đầy đủ trên máy tính, thanh icon hẹp trên máy tính bảng, drawer hoặc bottom nav trên điện thoại. Trong trang, breadcrumb chỉ đường quay lên cấp trên, tabs chuyển giữa các góc nhìn của cùng một bản ghi. Giữ đúng mấy dạng này ở mọi nơi thì người dùng chỉ phải học sản phẩm một lần.

## Cấu tạo

| Phần | Component | Ở đâu |
|---|---|---|
| Điều hướng chính | [Sidebar](/components/sidebar/) trong [App shell](/components/app-shell/) | Máy tính (rộng đầy đủ từ 1200px), thanh icon trên máy tính bảng |
| Drawer | Chính sidebar đó, mở bằng link menu trên [Topbar](/components/topbar/) | Điện thoại, dưới 768px |
| Bottom nav | [Bottom nav](/components/bottom-nav/) (`at-bottom-nav`) | Điện thoại, dưới 768px, thay cho việc mở drawer khi dùng hằng ngày |
| Đường dẫn | [Breadcrumb](/components/breadcrumb/) | Đầu trang chi tiết, từ cấp thứ hai trở xuống |
| Các góc nhìn của một bản ghi | [Tabs](/components/tabs/) | Trong vùng nội dung |

Mục hiện tại luôn được đánh dấu bằng `aria-current="page"`: trong sidebar, bottom nav, breadcrumb và tabs dạng link. CSS vẽ theo thuộc tính này, nên trạng thái nhìn thấy và trạng thái trình đọc màn hình đọc ra không bao giờ lệch nhau.

## Quy tắc

- **Mỗi sản phẩm chỉ có một điều hướng chính là sidebar navy.** Người dùng dựng bản đồ sản phẩm trong đầu một lần; thêm menu thứ hai trên header hoặc mỗi khu một menu khác nhau sẽ phá bản đồ đó.
- **Đánh dấu trang hiện tại bằng `aria-current="page"`, không dùng class tự đặt.** Component vẽ theo thuộc tính này, nên một thuộc tính cho cả phần tô sáng lẫn câu "trang hiện tại" mà trình đọc màn hình đọc.
- **Trên điện thoại, mở sidebar thành drawer bằng link menu trên topbar (`href="#at-nav"`).** Drawer mở bằng `:target`, nên vẫn điều hướng được khi JavaScript lỗi hoặc chưa tải xong.
- **Chỉ dùng bottom nav cho 3–5 đích đến được chuyển qua lại liên tục, và mục cuối là "Thêm".** Mỗi mục cần ô đủ rộng cho nhãn và vùng chạm 44px; "Thêm" mở trang có menu đầy đủ nên không mất đích nào.
- **Mỗi mục bottom nav có nhãn hiện dưới icon.** Icon một mình bắt người dùng đoán; nhãn mới là thứ họ đọc.
- **Chỉ hiện breadcrumb từ cấp thứ hai trở xuống, mục cuối là trang hiện tại chứ không phải link.** Ở trang cấp một nó lặp lại sidebar; link tới chính trang đang xem thì không dẫn đi đâu.
- **Làm tabs bằng link (`?tab=…`) khi mỗi góc nhìn tải riêng được.** Server vẽ sẵn tab được chọn, URL chia sẻ được, tabs chạy không cần JavaScript; JS chỉ nâng cấp thành chuyển tab tại chỗ.
- **Trang cài đặt là một form dài thì dùng mục lục bên trái ([Section nav](/components/section-nav/)), không dùng tabs.** Đặt nó trong `at-grid at-grid--aside-main`, mỗi nhóm là một `at-card` có id: người dùng thấy cả form và một nút Lưu cho tất cả. Chỉ dùng tabs khi mỗi nhóm là một trang hoặc form riêng.
- **Lọc danh sách bằng bộ lọc nhanh ([Quick filter](/components/quick-filter/)) khi các lựa chọn có số đếm hoặc nhiều hơn năm.** Mỗi mục trông như một nút, số đếm lớn hơn 0 của mục là vấn đề có màu riêng; pills để dành cho 2–5 góc nhìn không có số đếm.

## Nên và không nên

Sidebar đánh dấu mục hiện tại bằng `aria-current="page"`; số đếm để màu nhạt, mục đang chọn là chỗ duy nhất tô màu đậm.

<!-- example: sidebar -->

Trên điện thoại, link menu trên topbar mở sidebar thành drawer. Link trỏ tới `id` của sidebar và có `aria-label`.

<!-- example: topbar-menu -->

### Cấu trúc Topbar chuẩn

Thanh trên 56px được `at-topbar__spacer` chia thành hai vùng gọn gàng — không bao giờ bỏ trống bên trái và không trải thẳng nút trang hay dòng tài khoản ra ngoài:

- **Bên trái:** `at-topbar__menu` (chỉ hiện trên điện thoại) + ngữ cảnh (`at-topbar__title`, hoặc `at-topbar__crumb` gồm tên công ty + `at-topbar__sep` + `at-topbar__current`). Dưới 600px, `.at-topbar__crumb` tự ẩn vì ngay bên dưới đã có `at-page-header` hiện tên trang.
- **Bên phải:** công cụ toàn cục (`at-topbar__search`, các nút icon `at-topbar__action`) và menu tài khoản (`details.at-menu.at-menu--end`, hoặc `<TopbarAccount>` trong React) chứa tên/email trong `.at-menu__label` và nút Đăng xuất trong `<form method="post">`. Dự án có thể bổ sung các phần tử mở rộng gọn như `at-indicator`, `at-tooltip`, `at-badge`, `at-status`, `at-select`, `at-combobox`, `at-segmented`, `at-search`, `at-popover`, `at-icon-btn`.
- **Chế độ sáng / tối:** mọi app có topbar đặt nút Color scheme toggle (`details.at-menu.at-scheme` với `data-at-scheme`, hoặc `<ColorSchemeToggle>` trong React) ngay trước menu tài khoản. Menu có ba lựa chọn Sáng / Tối / Theo hệ thống; lựa chọn được nhớ trong `localStorage` và cookie at-color-scheme. Mọi trang, kể cả trang đăng nhập và trang lỗi không có topbar, nạp `adtrue-scheme.js` trong `<head>` (không `defer`, hoặc `<ColorSchemeScript />` trong React) để áp lựa chọn trước khi trang hiện ra, không bị chớp màu. Server (Go, Next) có thể đọc cookie để render sẵn `data-theme` trên `<html>`.
- **Không đặt lên topbar:** nút thao tác trang (`at-btn` thuộc `.at-page-header__actions`), thanh `<nav>` thứ hai, tiêu đề `<h1>`–`<h6>`, chữ/email trơn hoặc link/form Đăng xuất đặt thẳng ngoài thanh (`AT-TOPBAR-01`).

<!-- example: topbar-account -->

<!-- example: topbar-bare-logout -->

Với sản phẩm dùng chủ yếu trên điện thoại, bottom nav giữ bốn đích dùng nhiều nhất cách một lần chạm, còn "Thêm" dẫn tới trang menu đầy đủ.

<!-- example: bottom-nav -->

<!-- example: breadcrumb -->

<!-- example: tabs-links -->

<!-- example: bottom-nav-too-many -->

<!-- example: bottom-nav-icons-only -->

<!-- example: menu-no-label -->

### Bottom nav hay drawer

| Chọn | Khi nào |
|---|---|
| Bottom nav (`at-bottom-nav`) | Sản phẩm dùng chủ yếu trên điện thoại (nhân viên hiện trường kiểm tra màn hình, sales xem kết quả chiến dịch) và có 3–5 đích chính được chuyển qua lại nhiều lần trong một phiên. |
| Drawer (app shell) | Nhiều hơn năm đích, có khu sâu nhiều cấp, hoặc công cụ quản trị dùng chủ yếu trên máy tính. Điện thoại vẫn dùng được, chỉ là ít khi phải mở menu. |

Hai cách có thể đi cùng nhau: khi có bottom nav, drawer vẫn còn cho menu đầy đủ, và "Thêm" có thể dẫn tới cùng danh sách đó. Trong app shell thêm `at-shell--bottom-nav` để cuối trang không bị thanh che. Bottom nav ẩn từ 768px, nơi sidebar thay vai, nên trên máy tính không bao giờ có hai điều hướng.

## Trợ năng

- Sidebar là `aside` có `aria-label`; bottom nav, breadcrumb và danh sách tab đều là `nav` có `aria-label` riêng ("Điều hướng chính", "Đường dẫn", "Chi tiết màn hình"), để các landmark phân biệt được.
- Mỗi điều hướng có đúng một mục mang `aria-current="page"`.
- Link chỉ có icon (menu trên topbar, link tài khoản) cần `aria-label`; bottom nav không dựa vào `aria-label` vì nhãn đã hiện ra.
- Mục bottom nav cao tối thiểu 44px và thanh chừa `env(safe-area-inset-bottom)`, để thanh home của máy không che mục.
- Có JavaScript, tabs được thêm `role="tablist"`, di chuyển bằng phím mũi tên và `aria-selected`; không có JS thì vẫn là link thường, vốn đã dùng được với trình đọc màn hình.

## Mở rộng

- **Cấp thứ hai trong một khu** (ví dụ cài đặt có nhiều trang): dùng tabs dạng link hoặc một `at-list` các link trên trang đầu của khu. Không lồng sidebar thứ hai, không thêm mục con dưới mục sidebar; sidebar không có chế độ cây.
- **Hơn năm đích trên điện thoại:** giữ bốn đích trong bottom nav, phần còn lại đặt ở trang "Thêm" thành `at-list` các link, nhóm theo đúng các nhóm của sidebar (tên `at-sidebar__section`).
- **Số đếm trên một đích** (cảnh báo mới, màn hình offline): dùng `at-sidebar__count` trong sidebar và `at-bottom-nav__badge` trong bottom nav; số giữ ngắn ("99+").
- **Thu gọn sidebar trên máy tính:** đặt `at-sidebar__toggle` trong `at-sidebar__footer` (kèm `data-at-js-only hidden`) để từ `1200px` người dùng tự thu sidebar thành rail 64px có tooltip nổi và nhớ trạng thái qua `localStorage`; khi render SSR, gắn sẵn `data-collapsed="true|false"` trên `.at-shell` từ cookie để không bị nháy trang. Đặt thêm `at-sidebar__logo-mark` (`brand/logo-mark.png`) cạnh `at-sidebar__logo` trong `at-sidebar__brand` để tự chuyển sang biểu tượng vuông 32×32px khi ở chế độ rail (không bắt buộc; nếu bỏ qua vẫn giữ fallback cắt từ logo đầy đủ).
- **Bộ lọc trông như tabs**: khoảng thời gian hoặc kiểu xem (Hôm nay, Tuần này, 7 / 14 / 30 ngày) dùng `at-segmented`; lọc danh sách có số đếm dùng `at-quick-filter`. Cả hai đều không phải tabs, vì chúng lọc một góc nhìn chứ không chuyển giữa các phần.
- Không tự chế thanh điều hướng ngang trên cùng, mega menu hay nút nổi: foundation không có, và mỗi thứ đều tranh vai với sidebar. Nếu sản phẩm thật sự cần, đưa lên nhóm design system.
