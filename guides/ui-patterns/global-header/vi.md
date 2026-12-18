## Mục đích

Topbar là thanh duy nhất mọi màn hình AdTRUE dùng chung. Người dùng liếc lên đó để biết mình đang ở công ty nào, khu nào, để tìm kiếm và mở tài khoản; họ không đọc nó. Điều đó chỉ đúng khi mỗi mục luôn nằm cùng một chỗ và thanh luôn gọn. Trang này chốt những gì được đặt lên [Topbar](/components/topbar/) 56px, theo thứ tự nào, bao nhiêu nút là đủ và thanh thu gọn ra sao trên điện thoại.

## Cấu tạo

`at-topbar__spacer` chia thanh thành hai vùng. Bên trái không bao giờ trống; bên phải không bao giờ chứa nút thao tác trang hay dòng tài khoản trải thẳng ra ngoài.

| Vùng | Thứ tự | Class |
|---|---|---|
| Trái | Nút menu (chỉ trên điện thoại), rồi tiêu đề hoặc breadcrumb | `at-topbar__menu`; `at-topbar__title`, hoặc `at-topbar__crumb` gồm tên công ty + `at-topbar__sep` + `at-topbar__current` |
| Phải | Tìm kiếm toàn cục, trợ lý hoặc right panel, thông báo, trợ giúp, Color scheme toggle, menu tài khoản | `at-topbar__search`, các nút icon `at-topbar__action`, `details.at-menu.at-scheme`, `details.at-menu.at-menu--end` |

- **Ngữ cảnh bên trái:** dưới 600px `.at-topbar__crumb` tự ẩn, vì ngay bên dưới đã có [Page header](/components/page-header/) hiện tên trang.
- **Menu tài khoản:** `details.at-menu.at-menu--end` (hoặc `<TopbarAccount>` trong React) chứa tên và email trong `.at-menu__label`, rồi các link tài khoản, cuối cùng là nút Đăng xuất trong `<form method="post">`.
- **Chế độ sáng / tối:** mọi app có topbar đặt nút Color scheme toggle (`details.at-menu.at-scheme` với `data-at-scheme`, hoặc `<ColorSchemeToggle>` trong React) ngay trước menu tài khoản. Menu có ba lựa chọn Sáng / Tối / Theo hệ thống; lựa chọn được nhớ trong `localStorage` và cookie at-color-scheme. Mọi trang, kể cả trang đăng nhập và trang lỗi không có topbar, nạp `adtrue-scheme.js` trong `<head>` (không `defer`, hoặc `<ColorSchemeScript />` trong React) để áp lựa chọn trước khi trang hiện ra, không bị chớp màu. Server (Go, Next) có thể đọc cookie để render sẵn `data-theme` trên `<html>`.
- **Các phần tử gọn khác** dự án có thể thêm bên phải: `at-indicator`, `at-tooltip`, `at-badge`, `at-status`, `at-select`, `at-combobox`, `at-segmented`, `at-search`, `at-popover`, `at-icon-btn`.

## Quy tắc

- **Giữ thứ tự cố định.** Trái: nút menu, rồi tiêu đề hoặc breadcrumb. Phải: tìm kiếm, trợ lý, thông báo (có số đếm bằng [Indicator](/components/indicator/)), trợ giúp, rồi Color scheme và menu tài khoản.
- **Tối đa 4 nút icon trước menu tài khoản.** Nút thứ năm trở đi vào menu tài khoản hoặc menu "…".
- **Đổi công ty hoặc workspace nằm trong menu tài khoản.** Chỉ đưa ra topbar khi người dùng đổi nhiều lần trong ngày.
- **Tìm kiếm toàn cục tìm mọi đối tượng và mở [Command palette](/components/command-palette/);** lọc danh sách thì nằm trong page header hoặc thanh công cụ của bảng, không đặt lên topbar.
- **Dưới 600px chỉ còn nút menu, tiêu đề, tìm kiếm (thu thành nút icon) và menu tài khoản;** các nút khác chuyển vào menu tài khoản.
- **Đánh dấu môi trường không phải production** (staging, demo) bằng một [Alert](/components/alert/) dạng banner (`at-alert--banner`) phía trên topbar; không đổi màu topbar.
- **Không đặt lên topbar:** nút thao tác trang (`at-btn` thuộc `.at-page-header__actions`), thanh `<nav>` thứ hai, tiêu đề `<h1>`–`<h6>`, chữ hoặc email trơn, link hay form Đăng xuất đặt thẳng ngoài thanh. Linter báo các lỗi này là `AT-TOPBAR-01`.

## Nên và không nên

<!-- example: topbar-account -->

<!-- example: topbar-order -->

<!-- example: environment-strip -->

<!-- example: topbar-bare-logout -->

<!-- example: topbar-too-many -->

## Trợ năng

- Topbar là landmark `header`; không chứa `h1` (tên trang nằm trong page header) và không chứa `nav` thứ hai.
- Mỗi nút icon có `aria-label` nói nó dẫn tới đâu ("Thông báo", "Trợ giúp"); số đếm trên icon được nhắc lại bằng chữ `.at-sr-only` ("3 thông báo mới").
- Nút menu, menu tài khoản và Color scheme toggle tới được bằng bàn phím theo đúng thứ tự nhìn thấy; menu đóng bằng Esc và trả focus về nút mở.
- Dải môi trường dùng `role="note"`, không phải alert, để không bị đọc lại ở mỗi trang.

## Mở rộng

- **Thêm một công cụ toàn cục** (đổi ngôn ngữ, trạng thái mạng màn hình): kiểm tra giới hạn bốn nút trước; nếu thanh đã đủ thì công cụ vào menu tài khoản. Thêm nó vào thứ tự ở trên trước khi phát hành.
