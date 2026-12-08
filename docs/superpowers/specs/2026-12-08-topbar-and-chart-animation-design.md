# Góp ý Topbar 1.12.0 & animation khi load Chart.js (thiết kế ngắn)

Ngày: 2026-12-08. Trạng thái: đã duyệt trong hội thoại ("ok").
Nguồn: `dooh-transcoder/docs/reports/2026-12-08-adtrue-ui-1.12.0-feedback.md` và yêu cầu thêm animation xuất hiện khi chart load (Chart.js).

## Vì sao

1. **Avatar ở menu tài khoản quá nhỏ trên topbar:** trong mẫu "Account menu" (`summary.at-topbar__action > span.at-avatar.at-avatar--sm` và `TopbarAccount`), avatar cỡ `sm` chỉ rộng 24×24px (chữ 12px) nằm lọt giữa nút bấm 32×32px trên thanh topbar 56px, trông nhỏ hơn hẳn ô tìm nhanh cao 32px ngay cạnh.
2. **Ô tìm nhanh `.at-topbar__search` quá ngắn trên desktop:** hiện `inline-flex` với `flex: none` và không có `min-width`, nên rộng vừa khít nội dung (~146px ở 1280px) và phím `⌘K` dính sát chữ "Tìm nhanh", trông như một nút nhỏ hơn là ô tìm kiếm.
3. **Biểu đồ Chart.js chưa có animation khi tải trang:** `createChart()` trong `packages/js/src/chart.ts` đang gọi `chart.update("none")` ngay sau `new Chart(...)` để tô màu trục/lưới, nên vô tình tắt toàn bộ hiệu ứng xuất hiện mặc định của Chart.js.

## Mục tiêu

1. **Avatar trong topbar (`packages/css/src/components/topbar/topbar.css`):**
   - Dùng selector ngữ cảnh `.at-topbar__action > .at-avatar` đặt `width: var(--at-size-control-sm)` (32px), `height: var(--at-size-control-sm)` (32px), `font-size: var(--at-font-size-sm)` (13px).
   - Đặt `.at-topbar__action:has(> .at-avatar)` có `border-radius: var(--at-radius-full)` để trạng thái hover và focus ring ôm tròn avatar.
   - Ở `pointer: coarse`, vùng bấm `.at-topbar__action` giữ 44×44px, avatar bên trong vẫn 32×32px căn giữa.
2. **Ô tìm nhanh `.at-topbar__search` (`packages/css/src/components/topbar/topbar.css`):**
   - Dưới 600px: giữ nguyên nút icon vuông 32×32px (44×44px trên touch).
   - Từ 600px trở lên: `.at-topbar__search .at-kbd` có `margin-inline-start: auto` để đẩy phím tắt sang sát mép phải.
   - Từ 768px trở lên: `flex: 0 1 200px; min-width: 160px;`.
   - Từ 1200px trở lên: `flex-basis: 260px; min-width: 200px;`.
   - Dùng `flex: 0 1 …` để ô tự co lại khi breadcrumb dài, không gây tràn ngang.
3. **Animation load cho Chart.js (`packages/js/src/chart.ts`):**
   - Trong `applyAdtrueTheme()`, đặt mặc định `animation: { duration: reduced ? 0 : 500, easing: "easeOutQuart" }` (với `reduced` đọc từ `matchMedia("(prefers-reduced-motion: reduce)")`), đồng thời đưa `transitions.active` và `tooltip.animation` về `0` khi `reduced` bật.
   - Trong `createChart()`, thay `chart.update("none")` bằng `chart.update()` để Chart.js chạy hiệu ứng xuất hiện tự nhiên theo từng loại biểu đồ khi vừa mở trang, và vẫn tôn trọng `options.animation` của dự án (ví dụ `animation: false` hoặc thời lượng tuỳ chỉnh).
   - Khi đổi sáng/tối (`watch()`), dùng `c.update("recolor")` (transition riêng `transitions.recolor`) để chuyển màu nhanh trong 120ms (hoặc 0ms khi reduced motion / `animation: false`) mà không bật trạng thái hover hay chạy lại animation 500ms.
   - Cập nhật mô tả ngắn ở `packages/css/src/components/chart/meta.ts`, guide Data visualization (`en.md`, `vi.md`, `.mdx`) và sinh lại `ai/` bằng `pnpm ai`.

## Không làm

- Không thêm token `--at-size-avatar-control` hay modifier `at-avatar--control`, không đổi markup mẫu hay `TopbarAccount` (sản phẩm dùng `at-avatar--sm` tự nhận bản sửa).
- Không thêm animation cho biểu đồ SVG tĩnh.
- Không trì hoãn khởi tạo chart bằng `IntersectionObserver`.

## Ràng buộc

- Không phá vỡ tương thích ngược; giữ quy ước `--at-` / `at-`.
- Tuân thủ `prefers-reduced-motion: reduce` và WCAG AA.
- TDD: viết test trước khi sửa code. `pnpm check` phải xanh. Không commit/push khi chưa được yêu cầu.

## Các cách đã cân nhắc

- **Animation load Chart.js:**
  - *Hướng A (đã chọn):* 500ms `easeOutQuart` theo chuyển động tự nhiên sẵn có của Chart.js — gọn, mượt, đồng nhất cho dashboard nhiều biểu đồ.
  - *Hướng B:* stagger delay / hiệu ứng riêng từng loại — bỏ vì phức tạp và dễ rối khi nhiều biểu đồ load cùng lúc.
  - *Giữ mặc định 1000ms của Chart.js:* bỏ vì quá chậm so với nguyên tắc motion của AdTRUE UI.
- **Avatar trong topbar:**
  - *Selector ngữ cảnh trong `topbar.css` (đã chọn):* sản phẩm nhận bản sửa ngay không phải đổi HTML/JSX.
  - *Thêm bậc avatar 32px mới:* bỏ vì buộc sản phẩm sửa markup và phình thang cỡ avatar.

## Để người triển khai tự quyết

- Chi tiết test Playwright đo kích thước topbar theo viewport (375 / 768 / 1280px) và kiểm tra animation Chart.js.
- Câu chữ cập nhật trong `chart/meta.ts` và guide Data visualization.
