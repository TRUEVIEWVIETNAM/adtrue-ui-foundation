---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/tokens": minor
"@adtrue/icons": minor
"@adtrue/react": minor
"@adtrue/lint": minor
---

F6 (thu nhỏ) từ feedback ATT MCP Hub (ghi vào CHANGELOG.md khi phát hành):

- **AT-MIGRATE-02** trong `adtrue-ui check --migrate`: báo các class Tailwind mà theme AdTRUE (`@adtrue/tokens/tailwind.css`) không còn tạo style (bảng màu mặc định như `text-gray-500`, tên của TailAdmin như `bg-brand-50`, `text-theme-sm`, `shadow-theme-xs`, cỡ như `rounded-2xl`, `font-outfit`), kèm tiện ích AdTRUE nên dùng (`text-text-muted`, `bg-primary-light`, `border-border`…); class màu `dark:` được gợi ý bỏ vì token tự đổi theo chế độ tối. Quét `class` / `className` và chuỗi trong `cn()` / `clsx()`.
- `@adtrue/tokens` có thêm `tailwind-theme.json` (danh sách màu, cỡ chữ, bo góc, bóng, font của theme).
- Recipe Next.js + Tailwind v4 nhắc chạy `check --migrate` khi chuyển từ TailAdmin.
- **Thay đổi giao diện:** không có.
