# Đường dẫn sprite icon cho JS khi chạy dưới đường dẫn con

Ngày: 2026-11-30. Cỡ việc: thay đổi nhỏ.

## Vấn đề và lý do
`spriteUrl()` trong `packages/js/src/overlay.ts` dò `<use href*="sprite.svg#">` đầu tiên, không có thì dùng cố định `/adtrue-ui/icons/sprite.svg`. Trên GitHub Pages (base `/adtrue-ui-foundation/`), đường dẫn cố định trả 404, nên mọi icon JS tự vẽ biến mất: nút × của tag (multi-select), nút lịch (date picker, date range picker), mũi tên tháng của calendar, icon toast, upload. Người dùng thấy tag có ô trống, nút lịch vô hình nên tưởng date picker "không mở". App thật chạy dưới đường dẫn con cũng gặp y hệt.

## Mục tiêu
- Icon JS hiện đúng trên docs GitHub Pages mà không phải sửa docs.
- Có cách khai báo tường minh cho app dùng bundler (React/Next) chạy dưới đường dẫn con.

## Không làm
- Không đổi hành vi date picker: chỉ nút lịch mở lịch, bấm vào ô nhập không mở (đã chốt).
- Không nhúng SVG icon vào JS, không đổi cấu trúc sprite.

## Các cách đã cân nhắc
- **A (đã chọn):** JS tự tìm theo thứ tự ưu tiên, có cấu hình tường minh. Sửa được cả docs lẫn app, không cần cấu hình trong trường hợp phổ biến.
- B: chỉ thêm khai báo vào `<head>` của docs. Nhỏ nhất nhưng app thật dưới đường dẫn con vẫn lỗi, không có gì báo.
- C: nhúng SVG các icon JS cần vào bundle. Hết phụ thuộc sprite nhưng icon nằm hai nơi, phải giữ đồng bộ.

## Thiết kế
`spriteUrl()` trả về theo thứ tự:
1. `document.documentElement.dataset.atSprite` (thuộc tính `data-at-sprite` trên `<html>`), nếu có.
2. `href` của `<use href*="sprite.svg#">` đầu tiên, bỏ phần `#…` (giữ như hiện nay).
3. Suy từ địa chỉ file `adtrue.js`: lúc module nạp, ghi lại `document.currentScript?.src` (chỉ có ở bản IIFE nạp bằng `<script>`; bản ESM qua bundler cho `null`). Nếu tên file trong src khớp `adtrue*.js` (vd. `adtrue.js`, `adtrue.min.js`) thì thay tên file bằng `icons/sprite.svg` (cùng thư mục, đúng với cấu trúc `dist`: `adtrue.js` cạnh `icons/sprite.svg`).
4. Mặc định `/adtrue-ui/icons/sprite.svg`.

`currentScript` phải được đọc ngay lúc file chạy lần đầu (cấp module), không đọc trong `spriteUrl()`, vì sau đó nó là `null`. Nếu src có query (`?v=…`) thì bỏ trước khi thay tên file.

## Test (viết trước)
Trong `packages/js/test`: mỗi nhánh 1–4 một ca; ca ưu tiên (có cả `data-at-sprite` lẫn `<use>` thì lấy `data-at-sprite`); ca src có query string; ca src không phải `adtrue*.js` thì rơi về mặc định. Thêm một kiểm tra build docs với `DOCS_BASE` rằng trang multi-select tham chiếu được sprite dưới base (nếu test build docs hiện có cho phép).

## Tài liệu
Thêm một đoạn ngắn ở trang Icon (vi và en): chạy dưới đường dẫn con với bundler thì đặt `data-at-sprite` trên `<html>`. Chạy `pnpm ai` nếu nội dung AI có nhắc tới sprite.

## Để người làm tự quyết
Tên biến nội bộ, vị trí đặt test, cách giả lập `currentScript` trong môi trường test.
