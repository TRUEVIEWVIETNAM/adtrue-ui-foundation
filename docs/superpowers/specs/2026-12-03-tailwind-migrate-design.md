# F6 thu nhỏ: `check --migrate` báo class Tailwind / TailAdmin đã chết

| Mục | Giá trị |
|---|---|
| Trạng thái | Đã duyệt (2026-12-03) |
| Nguồn | Feedback Hub F6 (`ATT-MCP/docs/feedback/2026-12-03-adtrue-ui-foundation-tu-hub.md`) |
| Phát hành | 1.5.0 (minor, chỉ thêm) |

## Vì sao

`@adtrue/tokens/tailwind.css` đặt lại `--color-*`, `--text-*`, `--radius-*`, `--shadow-*`, `--font-*` của Tailwind về token AdTRUE. Class mặc định của Tailwind hay của TailAdmin còn sót (`text-gray-500`, `bg-brand-50`, `dark:border-gray-800`, `text-theme-sm`, `shadow-theme-xs`, `rounded-2xl`) lặng lẽ mất style: build không lỗi, `adtrue-ui check` không bắt. Hub và AdTRUE Platform (cùng nền TailAdmin) sẽ gặp khi chuyển sang. Phần ánh xạ còn lại để AI của dự án tự làm dựa trên tài liệu đã có; anh đã bỏ ý viết một recipe dài.

## Thiết kế

- **Rule AT-MIGRATE-02** "Tailwind utility not in the AdTRUE theme", `mode: "migrate"`, mức `error` như AT-MIGRATE-01. Chỉ chạy với `adtrue-ui check --migrate`.
- **Nơi quét:** thuộc tính `class` / `className` và chuỗi trong `cn()` / `clsx()` / `cx()` / `classNames()` / `twMerge()`.
- **Chuẩn hoá trước khi xét:**
  - Bỏ tiền tố biến thể (`dark:`, `hover:`, `md:`, `group-hover:`…), `!` và `-` đầu, đuôi `/độ-mờ`.
  - Bỏ qua giá trị tuỳ ý (`[...]`, `(...)`).
- **Báo khi:**
  - Tiền tố màu (`bg`, `text`, `border`, `border-x|y|t|r|b|l|s|e`, `ring`, `ring-offset`, `outline`, `divide`, `fill`, `stroke`, `from`, `via`, `to`, `placeholder`, `caret`, `accent`, `decoration`, `shadow`) đi với một tên màu của Tailwind hoặc TailAdmin (`gray`, `slate`, `zinc`, `neutral`, `stone`, `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`, `black`, `white`, `brand`, `error`, `success`, `warning`, `blue-light`, `theme-*`…) mà theme AdTRUE không có.
  - `text-<cỡ>`, `rounded-<cỡ>` (cả `rounded-t|b|l|r|s|e|…-<cỡ>`), `shadow-<cỡ>`, `font-<giá trị>` mà theme AdTRUE không có.
  - Danh sách giá trị hợp lệ do `@adtrue/tokens` sinh ra cùng `tailwind.css` (`tailwind-theme.json`), nên luôn khớp token.
  - Không báo: từ khoá gốc (`transparent`, `current`, `inherit`); tiện ích không mang giá trị theme (`text-center`, `border-2`, `ring-2`, `rounded-none`, `rounded-full`, `shadow-none`, `font-mono` nếu có trong theme…).
- **Gợi ý thay**, lấy theo bảng đổi màu Platform/Hub ở 1.3.0:
  - `gray` 400–600 dạng chữ → `text-text-muted`; 700–950 → `text-text`.
  - `gray` 100–300 dạng viền → `border-border`. `bg-gray-50` → `bg-bg`; `bg-gray-100` → `bg-surface-subtle`.
  - `bg-white` → `bg-surface`; `text-white` → `text-text-on-primary`.
  - `brand` / `violet` / `purple` / `indigo` 500–700 → `primary`; 25–100 làm nền → `primary-light`.
  - `error` / `red` → `danger…`; `success` / `green` / `emerald` → `success…`; `warning` / `amber` / `yellow` / `orange` → `warning…`; `blue` / `sky` / `blue-light` → `info…`. Nền nhạt 25–100 → `-light`, đậm 500–700 → `-filled` (nền) / tên gốc (chữ, viền).
  - Class có `dark:` → gợi ý **bỏ hẳn**, vì token AdTRUE tự đổi theo chế độ tối.
  - Không khớp quy tắc nào → trỏ tới mục Tailwind trong `ai/tokens.md`.
- **Tài liệu:** recipe `nextjs-tailwind-v4` thêm một dòng ở mục Check: chuyển từ TailAdmin hay Tailwind mặc định thì chạy `check --migrate`.

## Các cách đã cân nhắc

- Recipe dài "TailAdmin → AdTRUE": bỏ, AI của dự án tự làm từ tài liệu (anh quyết).
- Báo cả khi chạy `check` thường: bỏ, dễ báo nhầm ở dự án không dùng Tailwind.

## Để lại cho người làm

- Danh sách chính xác các tiện ích không mang giá trị theme cần bỏ qua.
- Cách đọc độ đậm (shade) khi tên màu có gạch nối (`blue-light-500`).
