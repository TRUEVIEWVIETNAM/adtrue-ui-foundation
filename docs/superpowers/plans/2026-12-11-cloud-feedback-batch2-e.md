# Góp ý AdTRUE Cloud đợt 2, nhóm E: công cụ

**Spec:** `docs/superpowers/specs/2026-12-11-cloud-feedback-batch2-design.md`, nhóm E (E1, E2).

## Ràng buộc chung
- `@adtrue/lint` không thêm phụ thuộc: `@tabler/icons` do dự án tự cài; code dùng chung (`buildSprite`, `tokens.json`, `migrate-map.json`) được esbuild gói vào `dist/cli.js` bằng import tương đối, như `icons.json` và `tailwind-theme.json` hiện nay.
- Test CLI chạy `dist/cli.js` thật (như `cli.test.ts`).

## Task
1. **E1 `adtrue-ui icons build`** (`packages/lint/src/icons-build.ts`).
   - `icons build (--names a,b | --scan <paths…>) --out <file>`.
   - Nguồn SVG: `@tabler/icons/icons/outline` tìm từ thư mục chạy lệnh (`createRequire`). Thiếu gói: in "npm i -D @tabler/icons", mã thoát 1.
   - Sprite qua `buildSprite` của `@adtrue/icons` (nét 1.5, `#at-icon-<tên>`); tên trùng sprite DS vẫn sinh.
   - `--scan`: gom `#at-icon-<tên>` trong file và tên Tabler trong `fix` của AT-MIGRATE-01 (icon cũ). Tên không có trong Tabler: báo lỗi, mã thoát 1.
   - Docs AT-ICON-01 (rules.ts) bỏ "ships no tool for project icons", trỏ sang lệnh; thứ tự nạp: sprite DS rồi sprite dự án.
2. **E2 `adtrue-ui fix --tokens <paths…> [--write]`** (`packages/lint/src/fix-tokens.ts`).
   - Chỉ file `.css` / `.scss` (postcss, postcss-scss). Mặc định in diff, `--write` ghi.
   - Thuộc tính khoảng cách (margin*, padding*, gap, row-gap, column-gap, inset*, top/right/bottom/left): `Npx` (ngoài hàm) bằng đúng một `--at-space-*` → `var(--at-space-n)`.
   - `font-size`: px bằng đúng một `--at-font-size-*` → var.
   - hex (3/6 chữ số) bằng đúng giá trị sáng của một token màu ngữ nghĩa duy nhất → var.
   - `var(--adtrue-x)` có `to` trong migrate-map → `var(<to>)`.
   - Không khớp: không đổi, báo token gần nhất và độ lệch (px, hoặc khoảng cách RGB).
   - Test: file mẫu, lần chạy thứ hai không đổi gì.

## Quyết định (ruling)
- E2: `--at-font-size-table` (14px, trùng `--at-font-size-md`) là token riêng của bảng, không tính khi so `font-size`: 14px thành `--at-font-size-md`. Sai thì đổi lại tay một dòng.
- E2: hex trùng giá trị nhiều token (ví dụ `#5b3cc4` là primary, link, focus…) không đổi, chỉ báo các token ứng viên: spec yêu cầu "duy nhất", chọn sai nghĩa nguy hiểm hơn để lại.
- E2: `0px` không đổi (0 đã hợp lệ với AT-SPACE-01).
