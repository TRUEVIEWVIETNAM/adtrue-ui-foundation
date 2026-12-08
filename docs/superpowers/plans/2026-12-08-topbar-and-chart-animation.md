# Kế hoạch triển khai: Góp ý Topbar 1.12.0 & animation load Chart.js

**Mục tiêu:** Sửa hai điểm góp ý Topbar từ bản v1.12.0 (avatar 32px trong `.at-topbar__action`, ô `.at-topbar__search` mở rộng trên desktop kèm `⌘K` căn phải) và bật animation xuất hiện 500ms `easeOutQuart` khi load Chart.js qua `AdtrueChart.create` / `createChart` (tắt tự động với `prefers-reduced-motion: reduce`).

**Spec:** [2026-12-08-topbar-and-chart-animation-design.md](../specs/2026-12-08-topbar-and-chart-animation-design.md)

## Danh sách công việc

- [x] **Bước 1:** Lưu spec và plan vào `docs/superpowers/`.
- [x] **Bước 2 (TDD):** Topbar avatar & ô tìm nhanh (`packages/css/src/components/topbar/topbar.css`, `packages/css/test/shell-topbar.test.ts`, `packages/css/test/browser/layout.spec.ts`).
- [x] **Bước 3 (TDD):** Animation load cho Chart.js (`packages/js/src/chart.ts`, `packages/css/test/browser/chart.spec.ts`, `packages/css/src/components/chart/meta.ts`, guides & docs Data visualization).
- [x] **Bước 4:** Chạy `pnpm build`, kiểm tra và cập nhật snapshot nếu cần cho `tests/visual/screens.spec.ts`, rồi chạy trọn bộ `pnpm check`.
