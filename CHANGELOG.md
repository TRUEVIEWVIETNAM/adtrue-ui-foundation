# Nhật ký thay đổi

Mọi gói `@adtrue/*` chung một số phiên bản. Mỗi bản phát hành có trên GitHub Releases kèm tarball từng gói và file zip dist.

## 1.0.0 (2026-12-01)

Bản phát hành đầu tiên. Giao diện lấy cảm hứng từ [Mantine UI](https://mantine.dev), giữ màu AdTRUE; Mantine chỉ là nguồn tham khảo, không phải thư viện phụ thuộc.

- Phong cách Mantine: control cao 36px (5 cỡ 28–52px), bo góc 8px (thang 4–16px), khoảng cách thoáng, chữ thân và bảng 14px, thẻ có bóng nhẹ; biến thể và màu là hai trục (`variant` × `color`: filled, light, outline, subtle / default; primary, success, warning, danger, info, gray).
- Token mới: `size-control-*`, `radius-xs`…`xl`, `shadow-xs`…`xl`, bộ `color-<c>-light / -light-hover / -light-text / -filled / -filled-hover / -on-filled` cho mọi màu kể cả `gray`. Token cũ đã bỏ có trong `migrate-map.json`.
- Icon: Tabler Icons (outline, stroke 1.5, MIT, kèm `icons/LICENSE`), dùng tên của Tabler; `adtrue-ui check` (luật `AT-ICON-01`) gợi ý tên mới cho tên cũ.
- 18 component mới: number input, password input, pin input, tags input, chip, range slider, date-time picker, month picker, fieldset, accordion, indicator, theme icon, ring progress, kbd, spoiler, hover card, loading overlay, notification (Autocomplete của Mantine là `combobox`). Mỗi trang component có link tới component Mantine tương ứng.
- Cài đặt: tarball từng gói trên GitHub Releases (không có trên npm) hoặc `adtrue-ui-dist-1.0.0.zip` cho dự án render phía server; zip có `VERSION` và `manifest.json` (mã băm từng file), CSS / JS mở đầu bằng `/*! AdTRUE UI 1.0.0 */`, đọc được lúc chạy qua `AdtrueUI.version` và `--at-version`.
- Cho AI của dự án: `adtrue-ui init` cài khối quy tắc vào `AGENTS.md`, skill Claude Code `adtrue-ui` và rule Cursor; `@adtrue/lint/stylelint` và `@adtrue/lint/eslint` chạy cùng bộ quy tắc với `adtrue-ui check`.
- Eval: 4 đề (chuyển trang Drupal 7 từ Tabler, trang danh sách Drupal có lọc và phân trang, form Next.js, khối cài đặt Go không JavaScript); kết quả trong `evals/results/`.
- Docs có trang Tải về và Nhật ký thay đổi; mọi trang có bản tiếng Anh.

## 0.2.0 (2026-11-30)

Bản xem trước đầu tiên, chưa phát hành.

- Token sáng / tối, font Inter, bộ icon tự host, theme Tailwind v4.
- `@adtrue/css` và `@adtrue/js`: khoảng 70 component chạy không cần JavaScript, kể cả bộ Agent kit (chat, composer, tool call, file…).
- `@adtrue/react`: component React ra đúng markup của bản HTML.
- 10 màn demo (HTML và Next.js), sáng / tối, desktop / điện thoại.
- Bộ file cho AI (`ai/`): quy tắc có mã, token, component, pattern trang, công thức cho từng stack, hướng dẫn chuyển từ Tabler / Bootstrap.
- `adtrue-ui check`, kể cả `--migrate` để chuyển dần từ Tabler / Bootstrap.
