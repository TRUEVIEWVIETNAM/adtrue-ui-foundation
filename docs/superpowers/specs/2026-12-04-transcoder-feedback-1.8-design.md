# 1.8.0: góp ý Transcoder về 1.7.0, biểu đồ hiện đại

| Mục | Giá trị |
|---|---|
| Trạng thái | Đã duyệt (2026-12-04) |
| Nguồn | `dooh-transcoder/docs/reports/2026-12-04-adtrue-ui-1.7.0-feedback.md` |
| Phát hành | 1.8.0 (minor: có class, helper và bảng màu mới) |

## Vì sao

Transcoder đã chuyển hẳn sang AdTRUE UI 1.7.0 và đang phải tự vá 4 chỗ thuộc về foundation: bảng trong thẻ bị viền đôi, biểu đồ trông cũ so với mẫu trong docs, không có màu trạng thái cho biểu đồ, `hidden` không ẩn được component. Mục tiêu là sửa ở foundation để Transcoder bỏ được các phần vá đó. Nhân dịp này, biểu đồ cũng được làm cho hiện đại hơn (bảng màu mới, ví dụ chạy thật trong docs).

## Mục tiêu

1. **Bảng trong thẻ flush không còn viền đôi.**
   - Khi `.at-table` nằm trong `.at-card--flush` (trực tiếp, trong `at-card__body` hoặc trong `at-table-wrap`), bảng không có viền ngoài, không bo góc. Góc bo của `th` đầu / cuối cũng về 0.
   - Thẻ (đã có `overflow: hidden`) lo phần bo góc.
   - `components/card.md` và `components/table.md` có ví dụ "bảng trong thẻ".
2. **Theme biểu đồ có kiểu dáng, không chỉ có màu.** Đặt trong `Chart.defaults`, nên cấu hình của dự án vẫn ghi đè được. Giá trị lấy theo mockup đã duyệt:
   - Cột: `borderRadius` theo `--at-radius-sm` (4px), `borderSkipped: "start"`, `maxBarThickness` 28, `categoryPercentage` 0.7, `barPercentage` 0.85.
   - Trục: tắt lưới trục x; lưới trục y nhạt hơn màu viền; `border.display: false`; tick có padding, trục y tối đa khoảng 5 vạch.
   - Tooltip: nền surface, viền 1px, `cornerRadius` theo `--at-radius-md`, padding 8 / 12, `usePointStyle`, `boxPadding` 4.
   - Đường: `borderWidth` 2, `pointRadius` 0, `pointHoverRadius` 4 có vòng màu surface, `tension` khoảng 0.35; line mặc định `interaction: { mode: "index", intersect: false }`.
   - Donut: viền 2px màu surface giữa các phần, `cutout` khoảng 68%.
   - Vùng (area): dataset có `fill` mà dự án không đặt `backgroundColor` thì nền là màu chuỗi ở độ mờ khoảng 16%. Màu rgba được tính trong JS, không dùng `color-mix` trên canvas.
3. **Màu trạng thái cho biểu đồ.**
   - CSS: `at-chart-status-success / warning / danger / info`, đặt `--series-color` từ `--at-color-<status>-filled`.
   - React: mỗi mục của `legend` nhận `series: 1–8` hoặc `status: "success" | "warning" | "danger" | "info"`.
   - JS (`AdtrueChart` và `@adtrue/js/chart`):
     - `color(name)`: `name` là `1–8` hoặc tên trạng thái; trả về màu đã tính theo theme hiện tại.
     - `series(n)`: trả về màu chuỗi thứ n.
     - `alpha(color, a)`: làm nhạt một màu.
   - Dataset nhận `atColor: 1–8 | "success" | …`. Theme tô theo giá trị này và tô lại khi đổi sáng / tối. (Đây là quyết định của tôi: nếu chỉ có helper, màu lấy một lần sẽ không đổi theo theme.)
4. **`hidden` luôn ẩn được.**
   - Thêm `[hidden] { display: none !important; }` vào `base.css` (file luôn được nạp), không đặt vào `reset.css` (tuỳ chọn).
   - Ghi vào `ai/rules.md`: thuộc tính `hidden` ẩn được mọi component.
   - Các quy tắc `[hidden]` riêng lẻ hiện có (bảng, bulk bar) có thể bỏ.
