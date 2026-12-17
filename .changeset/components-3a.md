---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/lint": minor
"@adtrue/react": minor
---

Bổ sung component và pattern, đợt 3a (bước 3 của lộ trình, spec `2026-12-17-missing-components-design.md`).

- Component mới: Link, Text, Inline loading, Toggletip, Popconfirm, Result; React có `Link`, `Text`, `InlineLoading`, `Toggletip`, `Popconfirm`, `Result`.
- Pattern mới: Overflow content, Status indicators (kèm bộ trạng thái chuẩn của AdTRUE).
- Trang Coverage: đối chiếu từng component của Ant Design và Carbon với AdTRUE (đã có, đợt nào, hay bỏ và vì sao). Meta component có trường `refs`; trang component có dòng "Equivalents".
- `@adtrue/js`: behavior `text` (đặt `title` khi chữ bị cắt), `toggletip`, `popconfirm`; overlay dạng `<details>` đóng khi bấm `[data-at-close]` và hiện `[data-at-js-only]` bên trong.
- `@adtrue/lint`: AT-LINK-01 (link mở tab mới), AT-TEXT-01 (nút chép, `--at-lines`), AT-RESULT-01 (Result cần tiêu đề và bước tiếp theo).
- Icon mới: `external-link`.
