# Card phẳng mặc định

Ngày: 2026-12-01. Cỡ: thay đổi nhỏ. Sửa một phần spec `2026-12-01-mantine-style-design.md` (bảng Bóng).

> [!NOTE]
> Một phần quy ước trong tài liệu này đã được thay thế bởi `2026-12-07-enterprise-polish-design.md`: `.at-card`, `.at-stats` và `.at-table` dùng contact shadow siêu mảnh `--at-shadow-xs` làm mặc định (dùng `.at-card--flat` / `<Card flat>` để tắt khi cần, `.at-card--shadow` nâng lên `--at-shadow-sm`). `.at-composer` vẫn giữ phẳng mặc định.

## Vì sao
PO thấy `at-card` "không phẳng": viền 1px cộng `--at-shadow-xs` tạo một dải bóng mờ ở mép dưới, nhất là khi card nằm trên nền xám. Mantine gốc cũng không làm vậy: `Card`/`Paper` mặc định không có bóng, bóng chỉ bật qua prop `shadow`.

## Mục tiêu / không làm / không được xảy ra
- Mục tiêu: card, stat strip và composer mặc định phẳng (chỉ viền + nền trắng), ở cả nền sáng lẫn nền tối.
- Mục tiêu: vẫn bật được bóng khi thật sự cần, qua modifier tuỳ chọn.
- Không làm: sửa giá trị token `--at-shadow-*`; sửa bóng của overlay (menu, popover, dialog, toast...).
- Không được xảy ra: segmented và range slider bị phẳng theo. Phần đang chọn và núm kéo của chúng vẫn giữ `shadow-xs` để người dùng biết bấm hoặc kéo được.

## Các hướng đã cân nhắc
- **A. Phẳng mặc định, bóng tuỳ chọn (đã chọn).** Đúng với Mantine gốc, chỉ đụng tới card, stat strip và composer.
- B. Làm `shadow-xs` nhạt hơn. Card vẫn không phẳng hẳn, segmented và slider nhạt theo dù không có lỗi. Loại.
- C. Chỉ bỏ bóng trong khung demo của docs. App thật vẫn nổi như cũ. Loại.

## Thiết kế
- `card.css`: `.at-card` thôi không có `box-shadow`. Thêm `.at-card--shadow { box-shadow: var(--at-shadow-xs); }`.
- React `Card`: thêm prop `shadow?: boolean` để gắn `at-card--shadow`. *(Người viết chọn boolean cho đơn giản; Mantine nhận cỡ `xs`–`xl`, có thể mở rộng sau nếu cần.)*
- `stat-strip.css`: bỏ `box-shadow`, không thêm modifier. *(Người viết chọn: stat strip là dải số liệu nằm trong trang, chưa có nhu cầu làm nó nổi.)*
- `composer.css`: `.at-composer` bỏ `box-shadow` (PO duyệt). Focus giữ như hiện có: viền đổi sang `--at-color-focus-ring`. Danh sách gợi ý bật lên phía trên ô (`position: absolute`) vẫn giữ `shadow-sm` vì nó là lớp nổi.
- Giữ nguyên: `segmented`, `range-slider`, mọi overlay.
- Sửa các chỗ đang ghi "card có bóng": bảng Bóng trong spec Mantine (`shadow-xs` thành "card khi bật `--shadow`"), dòng tương ứng trong AGENTS.md, ghi chú `cards rest on --at-shadow-xs` trong `packages/lint/src/migrate-map.json`.
- Docs: `card/meta.ts` liệt kê modifier mới, `card.mdx` thêm ví dụ "Có bóng". Sinh lại `ai/` bằng `pnpm ai`.

## Test (viết trước)
- `tests/mantine/sizes.spec.ts`: card, stat strip và composer có `box-shadow: none` (sửa test composer hiện đang chờ `shadow-sm`); `at-card--shadow` có bóng bằng `--at-shadow-xs`; segmented giữ `shadow-xs`.
- Test React: `<Card shadow>` render class `at-card--shadow`.
- `pnpm check` xanh.

## Để người làm tự quyết
Thứ tự và cách viết ví dụ trong docs, câu chữ ghi chú trong migrate-map.
