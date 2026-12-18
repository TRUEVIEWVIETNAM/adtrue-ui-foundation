---
"@adtrue/css": minor
"@adtrue/lint": minor
"@adtrue/react": minor
---

Rà component tự chế, bước 4 của lộ trình (spec `2026-12-18-own-components-review-design.md`).

- Mọi component có dòng tương đương Ant Design và Carbon, lấy đúng theo bảng Coverage; component không có tương đương ghi lý do AdTRUE cần riêng nó. Một component có thể tương đương nhiều mục của cùng một hệ (`table`, `dropdown-menu`).
- `result` có `at-result__code` cho trang lỗi 403, 404, 500 (thay icon, tự lấy bố cục cả trang); React `Result` có prop `code`.
- `error-page` không còn khuyên dùng từ 1.22.0: vẫn chạy với markup cũ, sẽ gỡ ở bản major sau. `AT-DEPRECATED-01` cảnh báo khi gặp `at-error-page`; trang docs có bảng đổi class sang `at-result`; React `ErrorPage` đánh dấu `@deprecated`. Màn demo lỗi, guide Degraded experiences, Empty states và pattern lỗi trong `ai/` chuyển sang `result`.
- Registry: `refs` nhận một hoặc nhiều tên, trường mới `deprecatedComponent` để bỏ cả một component.
- Trang Coverage thêm hai mục "Riêng AdTRUE" và "Đã bỏ".
