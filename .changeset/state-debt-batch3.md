---
"@adtrue/css": minor
"@adtrue/lint": minor
"@adtrue/react": minor
---

Trả nợ state, đợt 3 (bước 2 của lộ trình, spec `2026-12-16-state-debt-design.md`). Nợ state giảm từ 26 mục (10 component) xuống 0: **danh sách nợ đã rỗng**, mọi component đều có đủ state bắt buộc của nhóm mình.

- **State dữ liệu (rỗng, đang tải, lỗi tải)** cho table, chart, metric, stat-strip, schedule, list, tree, timeline, description-list. Các state ghép từ component có sẵn: `at-empty`, `at-skeleton` (vùng dữ liệu có `aria-busy="true"`), và `at-alert--danger` có nút "Thử lại" trong `at-alert__body`. Chỗ đặt theo hình dạng component:
  - bảng giữ dòng tiêu đề cột, trạng thái nằm trong ô `at-table__empty` gộp cột;
  - chart, metric, schedule giữ khung và tiêu đề, thay phần thân;
  - stat-strip và description-list giữ nhãn khi đang tải, chỉ phần giá trị là skeleton;
  - list, tree, timeline: trạng thái thay chỗ cả danh sách.
- **Skeleton không làm giật bố cục:** dòng skeleton của bảng và stat-strip cao bằng dòng có chữ (lệch tối đa 4px, có test).
- **`at-alert`:** nút đặt trong `at-alert__body` có khoảng cách phía trên.
- **`at-media` dùng `data-state="processing"` hoặc `data-state="error"`.** `at-media--processing` và `at-media--error` không còn khuyên dùng từ 1.22.0 nhưng vẫn chạy. React `MediaThumb` giữ prop `status` và nay render `data-state`.
- **Luật lint mới `AT-DEPRECATED-01` (cảnh báo):** báo mọi modifier được đánh dấu deprecated trong registry, kèm cách thay. `at-tabs--pills` vẫn do `AT-TABS-01` báo.
