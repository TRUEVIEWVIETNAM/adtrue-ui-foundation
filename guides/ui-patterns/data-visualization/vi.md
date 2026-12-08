## Mục đích

Màn hình AdTRUE đầy số liệu: lượt phát, màn hình online, ngân sách, độ phủ. Chỉ nên thêm hình khi nó cho thấy điều mà con số đơn thuần che mất, như xu hướng, so sánh hay tỷ trọng. Nếu không, một con số viết ra hoặc một bảng đọc nhanh hơn, dễ sao chép hơn và mặc nhiên dễ tiếp cận.

| Câu hỏi của người dùng | Dùng | Component |
|---|---|---|
| "Bây giờ là bao nhiêu?" (3 đến 5 số chính) | Số viết ra kèm mức thay đổi | Stat strip (`at-stats`) |
| "Đã đi được bao xa / đã dùng bao nhiêu?" (một tỷ lệ có giới hạn) | Ring progress, ghi phần trăm bên trong | `at-ring-progress` |
| "Thay đổi theo thời gian thế nào?", "Cái nào lớn hơn?" | Biểu đồ, kèm số liệu | `at-chart` |
| "Giá trị chính xác của từng mục là gì?" | Bảng | `at-table` |
| Một con số | Viết con số ra | Chữ, hoặc một stat |

<!-- example: ring-progress -->

## Cấu tạo

`at-chart` là một card gồm:

- `at-chart__header`: tiêu đề (`at-chart__title`, h2 hoặc h3 nói rõ đo cái gì) và khoảng thời gian hay đơn vị (`at-chart__meta`, ví dụ "30/11/2026 – 04/12/2026");
- `at-chart__canvas`: phần hình, có `role="img"` và `aria-label` nói kết luận chính;
- `at-chart__legend`: mỗi series một mục, có ô màu và tên;
- số liệu: bảng dữ liệu dưới biểu đồ (ở đây nằm sau "Xem bảng số liệu") hoặc ngay cạnh trong trang.

Màu series lấy từ `at-chart-series-1` tới `at-chart-series-8`, các class này đọc token `--at-color-chart-1` tới `--at-color-chart-8`; thư viện vẽ biểu đồ lấy màu từ biến `--series-color` do các class đó đặt. Biểu đồ vẽ trên trình duyệt thì dùng `adtrue-chart.js` đi kèm AdTRUE UI: Chart.js đã gắn sẵn các màu này, font AdTRUE và số định dạng vi-VN, tự đổi màu khi chuyển sáng / tối (`AdtrueChart.create(canvas, config)`; dự án có bundler dùng `@adtrue/js/chart`). Kiểu dáng và hiệu ứng xuất hiện 500ms khi tải (tự tắt khi bật `prefers-reduced-motion` hoặc đặt `options: { animation: false }`) đã có sẵn: cột bo góc có khe, không lưới dọc, đường mảnh không chấm, tooltip bo góc. Dữ liệu là trạng thái (Xong / Cảnh báo / Lỗi) thì tô bằng `atColor: "success" | "warning" | "danger" | "info"` trên dataset và `at-chart-status-success`, `at-chart-status-warning`, `at-chart-status-danger`, `at-chart-status-info` trong chú thích, không dùng màu series. Trục thời gian dùng `scales: { x: { type: "time" } }` với dữ liệu `{ x: epoch ms, y }`, không cần thư viện ngày; vùng tô dưới đường dùng `fill: "origin"`. Cần màu trong code khác thì dùng `AdtrueChart.color("danger")`, `AdtrueChart.series(n)` và `AdtrueChart.alpha(màu, 0.16)`. Không nạp thư viện biểu đồ khác.

## Quy tắc

