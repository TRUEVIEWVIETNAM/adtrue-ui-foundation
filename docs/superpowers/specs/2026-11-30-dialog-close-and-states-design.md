# Sửa lỗi đóng hộp thoại và khối "Trạng thái" (Dialog, Confirm, Drawer)

Thay đổi nhỏ. Thiết kế ngắn, đã duyệt ngày 30/11/2026.

## Ý định

Hai lỗi người dùng thấy trên trang docs (quay màn hình ngày 30/11/2026):

1. Đóng popup hoặc drawer thì hộp không biến mất ngay mà hiện thành một thanh ngang full-width ở đầu trang chừng 200ms rồi mới mất.
2. Khối "Trạng thái" (States) của Confirm bị đóng hẳn khi bấm "Huỷ", và chỉ hiện lại khi tải lại trang. Mẫu "Không có JS" của Dialog và Drawer thì khi bấm "Quay lại" (`href="#"`), trang nhảy lên đầu và URL bị thêm `#`.

## Nguyên nhân

- Lỗi 1: `transition: display … allow-discrete, overlay … allow-discrete` giữ hộp ở lớp trên cùng thêm `--at-duration-normal` để chạy hiệu ứng thoát. Nhưng ngay lúc `close()` chạy, hộp đã hết `:modal`, nên:
  - luật `:not(:modal)` (kiểu hiện trong trang) áp vào tức thì: `position: static`, `width: auto`, `margin: 0`;
  - các luật định vị kiểu modal (`.at-drawer:modal { inset; height }`) rơi mất.

  Ngoài ra không có luật thoát nào đưa `opacity` về 0.
- Lỗi 2: `confirm/examples/states.html` dùng chung một `<dialog id="cf-2" open>` cho cả nút mở lẫn hình tĩnh, và nút "Huỷ" có `data-at-dialog-close`. Còn liên kết `href="#"` thì điều hướng thật.

## Mục tiêu

- Đóng hộp thoại thì hộp mờ dần tại chỗ, không đổi vị trí hay kích thước.
- Khối "Trạng thái" luôn hiện hộp đang mở, không đóng mất được và không làm trang nhảy.

## Không làm

- Không đổi hành vi JS của dialog (`packages/js/src/behaviors/dialog.ts`).
- Không đổi hiệu ứng mở.

## Cách đã cân nhắc

1. **Chỉ sửa CSS** (đã chọn): giới hạn kiểu hiện trong trang vào `[open]:not(:modal)`, thêm trạng thái thoát cho `:not([open])`. Cách này cũng đúng khi người dùng tự gọi `dialog.close()`.
2. Dùng JS: thêm class, chờ `transitionend` rồi mới `close()`. Rườm rà, và lỗi vẫn còn khi người dùng tự gọi `close()`.
3. Bỏ hiệu ứng thoát: đơn giản nhất nhưng mất cảm giác mượt khi đóng.

## Thiết kế

### A. CSS (`dialog.css`, `drawer.css`; Confirm dùng chung `.at-dialog`)

- `:not(:modal)` đổi thành `[open]:not(:modal)` cho kiểu hiện trong trang.
- Các luật định vị kiểu modal của Drawer (`inset`, `height: 100%`, `margin: 0`, bo góc, viền) không phụ thuộc `:modal`. Chúng áp cho hộp không ở dạng hiện trong trang, để còn giữ nguyên lúc hộp đang thoát. Dialog giữ `position: fixed` và `margin: auto` để vẫn nằm giữa màn hình. Luật toàn màn hình của Dialog khi màn hẹp cũng làm tương tự.
- `:not([open])` thêm `opacity: 0` và trượt nhẹ (Dialog trượt `translateY`, Drawer trượt `translateX`, ngược với `@starting-style`), giữ `display: none` với `allow-discrete`.
- Lớp nền (backdrop) cũng mờ dần (lời gọi của builder).

### B. Khối "Trạng thái"

- `confirm/examples/states.html` và `packages/react/examples/confirm/states.tsx`:
  - bỏ nút "Xoá playlist", chỉ giữ hộp `open`;
  - nút "Huỷ" thành `<a class="at-btn at-btn--secondary" href="#">Huỷ</a>`, không dùng `data-at-dialog-close`. Đúng ghi chú `noJs`: "Rendered as its own page".
- Trang docs (`apps/docs`): trong `.at-doc-demo`, bấm liên kết `href="#"` thì `preventDefault`. Mã ví dụ hiển thị cho người dùng giữ nguyên.
- Các bản sao sinh tự động (`apps/*/public/adtrue-ui/examples`, `ai/`) được sinh lại bằng script của repo.

## Kiểm tra

Viết test trước (TDD):

- Playwright: mở Drawer và Dialog, đóng, rồi giữa lúc đang thoát đo `getBoundingClientRect()`. Vị trí và kích thước phải giống lúc đang mở, không phải một thanh full-width ở đầu trang.
- Playwright trên docs: bấm "Huỷ" (Confirm) và "Quay lại" (Dialog, Drawer) trong khối Trạng thái. Hộp vẫn hiện, URL không đổi.
- `pnpm check` xanh.

## Để builder tự quyết

- Tên test và chỗ đặt test, theo thư mục test sẵn có.
- Có cần cập nhật ảnh chụp so sánh (visual/parity) hay không, nếu chúng chụp khối Trạng thái của Confirm.
