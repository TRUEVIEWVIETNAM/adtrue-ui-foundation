---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/lint": minor
"@adtrue/react": minor
---

Bổ sung component, đợt 3d (bước 3 của lộ trình, spec `2026-12-18-components-3d-design.md`).

- Component mới:
  - Event calendar (`at-event-calendar`): lịch tháng bắt đầu thứ Hai, tối đa 3 sự kiện mỗi ngày kèm "+N sự kiện", dưới 600px thành danh sách theo ngày; React có `EventCalendar`.
  - Image preview (`at-image-preview`): thumbnail là link tới ảnh gốc có `data-at-preview`, dialog nền tối dùng chung, phím ← → Home End, báo lỗi tải ảnh; React có `ImagePreview` (mở từ code) và `MediaPreviewFrame` (khung thumbnail mở xem ảnh); `MediaFrame` nhận `href` thành link thường.
  - AI label (`at-ai-label`): nhãn "AI" mở phần giải thích, ô form `at-field--ai`; React có `AILabel`, `FormField ai`.
  - Back to top (`at-back-to-top`): hiện khi đã cuộn quá hai màn hình; React có `BackToTop`.
- Table thêm `at-table--choice` (Structured list: chọn một dòng bằng radio, bấm đâu trên dòng cũng chọn); React có `Table choice`, `TableChoiceCell`.
- Contained list: `at-list` đặt ngay trong `at-card--flush` tự cuộn theo `--at-list-max-height` dưới tiêu đề thẻ.
- Icon mới `arrow-up`.
- `@adtrue/js`: behavior `backToTop`, `imagePreview`.
- `@adtrue/lint`: luật `AT-AI-01` (nhãn AI phải gọi tên là nội dung do AI và có giải thích); AT-ARIA-01 kiểm thêm lưới Event calendar, Back to top, AI label và Image preview.
- Bảng đối chiếu Carbon và Ant: Carousel và FloatButton bỏ (có lý do); ColorPicker, Mentions, Tour dời sang đợt 3e.
- Guides: Data tables thêm bảng chọn cách hiện dữ liệu theo thời gian, Structured list và Contained list; Overflow content thêm Back to top; Content thêm mục nội dung do AI tạo.
