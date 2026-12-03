---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/tokens": minor
"@adtrue/icons": minor
"@adtrue/react": minor
"@adtrue/lint": minor
---

Đợt 1 feedback từ ATT MCP Hub (ghi vào CHANGELOG.md khi phát hành 1.3.0):

- **Gói `@adtrue/ui`** (`adtrue-ui-<phiên bản>.tgz`): đúng nội dung zip dist (CSS, JS, font, icon, logo, `tokens.css`, `tailwind.css`, tài liệu AI, lệnh `adtrue-ui`) trong một tarball, không có phụ thuộc; `npm i <URL>` không gọi npm registry. `adtrue-ui outdated` / `upgrade` nâng được gói này. Trang Download có cách cài một lệnh.
- **Recipe Go viết lại:** tải zip bằng `curl`, dừng nếu mã băm không khớp `manifest.json`, `go:embed` với `web/assets.go` mẫu (phục vụ `/adtrue-ui/<phiên bản>/…` cache một năm, hàm `atAsset` và `atIcon`), ghi chú CSP. Không cần Node để cài hay nâng cấp.
- **Nhận diện:** Inter + `#5b3cc4` thay bộ màu AdTRUE Platform 10/2026 (`adtrue_ssp`: Montserrat, `#6941d9`); PO duyệt 30/11/2026, Platform đã đồng ý. `rules.md` có bảng đổi tên màu Platform / Hub sang token `--at-*`.
- **Chính sách phiên bản** ở Getting started, `rules.md` và đầu `CHANGELOG.md`.
- **AT-COLOR-04:** dải gradient 3px sáu màu logo ở đầu sidebar bị bỏ ở mọi sản phẩm, không có trong `brand/`.
- **Thay đổi giao diện:** không có.
