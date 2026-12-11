# Góp ý AdTRUE Cloud đợt 2, nhóm C: component mở rộng

> Thực hiện native trong phiên (người dùng: "làm hết luôn"). Mỗi phần viết test trước; test trình duyệt ở `packages/css/test/browser/cloud-feedback-c.spec.ts`.

**Spec:** `docs/superpowers/specs/2026-12-11-cloud-feedback-batch2-design.md`, nhóm C (C1–C8).

## Ràng buộc chung
- Class `at-`, biến `--at-`, khoảng cách bằng `--at-space-*` (AT-SPACE-01), selector bắt đầu bằng class của chính component.
- Mỗi ví dụ HTML có bản React `.tsx` cho cùng markup (`parity-static`, `parity.spec`).
- Không tải gì từ ngoài: data URI của icon được percent-encode toàn bộ.

## Task
1. **C1 Sidebar nhiều cấp.** `details.at-sidebar__group` > `summary.at-sidebar__item` + `ul.at-sidebar__sub` > `a.at-sidebar__subitem`; `at-sidebar__chevron`. Rail: `shell` mở flyout (`data-at-flyout`, `float(…, "right-start")`, ẩn tới khi `data-at-placed`), Esc đóng và trả focus về summary. React `SidebarGroup`, `SidebarSubitem`. Ví dụ `sidebar/groups.html`.
2. **C2 Media video / audio.** Component thật là `media-thumb` (root `at-media`). `video.at-media__image` dùng nguyên; audio dùng modifier `at-media--audio` (luật registry cấm selector gắn thẻ). `at-media__status` + `at-media--processing` / `--error`. Luật ARIA: `img` cần `alt`, `video` / `audio` cần `aria-label|aria-labelledby`. Spinner `aria-hidden="true"` không cần `role`. React `MediaVideo`, `MediaAudio`, `MediaStatus`, prop `status` / `shape="audio"`.
3. **C3 Combobox một giá trị.** `select.at-combobox__native`; behavior dựng ô gõ, chuyển `id` của select sang ô gõ (select giữ `<id>-native`) để `<label for>` trỏ vào ô gõ. `listbox` nhận `ListItem {value,label,group}`, `limit` (100) và `moreLabel` ("Gõ thêm để thu hẹp ({n} kết quả nữa)", đè bằng `data-at-more-label`). Tìm theo chữ và tên nhóm, bỏ dấu (`fold`). Chữ gõ không khớp thì trả về lựa chọn cũ khi rời ô. React `Combobox` với `options` dạng đối tượng.
4. **C4 Timepicker có giây.** `data-seconds`: danh sách `HH:mm:00`, placeholder `HH:mm:ss`; giờ gõ tay được chuẩn hoá khi rời ô (`normalizeTime`: `8:5` → `08:05` / `08:05:00`) và báo `at:change`. Luôn 24 giờ. React prop `seconds`.
5. **C5 Tree.** `at-tree__check` + `data-at-tree-check` (tick cả nhánh, `indeterminate`, `aria-checked`, Space trên hàng, checkbox ra khỏi tab order); `at-tree__count`; `at-tree__actions` (hiện khi hover / focus-within, luôn hiện khi `hover: none`); `data-at-tree-select="single"` (hàng có `data-value`, `aria-selected`, `at:change`). React `Tree check / select`, `TreeGroup checkbox / count / actions / value`, `TreeLeaf check / value / selected`.
6. **C6 Tay nắm kéo.** Component mới `drag-handle` (`button.at-drag-handle`, icon `grip-vertical` thêm vào sprite). Trạng thái `[data-dragging]`, `[data-drop-target]` + `[data-drop=before|after|inside]` cho `at-table tr`, `at-list__item`, `at-tree__item`. React `DragHandle`.
7. **C7 Icon trong CSS.** `@adtrue/icons` sinh `dist/adtrue-icons.css` (`--at-icon-<tên>`; class `.at-icon-mask` nằm trong `adtrue.css` vì là class tiện ích), bản build CSS chép sang `dist/adtrue-icons.css`; không nằm trong `adtrue.css`. `at-icon-mask` là class tiện ích. Docs Icons (vi / en) và `ai/tokens.md`.
8. **C8 `AdtrueUI.confirm()`.** `packages/js/src/confirm.ts`, xuất cạnh `toast`. Dựng `dialog.at-confirm`, `showModal`, `trapFocus`, `restoreFocus`; Esc / Huỷ → `false`; `danger` → nút OK `at-btn--danger`, focus đầu vào Huỷ.

## Quyết định (ruling)
- C2: áp lên `media-thumb` vì không có component `media`; audio dùng modifier thay `audio.at-media__image`. Sai thì chỉ là tên modifier.
- C3: chuyển `id` sang ô gõ thay vì gắn `aria-label`: label bấm được, markup React tĩnh cũng có nhãn. Script ngoài tìm select theo `id` sẽ phải dùng `name` hoặc `<id>-native`; ghi trong changeset.
- C4: `at:change` nay cũng báo khi gõ tay (trước chỉ khi chọn từ danh sách).
- C1: nhóm trong rail không hiện tooltip riêng; flyout có dòng tên nhóm (`::before` từ `data-at-label`).
