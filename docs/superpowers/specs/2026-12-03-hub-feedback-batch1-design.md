# Feedback từ Hub, đợt 1: phân phối và tài liệu (1.3.0)

| Mục | Giá trị |
|---|---|
| Trạng thái | Đã duyệt (2026-12-03) |
| Nguồn | `ATT-MCP/docs/feedback/2026-12-03-adtrue-ui-foundation-tu-hub.md` (F0, F1, F3, F7, F9) |
| Phát hành | 1.3.0 |
| Sau đợt này | Design language (`2026-12-03-design-language-design.md`), gồm cả F2 và F8. F4, F5, F6 làm sau |

## Vì sao

ATT MCP Hub và AdTRUE ID (Go, không có JavaScript, nhúng tài nguyên bằng `go:embed`) đang chuyển sang dùng foundation. Hiện có ba chỗ vướng:

- Cài một gói kéo theo 4 tarball cùng phụ thuộc từ npm registry.
- Recipe Go quá sơ sài.
- Tài liệu không nói foundation thay bộ màu Platform, không có chính sách phiên bản, và không nói gì về dải gradient của sidebar.

Thành công nghĩa là một dịch vụ Go hay một dự án Node lấy được foundation bằng **một file** và biết chắc mình đang theo chuẩn nào.

## Mục tiêu và ngoài phạm vi

**Mục tiêu:** F0, F1 (chỉ tài liệu), F3, F7, F9 như bên dưới.

**Ngoài phạm vi:**
- Go module hay package Go trong repo. Anh đã bỏ: design system không chứa code Go.
- Đổi phụ thuộc của `@adtrue/react`.
- Các mục F2, F4, F5, F6, F8.

## Các cách đã cân nhắc

- **F1:** có ba cách. (1) Go module nằm trong repo foundation, gồm tag có tiền tố và bản build được commit vào repo. (2) Module nằm ở một repo Go riêng. (3) Chỉ viết hướng dẫn. **Chọn (3):** foundation chỉ giữ tài nguyên tĩnh, độc lập với ngôn ngữ, giống các recipe Drupal 7 và Laravel.
- **F0:** cân nhắc cho `@adtrue/react` phụ thuộc `@adtrue/ui`. **Loại**, vì làm đổi cách cài của các dự án Next.js đang chạy mà không được gì thêm.

## Thiết kế

### F0: gói `@adtrue/ui`
- Tarball mới trên GitHub Releases: `adtrue-ui-<ver>.tgz`, tên gói `@adtrue/ui`, `private: true`, `license: UNLICENSED`, **không có `dependencies`**.
- Nội dung giống zip dist, trừ `examples/` và `src/`:
  - `adtrue.css`, `adtrue.min.css`, `adtrue-reset.css`, `components/*.css`;
  - `adtrue.js`, `adtrue.esm.js`;
  - `tokens.css`, `tailwind.css`, `fonts/`, `icons/sprite.svg` (kèm `icons/LICENSE`), `brand/`;
  - `ai/`, `VERSION`, `manifest.json`, `bin/adtrue-ui.mjs`.
- `adtrue.esm.js` của gói này không còn import nào: `@floating-ui/dom` được bundle vào.
- `exports`: `./adtrue.css`, `./adtrue.min.css`, `./adtrue-reset.css`, `./adtrue.js`, `./adtrue.esm.js`, `./tokens.css`, `./tailwind.css`, `./sprite.svg`, `./fonts/*`, `./brand/*`, `./components/*`, `./package.json`.
- `bin: { "adtrue-ui": "bin/adtrue-ui.mjs" }`.
- `adtrue-ui outdated` / `upgrade` nhận biết `@adtrue/ui`: nâng tarball đó lên cùng phiên bản như các gói `@adtrue/*` khác.
- Trang Download và README thêm cách cài bằng một lệnh.
- **Chấp nhận khi:** `npm i <tarball>` trong thư mục trống không gọi npm registry, `node_modules` chỉ có `@adtrue/ui`, và `npx --no-install adtrue-ui check` chạy được.

### F1: recipe Go (`go-html-template.md`)
- Tải zip của một phiên bản bằng `curl`, kiểm SHA-256 từng file theo `manifest.json` bằng `shasum` (không cần Node), giải nén phần chạy vào `static/adtrue-ui/`.
- Đoạn code Go chép được vào dự án:
  - `go:embed` thư mục đó;
  - handler phục vụ tại `/adtrue-ui/<version>/…` với `Cache-Control: public, max-age=31536000, immutable`;
  - `template.FuncMap` có `atAsset` (trả URL kèm phiên bản) và `atIcon name size` (sinh `<svg class="at-icon" aria-hidden="true"><use href="…#name"/></svg>`).
- Nâng cấp: đổi số phiên bản trong lệnh tải rồi chạy lại.
- Ghi chú CSP: chạy được với `style-src 'self'; font-src 'self'; img-src 'self' data:`; chỉ khi dùng `adtrue.js` mới cần `script-src 'self'`.
- Các khối HTML và template trong recipe qua được `adtrue-ui check`.

### F3: nhận diện thay bộ màu Platform
- Thêm mục "Brand identity" vào `rules.md` (sinh từ `tools/ai-gen`) và vào changelog 1.3.0. Nội dung:
  - Inter + `#5b3cc4` thay bộ màu Platform 10/2026 (`adtrue_ssp`: Montserrat, `#6941d9`);
  - PO duyệt ngày 30/11/2026, Platform đã đồng ý;
  - Montserrat chỉ còn trong logo.
- Kèm bảng đổi token cũ sang token mới: thang `brand-*`, gray và font của Platform/Hub chuyển sang token ngữ nghĩa `--at-color-*` / `--at-font-*`. Dựng bảng từ file token của Hub (`ATT-MCP/services/mcp-hub`, lấy từ `cm.adtrue.laravel/resources/css/app.css`).

### F7: chính sách phiên bản
Ghi ở Getting started và đầu changelog. Agent docs (`ai/`) cũng có:
- **patch:** chỉ sửa lỗi.
- **minor:** thêm mới; được chỉnh giá trị hiển thị (màu, kích thước), nhưng không đổi tên và không bỏ class, token, prop, rule ID.
- **Đổi tên:** tên cũ vẫn chạy ít nhất một bản minor, và `adtrue-ui check` báo trước bằng gợi ý tên mới.
- **Bỏ hẳn:** chỉ ở bản major.
- **Ghi chú phát hành:** bản minor có mục "Thay đổi giao diện" khi có chỉnh giá trị hiển thị. Bản major có mục "Breaking".

### F9: dải gradient
- AT-COLOR-04 (`rules.md`) ghi rõ dải gradient 3px (6 màu logo) ở đầu sidebar **bị bỏ** ở mọi sản phẩm.
- Không cung cấp dải này trong `brand/`.

## Để lại cho người làm
- Cách bundle `@floating-ui/dom` vào `adtrue.esm.js` của `@adtrue/ui`: build riêng, hoặc đổi luôn build của `@adtrue/js`, miễn gói lẻ không đổi hành vi.
- Cách test lệnh shell trong recipe Go: chạy thật trên zip vừa đóng gói, hoặc chỉ kiểm cú pháp.
