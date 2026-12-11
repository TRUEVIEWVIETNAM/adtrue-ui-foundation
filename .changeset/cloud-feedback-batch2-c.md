---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/react": minor
"@adtrue/icons": minor
"@adtrue/lint": patch
---

Góp ý AdTRUE Cloud đợt 2 (nhóm C): component mở rộng.

- **Sidebar nhiều cấp:** `details.at-sidebar__group` với `summary.at-sidebar__item`, `ul.at-sidebar__sub`, `a.at-sidebar__subitem` và `at-sidebar__chevron`. Server in `open` trên nhóm chứa trang hiện tại. Khi thu gọn (rail), hover / focus mở flyout bên phải, Esc đóng và trả focus. React `SidebarGroup`, `SidebarSubitem`.
- **Media:** `video.at-media__image` dùng được trong khung, `at-media--audio` cho `<audio>`; lớp trạng thái `at-media__status` với `at-media--processing` (spinner) và `at-media--error`. `video` / `audio` cần `aria-label` thay `alt` (AT-ARIA-01). Spinner `aria-hidden="true"` trong vùng đã có `role="status"` không còn bị báo thiếu `role`. React `MediaVideo`, `MediaAudio`, `MediaStatus`, `MediaThumb status` / `shape="audio"`.
- **Combobox một giá trị:** `select.at-combobox__native` (có `optgroup`) thành ô gõ có danh sách; gửi `value` của select; tìm bỏ dấu theo chữ và tên nhóm; tối đa 100 dòng, dòng cuối "Gõ thêm để thu hẹp" (`data-at-more-label`). `id` của select chuyển sang ô gõ (select giữ `<id>-native`) để `<label for>` gắn vào ô gõ. React `Combobox` nhận `options` dạng `{ value, label, group? }`.
- **Timepicker có giây:** `data-seconds` (`HH:mm:ss`), danh sách vẫn theo phút; giờ gõ tay được chuẩn hoá khi rời ô (`8:5` → `08:05`) và báo `at:change`. React prop `seconds`.
- **Tree:** `at-tree__check` với `data-at-tree-check` (tick cả nhánh, `indeterminate`, `aria-checked`, phím Space), `at-tree__count`, `at-tree__actions` (hiện khi hover / focus), `data-at-tree-select="single"` (`aria-selected`, `at:change`). React `Tree check / select / onValueChange`, `TreeGroup checkbox / count / actions / value`, `TreeLeaf check / value / selected`.
- **Component mới `drag-handle`:** nút `at-drag-handle` với icon `grip-vertical` (mới trong sprite); trạng thái kéo thả `[data-dragging]`, `[data-drop-target]` + `[data-drop="before|after|inside"]` cho dòng bảng, `at-list__item`, `at-tree__item`. React `DragHandle`.
- **Icon trong CSS:** file riêng `adtrue-icons.css` (không nằm trong `adtrue.css`) có `--at-icon-<tên>` cho mọi icon của sprite; class `.at-icon-mask` trong `adtrue.css` tô icon đó bằng `currentColor`.
- **`AdtrueUI.confirm({ title, text, danger, ok, cancel })`:** trả `Promise<boolean>`, dựng hộp `at-confirm` modal, giữ focus và trả focus về chỗ cũ.
