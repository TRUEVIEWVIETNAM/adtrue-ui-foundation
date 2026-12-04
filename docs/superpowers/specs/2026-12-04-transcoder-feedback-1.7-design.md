# 1.7.0: góp ý từ Transcoder

| Mục | Giá trị |
|---|---|
| Trạng thái | Đã duyệt (2026-12-04) |
| Nguồn | `dooh-transcoder/docs/reports/2026-12-04-adtrue-ui-foundation-feedback.md` |
| Phát hành | 1.7.0 (minor) |
| Sau đó | Recipe Node render phía server (góp ý #2) ở bản sau |

## Vì sao

Transcoder (Node 22 / TypeScript, không có bước build, HTML sinh bằng template string trong `.ts`) đang chuyển từ Tabler sang AdTRUE UI 1.6.0. Có ba chỗ vướng:
- Checker không đọc `.ts`, nên không áp được tiêu chí "Done = 0 lỗi".
- Luật về tài nguyên bên ngoài không rõ.
- Biểu đồ chưa có thư viện chung.

Thêm vào đó: dialog không biết nút nào đã mở nó, zip nặng, và bản phát hành không có checksum.

## Thiết kế

1. **Checker đọc `.ts` / `.js` / `.mjs` / `.cjs` / `.mts` / `.cts`.**
   - Chỉ quét template literal (chuỗi giữa hai backtick) có chứa thẻ HTML (`<tên-thẻ`).
   - `${…}` được thay bằng khoảng trắng cùng độ dài, để dòng / cột báo ra trỏ đúng vào file gốc.
   - Chuỗi đã thay được quét bằng các luật markup sẵn có (`scanMarkup`), kể cả `--migrate` (AT-MIGRATE-01/02).
   - Comment và chuỗi thường (`"…"`, `'…'`) không bị quét.
   - `.jsx` / `.tsx` giữ cách quét cũ.
2. **"Dùng thứ AdTRUE UI có" (AT-FONT-01 mở rộng).**
   - Tiêu đề: "Use what AdTRUE UI ships; load from outside only what it does not have".
   - Checker báo `<link href>`, `<script src>`, `@import` hay `src:` trong `@font-face` trỏ tới font ngoài (Google Fonts, file font trên máy chủ ngoài), bộ icon khác (Font Awesome, Material Icons / Symbols, Bootstrap Icons, Tabler Icons trên CDN), framework giao diện (Bootstrap, Tabler) và thư viện UI trùng `adtrue.js` (Bootstrap JS, Popper, Tippy, Flatpickr, Select2, Tom Select, Choices.js) cùng `chart.js` (từ 1.7.0 đi kèm trong AdTRUE UI). Mỗi lỗi gợi ý thứ tương ứng của AdTRUE UI.
   - Script ngoài khác (hls.js, bản đồ, trình phát…) không bị báo: dự án tự quyết.
   - Phần lý do bỏ câu ngụ ý mọi trang phải chạy dưới CSP `'self'`. Docs thêm lưu ý: dự án đặt CSP chặt thì phải tự cho phép nguồn ngoài.
3. **Dialog:** sự kiện `at:openchange` khi mở có `detail.trigger` là phần tử đã mở dialog (nút có `data-at-dialog-open`), hoặc `null` khi mở bằng code. Docs component Dialog có ví dụ điền tên bản ghi và `action` của form.
4. **Gói phát hành:**
   - Thêm `adtrue-ui-runtime-<ver>.zip`, chỉ gồm phần chạy: CSS kèm bản nén, `adtrue.js` kèm bản nén, `adtrue-chart.js`, `components/`, `fonts/`, `icons/`, `brand/`, `VERSION`, `LICENSE.txt`, `manifest.json` riêng.
   - Thêm `SHA256SUMS`: dòng `<sha256>  <tên file>` cho mọi file zip / tgz của bản phát hành, theo định dạng của `sha256sum`.
   - Trang Download có link tới cả hai file.
5. **Chart.js đi kèm.**
   - `adtrue-chart.js` (IIFE, global `AdtrueChart`) gồm Chart.js 4 (MIT, license đi kèm trong `adtrue-chart.LICENSE.txt`) và phần nối theme:
     - màu chuỗi lấy theo thứ tự từ `--at-color-chart-1…8`;
     - chữ, lưới, viền, nền tooltip lấy từ token;
     - font Inter, cỡ chữ token;
     - số định dạng `vi-VN`.
   - `AdtrueChart.create(canvas, config)` trả về chart. Khi `prefers-color-scheme` hoặc `data-theme` trên `<html>` đổi, màu tự cập nhật.
   - Có bản nén `.gz` / `.br`, trong zip, `@adtrue/ui` và zip runtime.
   - `@adtrue/js` có `./chart` (ESM) xuất `applyAdtrueTheme(Chart)` và `createChart(Chart, canvas, config)`; `chart.js` là peer dependency tuỳ chọn.
   - Trang component Chart có ví dụ tương tác (cần JS). `ai/components/chart.md` và guide Data visualization bỏ "a chart library (M4)", hướng dẫn `adtrue-chart.js`.

## Ngoài phạm vi

- Recipe Node render phía server (#2): bản sau.
- Lệnh `adtrue-ui icons` (#5): không làm; recipe Node sẽ chỉ cách phục vụ SVG từ `@tabler/icons`.
- Wrapper React cho Chart.js.

## Để lại cho người làm

- Danh sách mẫu URL cho luật (2) và cách viết gợi ý.
- Theo dõi đổi theme: `matchMedia` cùng `MutationObserver` trên `data-theme`.
