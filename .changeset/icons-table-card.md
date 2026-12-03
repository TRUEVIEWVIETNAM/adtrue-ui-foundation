---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/tokens": minor
"@adtrue/icons": minor
"@adtrue/react": minor
"@adtrue/lint": minor
---

F4 + F5 từ feedback ATT MCP Hub (ghi vào CHANGELOG.md khi phát hành 1.4.0):

- **Breaking (ngoại lệ trong bản minor, chưa dự án nào tích hợp):** sprite chỉ còn icon mà hệ thống dùng (66 → 50). Bỏ `affiliate`, `apps`, `arrow-down`, `clock`, `keyboard`, `loader-2`, `logout`, `mail`, `message`, `minus`, `moon`, `network`, `photo`, `sun`, `tag`, `world`. Dự án cần các icon này (hay bất kỳ icon Tabler nào khác) thì tự cài Tabler Icons: `@tabler/icons-react` cho Next.js, SVG từ `@tabler/icons` cho dự án render phía server, luôn với class `at-icon`; `adtrue-ui check` báo tên đã bỏ kèm hướng dẫn. AT-ICON-01, trang Icons, `tokens.md` và các recipe ghi rõ quy tắc này.
- **Bảng cột đầu cố định:** `at-table--sticky-first-col` (React `<Table stickyFirstCol>`, thêm `stickyHeader`): cột đầu (và cột chọn hàng trước nó) đứng yên khi cuộn ngang, dùng cùng `at-table--sticky-header`; trên điện thoại vẫn xếp thẻ.
- **Thẻ chọn:** `at-radio-card` và `at-checkbox-card` (React `RadioCard`, `CheckboxCard`, kèm `RadioCardGroup`, `CheckboxCardGroup`): lựa chọn có tiêu đề và mô tả, cả thẻ bấm được, chọn bằng `:has(:checked)`, không cần JavaScript. Guide Forms chỉ khi nào dùng.
- **Thay đổi giao diện:** không có.
