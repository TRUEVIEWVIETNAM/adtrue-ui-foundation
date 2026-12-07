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
- Giá trị đã chốt: primary `#5b3cc4`, navy thanh bên `#1b1440`, nền ~`#f3f5f9`, bề mặt `#fff`, viền ~`#e2e8f0`; control cao 28/32/36/44/52px (mặc định 36), bo góc 4/6/8/12/16px (mặc định 8), khoảng cách bội 4px, chữ thân 14px, bảng 14px, tiêu đề 20–24px.
- Phong cách kết hợp tỷ lệ Mantine UI (https://mantine.dev) và độ tinh xảo Enterprise lấy cảm hứng từ Stripe Sail & Shopify Polaris (spec `docs/superpowers/specs/2026-12-07-enterprise-polish-design.md`, kế thừa `2026-12-01-mantine-style-design.md`): cho phép nền nhạt kèm viền mảnh (`color-<c>-light` + tint border) cho badge, alert, chip; card, stat strip, bảng đứng riêng dùng contact shadow siêu mảnh `--at-shadow-xs` mặc định (dùng `at-card--flat` / `<Card flat>` để tắt bóng khi lồng, `at-card--shadow` nâng lên `--at-shadow-sm`); composer phẳng (chỉ viền); màu đậm chỉ cho hành động chính, mục đang chọn, badge / indicator / theme icon cần nổi bật; không gradient ngoài logo. Biến thể và màu là hai trục (`variant` × `color`). Icon là Tabler Icons, dùng tên của Tabler.
- Tên luôn là tiếng Anh, kể cả ở docs tiếng Việt: tên component (`title.en`: "Divider", "Date range picker"…), tên nhóm ("Layout"), nền tảng ("Color", "Typography"), màn demo ("Report"), mục thanh bên ("Getting started", "Download"…) và tiêu đề trang (h1). Không dịch các tên này. Chỉ nội dung docs (mô tả, đoạn văn, tiêu đề mục trong trang, ví dụ) theo tiếng Việt. Test `apps/docs/test/build.test.ts` giữ quy tắc này: h1 và thanh bên của trang tiếng Việt phải trùng bản tiếng Anh (mặc định ở gốc `/`, tiếng Việt ở `/vi`). (Quyết định 2026-12-02.)
- Mọi cặp chữ/nền đạt WCAG AA (4.5:1 chữ, 3:1 viền focus và đồ hoạ). Ngoại lệ: viền nghỉ của ô nhập (`--at-color-border-input`) nhạt theo Mantine, dưới 3:1, và không đổi viền khi hover (như Mantine); focus vẫn đạt 3:1. (Quyết định 2026-12-02.)
- Giấy phép đóng: mọi `package.json` có `"private": true`, `"license": "UNLICENSED"`.
