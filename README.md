# AdTRUE UI Foundation

Chuẩn giao diện chung cho các sản phẩm AdTRUE: token, CSS component, hành vi JS tuỳ chọn, linter `adtrue-ui check` và bộ tài liệu cho AI (`ai/`).

- Docs: https://trueviewvietnam.github.io/adtrue-ui-foundation/
- Tải về: [GitHub Releases](https://github.com/TRUEVIEWVIETNAM/adtrue-ui-foundation/releases) (gói tự đủ `adtrue-ui-<phiên bản>.tgz`, tarball từng gói và `adtrue-ui-dist-<phiên bản>.zip`; không có trên npm), hướng dẫn ở trang [Tải về](https://trueviewvietnam.github.io/adtrue-ui-foundation/download/)
- Cho AI: [`ai/llms.txt`](ai/llms.txt)
- Thiết kế: [`docs/superpowers/specs/`](docs/superpowers/specs/)

## Có gì trong repo

- `packages/`: token (`@adtrue/tokens`), CSS component (`@adtrue/css`), hành vi JS (`@adtrue/js`), React (`@adtrue/react`), icon (`@adtrue/icons`), linter (`@adtrue/lint`).
- **Agent kit**: 12 component cho giao diện trợ lý AI (chat, tin nhắn, bước gọi công cụ, file do trợ lý tạo, đề xuất hành động, ô soạn…), nằm cùng các component khác.
- `apps/demo-html` và `apps/demo-next`: 10 màn demo (14 trang) bản HTML và Next.js, trùng DOM và pixel; xem trên docs ở mục "Màn demo".
- `ai/`: bộ file cho AI, sinh tự động (`pnpm ai`), gồm `patterns/` (công thức dựng trang), `examples/` (mã nguồn màn demo), `recipes/` (tích hợp theo stack, và hướng dẫn chuyển từ Tabler / Bootstrap kèm `migrate-map.json` và mẫu Drupal 7).
- `adtrue-ui check --migrate`: báo class / biến / icon cũ còn sót và đếm tiến độ chuyển đổi.
- `evals/`: đề kiểm AI làm đúng hay không (chuyển một theme Drupal 7 chạy Tabler), kèm bộ chấm `pnpm --filter evals grade <thư mục>`.

## Dùng trong dự án

- Cài một lệnh, không phụ thuộc: `npm i <URL tarball adtrue-ui-<phiên bản>.tgz>` (gói `@adtrue/ui`: CSS, JS, font, icon, tài liệu AI và lệnh `adtrue-ui check`).
- Next.js / React: `pnpm add <URL tarball của @adtrue/react, @adtrue/css, @adtrue/js, @adtrue/icons>` (danh sách URL ở trang Tải về).
- Drupal, Go, CodeIgniter, HTML tĩnh: giải nén zip dist vào `vendor/`, nạp `adtrue.css`.
- Cho AI của dự án: chạy `adtrue-ui init` một lần ở gốc repo; lệnh ghi khối quy tắc vào `AGENTS.md`, skill Claude Code `adtrue-ui` và rule Cursor.
- Phát hành bản mới: `pnpm changeset`, `pnpm release:version`, ghi `CHANGELOG.md`, rồi push tag `v<phiên bản>` (workflow `release.yml` tạo GitHub Release).

## Phát triển

```bash
corepack enable
pnpm install
pnpm check
```

## Bản quyền

© ATT Việt Nam. Bảo lưu mọi quyền. Mã nguồn được công khai để tham khảo; không cấp phép sử dụng lại, sao chép hay phân phối khi chưa có văn bản đồng ý của công ty.
