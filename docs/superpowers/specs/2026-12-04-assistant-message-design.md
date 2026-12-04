# Tin nhắn trợ lý gọn kiểu Claude Code (thiết kế ngắn)

Ngày: 2026-12-04. Trạng thái: chờ duyệt. Đi cùng bản 1.8.0 (xem `2026-12-04-transcoder-feedback-1.8-design.md`).

## Vì sao

Người dùng nhìn ví dụ Chat (`chat/examples/basic.html`) thấy tin nhắn của trợ lý "còn xấu":
- mỗi bước gọi công cụ là một hộp viền rộng hết cột;
- câu trả lời, file card và hai hàng meta / nút nằm chồng lên nhau, cách đều 12px;
- mắt không biết đâu là câu trả lời chính.

Hướng đã chọn (mockup trong hội thoại 2026-12-04): giống Claude Code / Codex. Các bước là dòng chữ trơn, không hộp, không đường kẻ dòng thời gian. Câu trả lời là phần nổi nhất.

## Mục tiêu

1. **Bước gọi công cụ (`at-tool-call`) là một dòng chữ trơn.** Bỏ viền, bỏ nền và bỏ khoảng 8px giữa các bước. Dòng có thứ tự:
   - icon trạng thái;
   - tên dễ đọc, đậm vừa ("Tìm màn hình");
   - tên hàm bằng font mono, màu nhạt;
   - "· thời gian";
   - chevron nhỏ, quay xuống khi mở.

   Phần mở ra (`__detail`) không có khung. Nó thụt lề cho thẳng với chữ sau icon, chữ mono cỡ xs, màu muted.
2. **Trạng thái của bước** được thể hiện bằng hình icon, không bằng chấm màu:
   - `done`: dấu `check`, màu success;
   - `running`: `at-spinner` cỡ nhỏ, màu primary;
   - `error`: `alert-circle`, màu danger.

   Chữ trạng thái vẫn có trong DOM. Ở `done` nó là `at-sr-only`. Ở `error` và `running` nó hiện ra ("Lỗi: …", "đang chạy…"). Như vậy vẫn không phân biệt bằng màu đơn thuần.
3. **Phần tử mới `at-tool-call__title`** chứa tên dễ đọc, và không bắt buộc. Không có title thì dòng chỉ hiện tên hàm, nhưng tên hàm khi đó dùng màu chữ thường. React có prop `title` (bỏ `title` khỏi HTMLAttributes, như đã làm với `name`).
4. **Nội dung chữ (`at-prose`) luôn có dấu đầu dòng.** Thêm `list-style: disc` cho `ul` và `decimal` cho `ol`. Lý do: CSS preflight kiểu Tailwind (`ol, ul, menu { list-style: none }`) đang xoá chúng. Đã kiểm tra trên trang docs, rule đến từ `_astro/common.*.css`. Trang của dự án dùng Tailwind cũng sẽ gặp lỗi này.
5. **Avatar trợ lý:** vẫn tròn và có viền, icon đổi sang màu primary (`--at-color-primary` hoặc màu chữ primary-light, miễn đạt 3:1). Icon do người dùng component chọn. Ví dụ giữ `robot`.
6. **Chân tin nhắn trợ lý gồm một hàng:** `__meta` ("Trợ lý · 09:13") bên trái, `__actions` (copy, like / dislike) bên phải. Nút màu muted. Làm bằng grid của `.at-message`, không đổi markup. Tin nhắn người dùng giữ nguyên.
7. **File card:**
   - ô icon thành `at-theme-icon at-theme-icon--light` (32px, nền primary nhạt);
   - nút tải về thành icon-btn nhỏ có `aria-label`; bản có chữ "Tải về" vẫn dùng được;
   - giữ viền.

   Ví dụ Chat dùng icon `table` như hiện tại.
8. **Khoảng cách trong thân tin nhắn trợ lý:**
   - nhóm bước → câu trả lời: 8px;
   - giữa các khối khác: 12px như cũ;
   - chân tin nhắn cách thân: 8px.
9. **Cập nhật ví dụ và docs:**
   - ví dụ `tool-call` (basic, states, longtext), `chat` (basic, states, longtext), `message` có tin nhắn trợ lý và các bản React song song;
   - meta (elements thêm `title`; a11y; mistake "đừng đặt hộp viền quanh bước");
   - chạy `pnpm ai`;
   - changeset ghi vào 1.8.0.

## Không làm

- Không gộp các bước thành một dòng "Đã dùng 2 công cụ" (hướng A, không chọn).
- Không có đường kẻ dòng thời gian (hướng B cũ).
- Không có bong bóng quanh câu trả lời (hướng C).
- Không tô màu icon file theo loại (xlsx xanh, pdf đỏ…). Người dùng component tự thêm màu theme-icon nếu muốn.
- Không thêm hành vi JS cho nút copy. Ví dụ chỉ đặt nút.

## Ràng buộc

- Giữ markup cũ của `at-tool-call` (thiếu `__title` vẫn hiện đúng). Không đổi tên class.
- WCAG AA:
  - tên hàm màu muted trên nền phải đạt 4.5:1;
  - icon trạng thái phải đạt 3:1;
  - focus của `summary` vẫn thấy rõ.
- Không tải tài nguyên ngoài. Icon lấy từ sprite có sẵn (`check`, `alert-circle`, `chevron-right` đã có), spinner dùng `at-spinner`.
- Tên component và mục bằng tiếng Anh, nội dung docs bằng tiếng Việt. TDD. `pnpm check` phải xanh.

## Các cách đã cân nhắc

- **Sửa thẳng kiểu mặc định của `at-tool-call` và `at-message--assistant`. Đã chọn (quyết định của tôi).** Mọi nơi đang dùng chat, kể cả Transcoder, tự đẹp lên khi nâng bản, không phải sửa markup. Cái giá là ai đang thích kiểu hộp viền sẽ mất nó. Chấp nhận được vì đây là bản minor có changeset ghi rõ, và kiểu cũ chính là thứ người dùng thấy xấu.
- **Thêm biến thể `at-tool-call--plain`, giữ hộp viền làm mặc định.** Không ai bị đổi giao diện, nhưng mặc định vẫn là kiểu xấu và ai cũng phải nhớ thêm class. Không chọn.
- **Component mới (`at-agent-step`).** Sạch nhưng trùng vai trò với `tool-call` và buộc phải chuyển markup. Không chọn.

## Để người làm tự quyết

- Mã CSS chính xác: grid của chân tin nhắn, cách thụt lề `__detail` theo bề rộng icon, chevron xoay bằng `[open]`.
- Tên dễ đọc trong ví dụ, ví dụ: "Tìm màn hình", "Xuất báo cáo", "Gửi lệnh".
- Test Playwright đi kèm. Tối thiểu:
  - bước không có viền;
  - icon đúng theo `data-state`;
  - `ul` trong prose có `disc` dù có preflight;
  - meta và actions cùng hàng;
  - tương phản ở cả sáng và tối.
