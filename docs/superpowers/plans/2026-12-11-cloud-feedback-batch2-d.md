# Góp ý AdTRUE Cloud đợt 2, nhóm D: biểu đồ và timeline

> Thực hiện native trong phiên (người dùng: "làm hết luôn"). Mỗi phần viết test trước; test trình duyệt ở `packages/css/test/browser/cloud-feedback-d.spec.ts`.

**Spec:** `docs/superpowers/specs/2026-12-11-cloud-feedback-batch2-design.md`, nhóm D (D1–D3).

## Ràng buộc chung
- Không gradient (kể cả vạch giờ và hoạ tiết): chỉ màu phẳng, `color-mix`, SVG data URI dùng làm `mask`.
- Khoảng cách bằng `--at-space-*`; selector bắt đầu bằng class của component.
- Đồ hoạ đạt 3:1 (WCAG 1.4.11) ở cả hai chế độ.
- Ví dụ HTML nào cũng có bản React `.tsx` cho cùng markup.

## Task
1. **D1 Heatmap và tiles** (`chart`).
   - Modifier `at-chart--heatmap`, `at-chart--tiles`; element `cells`, `cell`.
   - Heatmap: `div.at-chart__cells` là lưới `--at-chart-cols` cột (mặc định 24), có cột nhãn hàng và hàng nhãn giờ (`at-chart__axis`). `span.at-chart__cell[data-level="0..4"]`. Bậc màu: `color-mix(in srgb, var(--at-color-primary) X%, var(--at-color-surface))` với X = 6 / 25 / 50 / 75 / 100. Chú giải: `li.at-chart__legend-item[data-level]`.
   - Tiles: `div.at-chart__cells` tự xếp ô (`auto-fill`), ô là `a` / `button.at-chart__cell` mang `at-chart-status-*`, có `aria-label`, có viền focus.
   - Test: bậc 4 so với nền ≥ 3:1 và bậc 4 so với bậc 0 ≥ 3:1 ở cả sáng và tối; ô tile so với nền ≥ 3:1.
   - React: `Chart type="heatmap" | "tiles"` (không bọc `at-chart__canvas`), `ChartCells`, `ChartCell`, chú giải `{ level }`.
2. **D2 Schedule** (component mới `schedule`).
   - `div.at-schedule[data-ticks="1|3"]` > `div.at-schedule__scale` (nhãn giờ) + `div.at-schedule__lane` (`role="list"`, `aria-label`) > `span.at-schedule__label` + `div.at-schedule__track` > `div.at-schedule__block[role=listitem]` với `style="--at-start: 480; --at-end: 600"` (phút trong ngày) và `data-series="1..8"`.
   - Màu khối: `--at-color-chart-N`, chữ `--at-color-chart-N-on`.
   - Biến thể khối: `--pending` (hoạ tiết sọc: `::after` tô `--at-color-chart-N-on` qua `mask: var(--at-pattern-hatch)`), `--default` (viền nét đứt, nền surface), `--gap` (khoảng trống, viền nét đứt, chữ muted).
   - Vạch giờ: `::before` của track tô `--at-color-border` qua mask SVG một vạch, lặp theo `background-size` / `mask-size` `calc(100% / 24)` (1 giờ) hoặc `calc(100% / 8)` (3 giờ).
   - Token mới `--at-pattern-hatch` (kiểu `image`, SVG data URI percent-encode) trong `semantic.tokens.json`.
   - Màn hẹp: `at-schedule` cuộn ngang, nội dung tối thiểu 720px.
   - React `Schedule`, `ScheduleLane`, `ScheduleBlock`.
3. **D3 Pattern "Operations dashboard".** `tools/ai-gen/templates/patterns/operations-dashboard.md` (sinh `ai/ui-patterns/operations-dashboard.md`), pattern dashboard ghi rõ phạm vi và trỏ sang.

## Quyết định (ruling)
- D1: lưới ô của heatmap là `aria-hidden="true"`, mỗi ô có `title` cho chuột; trình đọc màn hình đọc bảng `at-sr-only`. Spec ghi "mỗi ô có aria-label", nhưng 168 ô đọc lần lượt vô dụng và trùng với bảng. Ô của tiles vẫn có `aria-label` vì chúng là link / nút.
- D1: "bậc đậm nhất / nhạt nhất đạt 3:1" hiểu là bậc 4 so với nền và bậc 4 so với bậc 0 đều ≥ 3:1. Các bậc giữa không thể cùng đạt 3:1 với nhau; bảng thay thế bù phần đó.
