---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/lint": minor
"@adtrue/react": minor
---

Trả nợ state, đợt 1 (bước 2 của lộ trình, spec `2026-12-16-state-debt-design.md`). Nợ state giảm từ 124 mục (50 component) xuống 56 mục (26 component).

- **Sửa lỗi khung state:** state `empty` và `error` trỏ tới class đúng là `at-empty` (bước 1 ghi nhầm `at-empty-state`). Table và chart khai báo `empty`.
- **State đã có CSS nay được khai báo:** `disabled` cho icon-button, checkbox, radio, switch, slider, chip, range-slider, swatch, segmented, number-input, textarea, select; `invalid` cho tags-input, multi-select; `selected` cho pagination, command-palette.
- **Read-only cho họ ô nhập** (input, textarea, select, search, number-input, password-input, pin-input, tags-input, các date/time picker, combobox):
  - nền `--at-color-bg-readonly`, viền trong suốt, chữ vẫn đọc và chép được; `disabled` thắng `readonly`;
  - ẩn phần tương tác: nút tăng giảm, nút hiện mật khẩu, nút xoá tìm kiếm, ô gõ thẻ, nút mở lịch, mũi tên select; nút chép vẫn giữ;
  - select dùng `aria-readonly="true"` (select gốc không có `readonly`); `@adtrue/js` chặn phím và chuột.
- **@adtrue/js:** hàm `isLocked(el)`; picker, listbox (time-picker, combobox), number-input, tags-input, search không mở hay đổi giá trị khi ô bị khoá, kiểm tra lúc người dùng thao tác. pin-input và tags-input chép `readonly` sang ô con. Menu và command palette bỏ qua mục bị khoá khi bấm phím mũi tên; mục trong JSON của command palette nhận `"disabled": true`. Tabs nhận tab bị khoá (`aria-disabled`, không có `data-at-tab`).
- **Warning và success:** `data-validation="warning|success"` trên input, textarea, select cho viền màu trạng thái; thông báo đi kèm là `at-field__hint[data-validation]` với màu chữ `-light-text` (đạt 4.5:1).
- **Invalid và disabled** cho search, number-input, password-input, pin-input, tags-input, các picker, combobox, form-field, fieldset (`at-fieldset[aria-invalid="true"]` viền đỏ, `at-fieldset[disabled]` làm mờ legend).
- **Điều hướng:** mục bị khoá là `<a role="link" aria-disabled="true">` không có `href` (quick-filter dùng `disabled` của nút), mờ, con trỏ not-allowed, không hover. Menu có dấu tích `at-menu__check` cho `aria-checked="true"`. Topbar khai báo `selected` qua `at-topbar__current`.
- **Lint:** luật ARIA trong registry có thêm `forbids`; `AT-ARIA-01` báo lỗi khi mục điều hướng bị khoá vẫn còn `href`.
- **Thay đổi hiển thị:** các ô `readonly` đang có (ví dụ URL server, stream key) giờ có nền read-only thay cho nền trắng.
- **@adtrue/react:** `MultiSelect` nhận `invalid` và `aria-describedby` (đặt trên select gốc); `DateRangePicker` nhận `fieldProps` (`readOnly`, `disabled`, `aria-invalid`, `aria-describedby` cho cả hai ô). Các component khác nhận `readOnly`, `disabled`, `aria-invalid`, `data-validation`, `aria-disabled` qua props sẵn có.
