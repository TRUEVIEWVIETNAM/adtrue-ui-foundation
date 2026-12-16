---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/lint": minor
"@adtrue/react": minor
---

Trả nợ state, đợt 2 (bước 2 của lộ trình, spec `2026-12-16-state-debt-design.md`). Nợ state giảm từ 56 mục (26 component) xuống 26 mục (10 component). Phần còn lại là state dữ liệu (empty, skeleton, error) của đợt 3.

- **Read-only và invalid cho control chọn** (checkbox, switch, chip, checkbox-card, radio, radio-card, segmented, slider, range-slider; swatch chỉ có read-only). Read-only giữ nguyên lựa chọn, phần tô dùng nền read-only, dấu tích hoặc núm giữ màu primary, không hover, không mờ như disabled. Invalid có viền danger, thông báo nằm trong `at-field__error`.
- **Chỗ đặt `aria-readonly`:** trên input với checkbox, switch, chip checkbox, checkbox-card, slider, range-slider. Với radio, radio-card, segmented, swatch và chip radio thì đặt trên nhóm, và nhóm phải có `role="radiogroup"`, vì ARIA không cho `aria-readonly` trên radio hay trên `fieldset` thường.
- **Luật lint mới:** báo lỗi khi `aria-readonly` nằm trên radio (radio, radio-card, segmented, swatch), và khi nhóm radio chỉ đọc thiếu `role`.
- **`@adtrue/js` chặn thay đổi trên control chỉ đọc:** click (cả click vào nhãn), phím Space, phím mũi tên, Home/End, PageUp/PageDown, kéo núm slider. Tab vẫn đi qua control. Hàm mới `lockedBy(el)` cho biết phần tử nào đang khoá control (chính nó hoặc nhóm radio). Không có JS thì control chỉ đọc vẫn đổi được trên màn hình: server phải bỏ qua giá trị gửi lên, hoặc hiển thị giá trị bằng chữ.
- **Multi-select:** `disabled` hoặc `aria-readonly="true"` đặt trên select gốc. JS chép trạng thái sang ô gõ, chặn mở danh sách, chặn thêm và gỡ tag. Khi chỉ đọc thì nút gỡ tag bị ẩn; khi disabled thì nút đó bị khoá.
- **File-upload:** disabled (vùng thả mờ, không nhận file kéo vào), invalid (viền danger quanh vùng thả), loading cho từng dòng file (`aria-busy` trên `at-upload__file`: spinner thay chỗ nút xoá). Không có read-only: được miễn, vì ô chọn file không có chế độ này. File đã có thì hiển thị bằng danh sách thường.
- **Loading (`aria-busy="true"`):** icon-button (spinner thay icon, không bấm lại được), search (spinner thay nút xoá), combobox, multi-select, tags-input (spinner ở cuối ô). Khi người dùng bật giảm chuyển động, spinner quay chậm lại.
- **React:**
  - `readOnly`, `invalid` cho `Checkbox`, `Switch`, `Chip`, `CheckboxCard`, `Slider`, `RangeSlider`;
  - `readOnly`, `invalid` cho `RadioGroup`, `RadioCardGroup`, `ChipGroup`, `SegmentedControl`, và `readOnly` cho `SwatchPicker`; với nhóm, `readOnly` tự thêm `role="radiogroup"`;
  - `invalid` cho `CheckboxCardGroup` và `RadioCard`;
  - `disabled`, `readOnly`, `loading` cho `MultiSelect`;
  - `disabled`, `required`, `invalid`, `aria-describedby` cho `FileUpload`;
  - `loading` cho `IconButton`, `Search`, `Combobox`, `TagsInput`.
