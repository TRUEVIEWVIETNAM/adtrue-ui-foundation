# Nhật ký thay đổi

Mọi gói `@adtrue/*` chung một số phiên bản. Mỗi bản phát hành có trên GitHub Releases kèm tarball từng gói và file zip dist.

## 1.0.0 (2026-11-30)

Bản phát hành đầu tiên.

- Cài đặt: tarball từng gói trên GitHub Releases (không có trên npm) hoặc `adtrue-ui-dist-1.0.0.zip` cho dự án render phía server; zip có `VERSION` và `manifest.json` (mã băm từng file), CSS / JS mở đầu bằng `/*! AdTRUE UI 1.0.0 */`, đọc được lúc chạy qua `AdtrueUI.version` và `--at-version`.
- Cho AI của dự án: `adtrue-ui init` cài khối quy tắc vào `AGENTS.md`, skill Claude Code `adtrue-ui` và rule Cursor; `@adtrue/lint/stylelint` và `@adtrue/lint/eslint` chạy cùng bộ quy tắc với `adtrue-ui check`.
- Eval: 4 đề (chuyển trang Drupal 7 từ Tabler, trang danh sách Drupal có lọc và phân trang, form Next.js, khối cài đặt Go không JavaScript) đều qua lint, axe WCAG 2.1 AA và không cuộn ngang ở 360 px; kết quả trong `evals/results/`.
- Sửa nhờ eval: `DatePicker` / `DateRangePicker` của React gửi được ngày khi chưa có JavaScript; phân trang có trạng thái trang đầu / cuối và giữ bộ lọc; thêm nhóm ô chọn (`at-checkbox__group`, `CheckboxGroup`); tài liệu cho AI bổ sung theo phản hồi của các agent.
- Docs có trang Tải về và Nhật ký thay đổi; mọi trang có bản tiếng Anh.

## 0.2.0 (2026-11-30)

Bản xem trước đầu tiên, chưa phát hành.

- Token sáng / tối, font Inter, bộ icon tự host, theme Tailwind v4.
- `@adtrue/css` và `@adtrue/js`: khoảng 70 component chạy không cần JavaScript, kể cả bộ Agent kit (chat, composer, tool call, file…).
- `@adtrue/react`: component React ra đúng markup của bản HTML.
- 10 màn demo (HTML và Next.js), sáng / tối, desktop / điện thoại.
- Bộ file cho AI (`ai/`): quy tắc có mã, token, component, pattern trang, công thức cho từng stack, hướng dẫn chuyển từ Tabler / Bootstrap.
- `adtrue-ui check`, kể cả `--migrate` để chuyển dần từ Tabler / Bootstrap.
