# Color scheme toggle: nút chọn Sáng / Tối / Theo hệ thống

Ngày: 2026-12-10. Trạng thái: đã duyệt (cách A).

## Vấn đề

Token đã hỗ trợ sáng / tối (`prefers-color-scheme`, ép bằng `data-theme` trên `<html>`), nhưng hệ thống không có control nào để người dùng chọn, nên mọi app tích hợp đều thiếu nút đổi chế độ.

## Quyết định

- Ba chế độ: `light`, `dark`, `system`. `system` bỏ `data-theme`, để `prefers-color-scheme` quyết định.
- Vị trí: nút riêng trên topbar, cạnh menu tài khoản, mở menu nhỏ ba mục.
- Lưu: `localStorage` khoá `at-color-scheme` và cookie cùng tên (`Path=/; Max-Age=31536000; SameSite=Lax`, thêm `Secure` trên https) để server render sẵn `data-theme`.
- Trang không có topbar (đăng nhập, trang lỗi): không có nút, chỉ áp lựa chọn đã lưu bằng script đầu trang.

## Thiết kế (cách A: dùng lại menu)

Component `color-scheme` (title.en "Color scheme toggle"), nhóm `navigation`, root `at-scheme`, behavior `scheme`.

```html
<details class="at-menu at-menu--end at-scheme" data-at-menu data-at-scheme data-at-js-only hidden>
  <summary class="at-menu__trigger at-topbar__action" aria-haspopup="menu" aria-label="Giao diện">
    <svg class="at-icon at-scheme__icon at-scheme__icon--light">…sun</svg>
    <svg class="at-icon at-scheme__icon at-scheme__icon--dark">…moon</svg>
    <svg class="at-icon at-scheme__icon at-scheme__icon--system">…device-desktop</svg>
  </summary>
  <div class="at-menu__content" role="menu" aria-label="Giao diện">
    <button class="at-menu__item" type="button" role="menuitemradio" aria-checked="false" data-at-scheme-value="light">…sun Sáng …check</button>
    …dark, system
  </div>
</details>
```

- Bàn phím, đóng mở, định vị: behavior `menu` có sẵn.
- Behavior `scheme`: gỡ `hidden`, đặt `data-scheme` trên root (CSS chọn icon ở nút), `aria-checked` trên mục; bấm mục gọi `setColorScheme`, phát `at:change` `{ value }` trên root.
- API thuần trong `@adtrue/js` (an toàn khi SSR): `getColorScheme()`, `setColorScheme(value)`, hằng `colorSchemeScript`. `setColorScheme` áp lên `<html>`, ghi storage + cookie, phát `at:schemechange` trên `document` để mọi control đồng bộ. Sự kiện `storage` đồng bộ giữa các tab.
- Chống chớp màu: `adtrue-scheme.js` (dist, nạp đồng bộ trong `<head>`, không `defer`) chạy `colorSchemeScript`. React: `<ColorSchemeScript />`. Server Go: đọc cookie, render `data-theme`.
- React: `ColorSchemeToggle` (`label`, `labels`, `onChange`, `open`, `onOpenChange`; ban đầu định đặt tên `TopbarColorScheme`, đổi để khớp `title.en`) và `ColorSchemeScript` (server component, có `nonce`).
- Icon: thêm `sun`, `moon` vào sprite (bỏ khỏi danh sách đã gỡ của lint).
- Demo: cả 15 màn demo-html nạp `adtrue-scheme.js`; 13 màn có topbar có nút. demo-next; ví dụ topbar "Account menu" có nút.
- Phiên bản: minor.

## Sau review (2026-12-10)

- Behavior áp lựa chọn đã lưu (`light` / `dark`) lên `<html>` khi gắn nếu thiếu script đầu trang, để nút không báo sai; `system` không động vào `data-theme` server đã render.
- Gia hạn cookie từ `localStorage` mỗi lần gắn, để cookie không hết hạn trong khi lựa chọn còn nhớ.
- Một listener `storage` chung cho cả trang (`watchColorScheme`, chạy khi nạp `@adtrue/js`): đồng bộ giữa các tab cả ở trang không có nút, phát `at:schemechange`, xử lý cả khi storage bị xoá.
- Trang tự quản `data-theme` (site docs) đặt `data-at-scheme-manual` trên `<html>`: `@adtrue/js` không áp gì lên `<html>` đó. Docs: nút trong ví dụ chỉ đổi theme của khung ví dụ; ScreenDoc áp theme đang chọn mỗi lần iframe tải và cách ly iframe.
- Recipe Go: ghi chú `Vary: Cookie` / `Cache-Control: private`, copy thêm license của chart.

## Mục còn lại (2026-12-10, sau 1.14.0)

- Topbar không xê dịch: script đầu trang đặt `data-at-scheme-script` trên `<html>`; khi đó nút (`data-at-js-only hidden`) giữ chỗ bằng `visibility: hidden` tới lúc `adtrue.js` hiện nó. Vẫn ẩn với mọi người (không thấy, không focus, không vào cây trợ năng); không hiện sớm để tránh nút chết khi `adtrue.js` không tải được. Rule nằm trong `base.css` cạnh `[hidden]` (ngoại lệ duy nhất).
- `aria-label` của nút kèm chế độ đang chọn ("Giao diện: Tối"), lấy từ chữ của mục đang chọn; trả lại nhãn gốc khi destroy.
