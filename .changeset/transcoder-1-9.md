---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/tokens": minor
"@adtrue/icons": minor
"@adtrue/react": minor
"@adtrue/lint": minor
---

Góp ý Transcoder về 1.9.0: `adtrue-ui check` có hai cảnh báo mới, `AT-DATE-01` (ô `date` / `datetime-local` / `month` / `time` nằm ngoài picker của AdTRUE, gợi ý đúng picker) và `AT-ACTIONS-01` (từ 3 `at-btn` hoặc từ 2 nút `--filled` trong `at-page-header__actions` / `at-card__actions`, gợi ý gom vào `at-menu` "Thao tác"); ô nhập có khe nút bên trong `at-input__actions` + `at-input__action` (chép, hiện / ẩn) và `at-input--mono`, dùng cho URL server, stream key; `data-at-copy` chép được giá trị của `input` / `textarea` (trước đây chép ra chuỗi rỗng); behavior mới `data-at-reveal` hiện / che ô; React: `Input` nhận `actions` và `mono`, component mới `InputAction` (`copy` / `reveal`); `.at-table-wrap` có `position: relative`, nên chữ `at-sr-only` trong bảng cuộn ngang không còn làm tràn cả trang; menu và popover không còn hiện một khung ở sai chỗ rồi nhảy (trông như trượt) khi mở gần mép màn hình.
