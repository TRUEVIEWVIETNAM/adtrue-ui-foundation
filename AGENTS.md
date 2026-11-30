# AdTRUE UI Foundation: quy tắc cho AI làm việc trong repo này

Spec: `docs/superpowers/specs/2026-11-30-adtrue-ui-foundation-design.md` (đã duyệt). Kế hoạch theo chặng: `docs/superpowers/plans/`.

## Cách làm việc
- Trả lời và viết docs cho người bằng tiếng Việt. File trong `ai/` viết bằng tiếng Anh (sinh tự động, không sửa tay: chạy `pnpm ai`).
- Không commit, không push khi chưa được yêu cầu.
- Viết test trước (TDD). `pnpm check` phải xanh trước khi báo xong.

## Ràng buộc chung
- Biến CSS có tiền tố `--at-`, class có tiền tố `at-`.
- Token và reset nằm trong `@layer at.tokens` / `at.reset`. Chế độ tối theo `prefers-color-scheme`, ép được bằng `data-theme="light|dark"` trên `<html>`.
- Không tải tài nguyên ngoài lúc chạy (font, icon, CSS): không có `http(s)://` trong `url()`, `@import`, `src`, `href` của font hay icon.
- Font giao diện Inter (subset vietnamese, latin, latin-ext), số `tnum`; dự phòng có "Hiragino Sans", "Yu Gothic", "Noto Sans JP".
- Giá trị đã chốt: primary `#5b3cc4`, navy thanh bên `#1b1440`, nền ~`#fafafa`, bề mặt `#fff`, viền ~`#e4e4e7`, bo góc 6/8/12px, khoảng cách bội 4px, chữ thân 14px, bảng 13px, tiêu đề 20–24px.
- Hướng nhìn "enterprise, tiết chế": không tô màu khối, không gradient ngoài logo, không bóng ở trạng thái tĩnh, màu trạng thái chỉ là chấm hoặc chữ.
- Mọi cặp chữ/nền đạt WCAG AA (4.5:1 chữ, 3:1 viền focus và đồ hoạ).
- Giấy phép đóng: mọi `package.json` có `"private": true`, `"license": "UNLICENSED"`.
