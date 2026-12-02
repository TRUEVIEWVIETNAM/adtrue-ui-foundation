# Viền ô nhập nhạt theo Mantine

Ngày: 2026-12-02. Cỡ: thay đổi nhỏ. Sửa token `color-border-input` và nới quy tắc 3:1 trong AGENTS.md cho viền ô nhập.

## Vì sao
PO thấy viền mặc định của ô nhập (input, textarea...) quá đậm. Token `--at-color-border-input` đang là `#8a8a94` (3.42:1 trên nền trắng), chọn đậm để đạt quy tắc "đồ hoạ 3:1". Muốn nhạt thật sự thì không thể giữ 3:1: ngưỡng 3:1 thấp nhất (~`#949494`) gần như không khác màu hiện tại. PO xem mockup ba mức và chọn mức giống Mantine (Mantine dùng `#ced4da`, ~1.5:1).

## Mục tiêu / không làm / không được xảy ra
- Mục tiêu: viền nghỉ của mọi control dùng `border-input` nhạt như Mantine, ở cả chế độ sáng lẫn tối.
- Không làm: đổi viền hover (`border-strong`, `#71717a`, 4.83:1), viền focus (primary + vòng focus) hay viền lỗi (danger).
- Không được xảy ra: checkbox, radio, switch bị nhạt theo. Chúng dùng `border-strong` nên không bị ảnh hưởng, và phải giữ nguyên như vậy.

## Các hướng đã cân nhắc
- **A. `#d4d4d8` (neutral-300), 1.48:1, giống Mantine (PO chọn).** Nhìn nhẹ nhất. Đổi lại, người thị lực kém khó thấy ranh giới ô hơn. Hover và focus vẫn rõ.
- B. `#a1a1aa` (neutral-400), 2.56:1. Nhẹ vừa phải. PO không chọn.
- C. Giữ `#8a8a94`, 3.42:1. Không giải quyết được việc "quá đậm".

## Thiết kế
- `semantic.tokens.json`: `border-input` sáng `{color.neutral.300}` (`#d4d4d8`), tối `{color.neutral.700}` (`#3f3f46`, 1.7:1 trên surface tối `#18181b`). *(Người viết chọn giá trị tối sao cho tỉ lệ gần với bản sáng, giống cách Mantine làm ở chế độ tối.)*
- Sửa `usage` của token: bỏ "(3:1 on surface)" và "checkboxes, radios". Ghi: "resting outline of inputs, selects, textareas, default buttons and chips (Mantine-light, below 3:1; hover uses border-strong)".
- Các control đổi theo vì đang dùng token này: input, textarea, select, multi-select, tags-input, search, number-input (vạch chia nút tăng/giảm), date-range-picker, chip, và nút `at-btn` / `at-icon-btn--default` biến thể default. Mantine cũng dùng chung một màu viền cho nút default, nên đây là điều mong muốn chứ không phải tác dụng phụ.
- AGENTS.md và spec Mantine (dòng 260): ghi rõ ngoại lệ, kiểu "3:1 viền focus và đồ hoạ; viền nghỉ của ô nhập (`border-input`) được phép dưới 3:1 theo Mantine (quyết định 2026-12-02)".
- Chạy `pnpm ai` để sinh lại `ai/`. Docs trang Color tự đọc từ token.

## Test (viết trước)
- `packages/tokens/test/values.test.ts`: bỏ cặp `["border-input", "surface"]` khỏi `graphicPairs`. Thêm test ghim giá trị: `color-border-input` sáng là `#d4d4d8`, tối là `#3f3f46`. Thêm test `border-strong` vẫn ≥3:1 (đã có sẵn).
- `pnpm check` xanh.

## Để người làm tự quyết
Câu chữ chính xác của ghi chú ngoại lệ trong AGENTS.md và `usage` của token.

## Bổ sung (2026-12-02, sau 1.2.0): bỏ hover viền
PO thấy viền hover (`border-strong`, `#71717a`) cũng quá đậm so với viền nghỉ mới. PO chọn bỏ hẳn hover như Mantine thay vì hover nhạt `#a1a1aa`.
- `input.css`, `textarea.css`, `select.css`: bỏ rule `:hover { border-color: var(--at-color-border-strong) }`. Viền chỉ đổi khi focus (primary + vòng focus) hoặc lỗi.
- `border-input` `usage` ghi "no hover change"; `border-strong` bỏ "input border on hover". AGENTS.md cập nhật ngoại lệ.
- Test: `packages/css/test/browser/inputs.spec.ts` "hovering an input keeps its resting border".
