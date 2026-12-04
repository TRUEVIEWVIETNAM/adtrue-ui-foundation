# G2: `check --migrate` hiểu ngữ cảnh dự án (Tailwind / TailAdmin)

| Mục | Giá trị |
|---|---|
| Trạng thái | Đã duyệt (anh yêu cầu làm G2, 2026-12-04; hướng xử lý đã ghi trong file feedback của Hub) |
| Nguồn | Đợt 2 feedback Hub, mục G2 (`ATT-MCP/docs/feedback/2026-12-03-adtrue-ui-foundation-tu-hub.md`) |
| Phát hành | 1.6.0 (minor) |

## Vì sao

Chạy `adtrue-ui check --migrate` trên 25 template của Hub (Tailwind v4 + TailAdmin, 76 `@utility` riêng), checker báo 469 lỗi `AT-MIGRATE-01 Legacy class "…" (bootstrap5)` cho `card`, `card-title`, `badge`, `mb-3`, `mb-0`. Đó là class Tailwind và `@utility` của Hub; tên trùng Bootstrap 5 nên bị gắn nhãn sai, và các class spacing nhận lời khuyên của Bootstrap. Ngoài ra AT-MIGRATE-02 luôn gợi ý tiện ích Tailwind của theme AdTRUE (`text-text-muted`), không hợp với dự án không dùng `@adtrue/tokens/tailwind.css` (Hub định chuyển sang class `at-*`).

## Thiết kế

- **Ngữ cảnh dự án**, tính một lần từ thư mục chạy lệnh: quét file `.css` / `.scss` / `.pcss` (bỏ `node_modules`, `dist`, `vendor`, `.git`, thư mục `adtrue-ui-*`, độ sâu tối đa 6) và các file `tailwind.config.*`.
  - `tailwind`: có `@import "tailwindcss"` / `@import 'tailwindcss'`, `@tailwind base|components|utilities`, `@utility`, hoặc `tailwind.config.*`.
  - `adtrueTailwind`: có `@import` tới `@adtrue/tokens/tailwind.css` hoặc `@adtrue/ui/tailwind.css`.
  - `projectUtilities`: tên các `@utility <tên>` tìm thấy.
- **AT-MIGRATE-01 trong dự án Tailwind:** mục nguồn `bootstrap5` (và `tabler` cho class cũng là tiện ích Tailwind, nếu có) không còn gắn nhãn Bootstrap.
  - Thông báo: `Class "card" (Tailwind / project utility) is not an AdTRUE UI class.`; nếu tên nằm trong `projectUtilities` thì ghi `(project @utility)`.
  - Gợi ý: có đích trong map thì `Use "at-card".`; không có đích (`mb-3`, `mb-0`…) thì `Tailwind spacing / layout utility: rely on the component's own spacing, at-stack (at-stack--gap-*), or var(--at-space-*).`
  - Ngoài dự án Tailwind: giữ nguyên như cũ.
- **AT-MIGRATE-02 ngoài theme AdTRUE** (`adtrueTailwind` = false): gợi ý dạng token CSS thay cho tiện ích Tailwind, ví dụ `text-gray-500` → `color: var(--at-color-text-muted)`, `bg-brand-50` → `background-color: var(--at-color-primary-light)`, `border-gray-200` → `border-color: var(--at-color-border)`, `text-base` → `font-size: var(--at-font-size-md)`, `rounded-2xl` → `border-radius: var(--at-radius-xl)`, `shadow-theme-xs` → `box-shadow: var(--at-shadow-xs)`, `font-normal` → `font-weight: var(--at-font-weight-regular)`; kèm câu "or use the AdTRUE component that already sets it". Dự án có theme AdTRUE: giữ gợi ý tiện ích như 1.5.0.
- **API:** `legacyFindings(file, raw, ctx?)` và `tailwindFindings(file, raw, ctx?)` nhận `ctx: MigrateContext` tuỳ chọn; thiếu `ctx` thì hành vi như cũ. `projectContext(root): MigrateContext` mới. CLI tính `projectContext(process.cwd())` khi có `--migrate`.

## Ngoài phạm vi

- Báo mọi tiện ích Tailwind (`flex`, `px-4`…) như lỗi: quá nhiều, và dự án giữ Tailwind vẫn dùng được chúng.
- Đổi rule ID hay mức lỗi.

## Để lại cho người làm

- Danh sách tên `bootstrap5` coi là "cũng là tiện ích Tailwind" khi không có đích (spacing `m*-*`, `p*-*`, `gap-*`…): dựa trên cú pháp, không cần liệt kê tay.
