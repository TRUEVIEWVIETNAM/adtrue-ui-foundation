---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/react": minor
---

Góp ý AdTRUE Cloud đợt 3, nhóm G: component mới `at-preset` (đề xuất của pilot).

- `at-preset` (React `Preset`, `PresetItem`; behavior `preset`): hàng nút điền sẵn giá trị hay dùng cho một hoặc vài ô của form (7 ngày tới, Sáng, T2–T6). Mỗi nút mang `data-at-preset-values` (JSON, khoá là `name` của ô trong `<form>` gần nhất). Bấm thì JS đặt giá trị (qua `setValue` của date / time / date range picker khi ô thuộc picker), phát `input` và `change`, giữ focus ở nút và phát `at:apply { values }` (React `onApply`). `aria-pressed` theo giá trị đang có trong ô, kể cả khi người dùng sửa tay. Không JS thì khối ẩn (`data-at-js-only`).
- Chỉnh so với đề xuất: mục cao 36px (`--sm` 32px, `--tiles` 52px, điện thoại 44px), bo 8px; mục chưa khớp là nút viền như `at-btn`, hover xám; mục đang khớp nền tím nhạt, viền primary, có dấu check, không tô đặc; dòng phụ ghi khoảng bằng gạch ngang en (`15/12 – 21/12`), không dùng "→"; lý do nút bị khoá viết trong dòng phụ.
- `ai/decision-tree.md`: "điền sẵn giá trị cho ô của form → preset"; chọn một khung giờ để xem: tối đa 5 dùng segmented, nhiều hơn dùng quick filter. Tabs, segmented, quick filter và chip thêm dòng "không dùng khi" trỏ sang preset; dòng của tabs không còn gợi ý pills cho khoảng thời gian. Guide Forms thêm quy tắc về giá trị hay dùng của một ô.
