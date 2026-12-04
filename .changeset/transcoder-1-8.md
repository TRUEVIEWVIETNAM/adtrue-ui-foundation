---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/tokens": minor
"@adtrue/icons": minor
"@adtrue/react": minor
"@adtrue/lint": minor
---

Góp ý Transcoder về 1.7.0: thuộc tính `hidden` luôn ẩn được component; bảng trong `at-card--flush` không còn viền đôi; bảng màu biểu đồ mới (tươi hơn, vẫn đạt 3:1); `at-chart-status-*` và legend React theo trạng thái; `AdtrueChart.color()` / `series()` / `alpha()` và `atColor` trên dataset; theme Chart.js có kiểu dáng sẵn (cột bo góc có khe, không lưới dọc, đường không chấm, donut mỗi lát một màu, tooltip bo góc và hiện nhanh theo cả cột), vẽ đúng màu ngay khung đầu và khi đổi sáng / tối; trục thời gian `type: "time"` chạy không cần thư viện ngày; trang Chart trong docs có 5 ví dụ Chart.js chạy thật.

Tin nhắn trợ lý gọn kiểu Claude Code: mỗi bước `at-tool-call` là một dòng chữ trơn (icon trạng thái, tên dễ đọc `at-tool-call__title` mới, tên công cụ, thời gian, mũi tên mở rộng), không còn hộp viền; markup cũ vẫn hiện đúng. Chân tin nhắn trợ lý gộp thành một hàng (giờ bên trái, nút bên phải), avatar màu thương hiệu. `at-prose` giữ dấu đầu dòng cả khi trang có CSS reset kiểu Tailwind. File card có ô icon nền nhạt và nút tải về gọn (`compact` trong React).
