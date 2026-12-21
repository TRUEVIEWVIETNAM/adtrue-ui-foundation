---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/lint": minor
"@adtrue/react": minor
---

Bổ sung component và pattern, đợt 3c (bước 3 của lộ trình, spec `2026-12-17-components-3c-design.md`).

- Component mới: Splitter (`at-splitter`, kéo, bàn phím, thu gọn, nhớ kích thước); React có `Splitter`, `SplitterPane`.
- App shell có right panel (`at-shell__panel`, `data-panel`): nổi bên phải từ 768px, thành cột lưới từ 1280px, phủ màn hình trên điện thoại; React có `AppShellPanel`, `TopbarPanelToggle`, `AppShell defaultPanelOpen`. Màn demo trợ lý AI chuyển sang right panel.
- Table: dòng tổng (`tfoot.at-table__summary`), dòng mở rộng (`at-table__expand`, `at-table__detail`, sự kiện `at:expand`), đổi độ rộng cột (`at-table--resizable`) và nhớ cài đặt cột (`data-at-persist`, `[data-at-col-reset]`, sự kiện `at:columnschange`); React có `TableSummary`, `TableExpandCell`, `TableDetailRow`, `TableColumnsReset`, `Table resizable`, `DataTable persist / onExpand / onColumnsChange`, `TableColumnToggle required`.
- Checkbox bị tắt mà vẫn được chọn giờ hiện dấu tích (màu chữ phụ) thay vì trông như chưa chọn.
- Pattern mới: Dialogs (chọn đúng lớp phủ), Global header (thứ tự và giới hạn của topbar; phần "Topbar anatomy" chuyển từ Navigation sang đây).
- `@adtrue/js`: behavior `splitter`, `shellPanel`; tiện ích kéo dùng chung; table nhận thêm expand, resize, persist.
- `@adtrue/lint`: gợi ý sửa của AT-TOPBAR-01 trỏ sang `ui-patterns/global-header`.
