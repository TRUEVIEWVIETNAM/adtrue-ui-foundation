---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/lint": minor
"@adtrue/react": minor
---

Bổ sung component, đợt 3e, đợt cuối của bước 3 (spec `2026-12-18-components-3e-design.md`).

- Component mới:
  - Color picker (`at-color-picker`): ô màu gốc của trình duyệt kèm ô mã hex, hàng màu gợi ý (`at-color-picker__preset`, `aria-pressed`), dòng tương phản khi đặt `data-at-contrast-with`, cỡ `--sm` / `--lg`; không có JS vẫn là `input type="color"`. React có `ColorPicker`.
  - Mentions (`at-mentions`): textarea gõ @ để nhắc đồng nghiệp, danh sách người lấy từ `datalist.at-mentions__people` (`data-id`, dòng phụ từ `label`), id người được nhắc gửi kèm trong `mentions[]`, sự kiện `at:search` để tải người theo chữ gõ, `aria-busy` khi đang tải; trong dialog, Esc đầu tiên chỉ đóng danh sách. React có `Mentions`.
- `@adtrue/js`: behavior `colorPicker`, `mentions`; `@adtrue/js/lib` thêm `normalizeHex`, `contrastRatio`, `formatRatio`. Helper listbox dùng chung có thêm dòng phụ, dòng "không tìm thấy", chọn bằng Tab.
- `@adtrue/lint`: AT-ARIA-01 kiểm thêm Color picker (ô màu cần nhãn, `data-at-contrast-with` cần dòng tương phản) và Mentions (cần textarea, datalist và `data-id` cho từng người).
- Swatch trỏ sang Color picker khi cần màu tự do.
- Bảng đối chiếu Carbon và Ant: Tour bỏ (có lý do); bước 3 đã xong, mọi dòng là "Đã có" hoặc "Bỏ".
- Guide Forms thêm quy tắc chọn màu và nhắc tên.