5. **Trục thời gian dùng được** (đã chọn phương án A).
   - Kèm một date adapter nhỏ tự viết, dựa trên `Intl.DateTimeFormat` và `Date` gốc, theo giờ địa phương, định dạng `vi-VN`.
   - `parse` nhận số (epoch ms), `Date` hoặc chuỗi ISO. `add` / `diff` / `startOf` / `endOf` hỗ trợ đủ các đơn vị của Chart.js (millisecond → year, kể cả `isoWeek`).
   - `formats()` trả về tên đơn vị; `format(time, fmt)` ánh xạ tên đó sang tuỳ chọn `Intl`. Không hỗ trợ chuỗi định dạng kiểu date-fns.
   - `adtrue-chart.js` cài adapter này tự động. `@adtrue/js/chart` xuất `adtrueDateAdapter` và `applyAdtrueTheme` chỉ cài khi Chart.js chưa có adapter thật.
6. **Bảng màu biểu đồ B (tươi, vẫn đạt 3:1).** Thay `--at-color-chart-1…8`:

   | # | Sáng | Tối |
   |---|---|---|
   | 1 | `#5b3cc4` | `#a48bff` |
   | 2 | `#3b82f6` | `#60a5fa` |
   | 3 | `#0891b2` | `#22d3ee` |
   | 4 | `#059669` | `#34d399` |
   | 5 | `#d97706` | `#fbbf24` |
   | 6 | `#e11d48` | `#fb7185` |
   | 7 | `#c026d3` | `#e879f9` |
   | 8 | `#64748b` | `#94a3b8` |

   Trên nền trắng, mọi màu ở chế độ sáng đạt từ 3.2:1 trở lên. Ở chế độ tối, trên surface `#18181b`, đều trên 6:1. Không cần thêm ngoại lệ WCAG.
7. **Docs có ví dụ biểu đồ thật.**
   - Trang component Chart có bộ ví dụ Chart.js chạy thật qua `adtrue-chart.js` của chính docs (không tải từ CDN), đổi theo sáng / tối, gồm:
     - cột 1 chuỗi;
     - cột chồng theo trạng thái;
     - đường + vùng trên trục thời gian;
     - donut;
     - cột nhóm 8 chuỗi.
   - Mẫu SVG giữ lại làm dạng không cần JS.
   - `ai/components/chart.md` và guide Data visualization (vi / en) mô tả các phần mới: kiểu dáng mặc định, `atColor`, `color()` / `series()` / `alpha()`, trục thời gian.

## Không làm

- Wrapper React cho Chart.js.
- Hỗ trợ chuỗi định dạng ngày kiểu date-fns / moment.
- Đổi màu trạng thái chung (`--at-color-*-filled`).

## Ràng buộc

- Không tải tài nguyên ngoài lúc chạy, kể cả trong docs.
- Test WCAG hiện có phải xanh với bảng màu mới (3:1 cho đồ hoạ).
- Kiểu dáng mặc định không được ghi đè option mà dự án đã đặt. Màu chỉ tô khi dự án chưa đặt (giữ cách `themed` đang làm).
- TDD; `pnpm check` xanh.

## Các phương án đã cân nhắc

- **Trục thời gian:**
  - A (đã chọn): adapter `Intl` tự viết, dùng được `type: "time"`, khoảng 1–2 KB.
  - B: chỉ hướng dẫn dùng trục `linear` với epoch ms. Không tốn mã, nhưng mỗi dự án lại tự vá.
  - Gói date-fns + adapter thì bị loại vì quá nặng so với nhu cầu.
- **Bảng màu:**
  - A: giữ bảng hiện tại, đậm.
  - B (đã chọn): tông 500–600, đạt 3:1.
  - C: sắc độ 6 của Mantine, tươi nhất nhưng 4 màu dưới 3:1, phải nới quy tắc WCAG.
- **Chỗ đặt `[hidden]`:** `reset.css` bị loại vì file đó là tuỳ chọn; trang không dùng reset sẽ vẫn gặp lỗi.

## Để lại cho người làm

- Selector cụ thể cho mục 1 (bao các trường hợp bảng trực tiếp, trong body, trong wrap; chế độ stack trên điện thoại).
- Kiểm tra lại các ví dụ SVG, legend và ảnh chụp docs sau khi đổi bảng màu.
- Cách test adapter ngày (unit test `add` / `diff` / `startOf` qua ranh giới tháng, năm và giờ mùa hè không cần, vì Việt Nam không có DST, nhưng vẫn nên test với múi giờ khác).
- Changeset cho 1.8.0.