- **Ưu tiên con số hoặc bảng khi không có gì để so sánh.** Biểu đồ của một giá trị chỉ thêm mực và bớt độ chính xác.
- **Luôn kèm số liệu.** Tóm tắt trong `aria-label` cộng bảng hoặc giá trị viết ra phục vụ trình đọc màn hình, người cần giá trị chính xác, và người muốn sao chép.
- **Lấy màu series từ token biểu đồ, theo thứ tự.** `at-chart-series-1`, `-2`, … đã được kiểm tương phản ở cả giao diện sáng và tối, và nhất quán giữa các màn hình; màu tự chọn thì không.
- **Không bao giờ chỉ dùng màu để mang nghĩa.** Ghi tên mọi series trong chú thích hoặc cạnh đường, và viết trạng thái cạnh mọi chấm, vì cứ khoảng mười hai nam giới thì có một người không phân biệt được đỏ và xanh lá.
- **Màu trạng thái chỉ dùng cho trạng thái.** Xanh lá, vàng cam và đỏ nghĩa là tốt, cảnh báo và xấu; dùng chúng làm màu series thường khiến một series bình thường trông như báo động.
- **Định dạng số theo kiểu Việt Nam.** Hàng nghìn bằng dấu chấm (1.234.567), thập phân bằng dấu phẩy (4,2%), tiền là 45.600.000 ₫, ngày là dd/mm/yyyy, để giá trị khớp với phần còn lại của sản phẩm và không bị đọc nhầm.

## Nên và không nên

Vài con số chính: giá trị viết ra, tổng bên cạnh, mức thay đổi bằng chữ.

<!-- example: stat-strip -->

Biểu đồ có kết luận trong `aria-label`, chú thích có tên, và số liệu chính xác trong bảng.

<!-- example: chart-with-table -->

Canvas biểu đồ không có `role` hay tóm tắt: trình đọc màn hình bỏ qua hoàn toàn.

<!-- example: chart-no-summary -->

Chấm màu không có chữ: người không thấy được màu, và trình đọc màn hình, không nhận được gì.

<!-- example: colour-only -->

Biểu đồ cho một con số: không có gì để so, và giá trị khó đọc hơn "45.120".

<!-- example: chart-for-one-number -->

## Trợ năng

- Canvas có `role="img"` và `aria-label` nói kết luận ("cao nhất thứ Năm 9.000 lượt"), không phải "biểu đồ"; SVG bên trong là `aria-hidden`.
- Cung cấp dữ liệu dạng bảng (hiện rõ, nằm sau `<details>`, hoặc ẩn trực quan bằng `at-sr-only`) mỗi khi giá trị chính xác quan trọng.
- Stat strip là `<dl>`: nhãn là `<dt>`, giá trị và mức thay đổi là `<dd>`. Viết chiều thay đổi bằng chữ ("+3 so với hôm qua"), không chỉ bằng màu hay mũi tên.
- Ring progress dùng `role="progressbar"` với `aria-valuenow`, `aria-valuemin`, `aria-valuemax` và tên, và ghi phần trăm bằng chữ.
- Chữ trong và quanh biểu đồ đạt 4.5:1; cột và đường đạt 3:1 so với nền. Token biểu đồ đã đạt điều này ở cả hai giao diện.

## Mở rộng

- **Biểu đồ đường hoặc vùng.** Vẽ vào `at-chart__canvas` với cùng các class series; với đường, lấy màu nét từ màu series. Khi có hơn hai series, ghi nhãn trực tiếp ở điểm cuối mỗi đường để người dùng không phải nhìn qua lại chú thích.
- **Hơn tám series.** Không thêm màu: gộp các series nhỏ nhất thành "Khác", hoặc tách thành nhiều biểu đồ nhỏ cùng trục.
- **So với kế hoạch hoặc mục tiêu.** Hiện mục tiêu thành series riêng tên "Kế hoạch", hoặc ghi giá trị trong `at-chart__meta`; không vẽ nó bằng màu trạng thái.
- **Sparkline trong bảng hoặc stat.** Để nó chỉ là trang trí (`aria-hidden`) cạnh con số viết ra; con số mang ý nghĩa.
- **Chưa có dữ liệu.** Dùng `at-chart__empty` trong card biểu đồ, giữ tiêu đề; xem [Empty states](/ui-patterns/empty-states/).
- **Đang tải.** Giữ card và header; hiện skeleton ở vùng canvas, không bao giờ hiện trục trống.
- Không tự chế class màu biểu đồ, gradient, hiệu ứng 3D hay biểu đồ tròn nhiều lát: tám token series, hình phẳng và một bảng đã đủ cho báo cáo của AdTRUE.
