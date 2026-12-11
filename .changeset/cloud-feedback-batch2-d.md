---
"@adtrue/tokens": minor
"@adtrue/css": minor
"@adtrue/react": minor
---

Góp ý AdTRUE Cloud đợt 2, nhóm D:

- Chart: `at-chart--heatmap` (lưới `at-chart__cells` / `at-chart__cell[data-level="0..4"]`, bậc màu primary, bảng `at-sr-only` thay cho lưới) và `at-chart--tiles` (ô trạng thái là link / nút có `aria-label`). React: `Chart type`, `ChartCells`, `ChartCell`, chú giải `{ level }`.
- Component mới `schedule`: lịch phát 24 giờ theo làn, khối đặt theo phút (`--at-start` / `--at-end`), màu chart-N, biến thể `--pending` (sọc), `--default`, `--gap`, vạch giờ `data-ticks="1|3"`. React `Schedule`, `ScheduleLane`, `ScheduleBlock`.
- Token mới `--at-pattern-hatch` (kiểu `image`): hoạ tiết sọc dùng làm `mask`.
- Pattern AI mới `operations-dashboard`.
