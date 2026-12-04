# Bản 1.8.1: góp ý Transcoder về 1.8.0 và input file (thiết kế ngắn)

Ngày: 2026-12-04. Trạng thái: đã duyệt trong hội thoại ("Duyệt, làm A").
Nguồn: `dooh-transcoder/docs/reports/2026-12-04-adtrue-ui-1.8.0-feedback.md` và ảnh chụp ô "File video" của người dùng.

## Vì sao

1. **Bảng trong `at-card--flush` vẫn viền đôi dưới 768px.** Ở màn hẹp, bảng xếp mỗi `tbody tr` thành một thẻ con: viền 1px, bo góc, cách nhau 12px. Thẻ flush không có padding, nên viền dòng nằm sát viền thẻ ngoài, và dòng cuối để thừa khe 12px trước đáy thẻ.
2. **`at-stats` tự vẽ khung,** nên đặt trong thẻ cũng ra viền đôi. Docs chưa nói gì về việc này.
3. **`at-input` gắn lên `<input type="file">`** vẫn hiện nút xám mặc định của trình duyệt, lạc khỏi hệ thống.

## Mục tiêu

1. **Bảng trong thẻ flush ở màn hẹp:** dưới 768px, `.at-table:not(.at-table--no-stack)` trong `at-card--flush` (cùng 4 selector của quy tắc 1.8.0) có các dòng thành danh sách phẳng:
   - `tbody tr` không có viền quanh, không bo góc, margin 0;
   - mỗi dòng chỉ có `border-bottom` 1px border, dòng cuối không có;
   - `padding: var(--at-space-3) var(--at-space-5)`, cho chữ thẳng hàng với `at-card__header` (padding ngang `space-5`).

   Bảng ngoài thẻ vẫn giữ kiểu thẻ con như cũ.
2. **`at-stats` trong thẻ flush:** `.at-card--flush > .at-stats` và `.at-card--flush > .at-card__body > .at-stats` không có viền ngoài, không bo góc. Các đường kẻ giữa ô vẫn giữ. Docs của stat-strip thêm một dòng "không dùng khi": đặt trong thân `at-card` thường (thẻ có padding). Trong thẻ thì dùng `at-card--flush`.
3. **Input file (cách A):** chỉ dùng CSS, markup không đổi. Trong `.at-input[type="file"]`:
   - **Ô:** `padding: var(--at-space-1)`, `cursor: pointer`.
   - **Nút `::file-selector-button`** theo kiểu nút light của AdTRUE:
     - nền `--at-color-primary-light`, chữ `--at-color-primary-light-text`;
     - không viền, `border-radius: var(--at-radius-sm)`;
     - cao 26px (36px của ô trừ 4px đệm và viền hai bên, để ô vẫn đúng 36px; ban đầu định 28px), padding ngang `space-3`, cách chữ bên cạnh `space-3`;
     - chữ cỡ sm, đậm medium, font của hệ thống;
     - hover dùng `--at-color-primary-light-hover`.
   - **Khi disabled:** nút nền `surface-subtle`, chữ muted.

   Chữ "Choose File / No file chosen" vẫn do trình duyệt quyết, theo ngôn ngữ của trình duyệt (giới hạn đã chấp nhận). Input thêm ví dụ "File" trong trang Input.

## Không làm

- Không làm component File input mới có chữ tiếng Việt (cách B, để cho 1.9 nếu cần).
- Không đổi kiểu thẻ con của bảng nằm ngoài thẻ.

## Ràng buộc

- Bản patch 1.8.1. Không đổi tên, không bỏ class.
- WCAG AA: chữ trên nút light đạt 4.5:1, đã có sẵn trong token.
- TDD. `pnpm check` phải xanh.

## Các cách đã cân nhắc

- **Input file:**
  - A, CSS cho `::file-selector-button`: đã chọn.
  - B, component mới có JS: để sau.
- **`at-stats`:**
  - chỉ thêm docs: không đủ, Transcoder vẫn phải tự lo bố cục;
  - bỏ khung trong thẻ flush, kèm docs: đã chọn, nhất quán với bảng.

## Để người làm tự quyết

- Cách viết selector cho dòng cuối (`:last-child`).
- Tên ví dụ input file và nội dung test.
