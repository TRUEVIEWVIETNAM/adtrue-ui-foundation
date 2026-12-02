# App shell vừa màn hình (`at-shell--fit`)

Ngày: 2026-12-01. Cỡ việc: thay đổi nhỏ.

## Vì sao

Ở `screens/assistant.html`, khi cuộn đến cuối trang, thanh bên bị đẩy lên khoảng 58px (mất logo, hở đáy). Nguyên nhân: `.at-chat` có `height: 100%`, tức cao bằng cả `.at-shell__main`, trong khi phía trên nó còn page header. Vì vậy chat tràn khỏi `main` đúng bằng chiều cao header. Thanh bên `position: sticky` chỉ bám trong phạm vi `.at-shell`, nên bị đẩy lên khi cuộn qua phần tràn.

Ý muốn của người dùng: trang chat phải vừa khít màn hình, chỉ danh sách tin nhắn cuộn, ô nhập luôn nằm dưới đáy (kiểu ChatGPT / Slack).

## Mục tiêu

- Thêm modifier `at-shell--fit`: shell cao đúng `100dvh`, trang không cuộn. `main` là cột flex: các phần tử con giữ chiều cao tự nhiên, còn `.at-chat` chiếm phần còn lại và tự cuộn bên trong `.at-chat__log`.
- Không sửa `.at-chat`. Trong shell fit, phần tử con cuối của `main` có `flex: 1 1 0`, ghi đè `height: 100%` của chat, nên chat đặt ngoài shell fit (trong drawer, card hay stack) vẫn hoạt động như cũ. (Điều chỉnh lúc lập kế hoạch: ban đầu định bỏ `height: 100%` của chat, nhưng làm vậy có thể làm hỏng những chỗ đang dùng chat.)
- `screens/assistant.html` dùng `at-shell--fit`.
- React: `AppShell` có prop `fit` (boolean) để thêm class.
- Meta, lint, `ai/` (sinh lại bằng `pnpm ai`): khai báo modifier này và ghi rõ "trang chat hoặc trang cần vừa màn hình thì dùng `at-shell--fit`".

## Không làm

- Không sửa cơ chế sticky của thanh bên. Nó đúng khi nội dung không tràn.
- Không tự nhận diện bằng `:has()` (cách B đã bị loại).
- Không thay đổi hành vi của trang thường, cũng như của drawer trên điện thoại.

## Ràng buộc

- Tiền tố `at-`, viết test trước, `pnpm check` phải xanh.
- Trên điện thoại (dưới 768px): dùng `100dvh` để không bị che khi bàn phím ảo hiện. Topbar vẫn nằm trên cùng.

## Các cách đã cân nhắc

- **A. Modifier `at-shell--fit` (đã chọn):** rõ ràng, dùng lại được cho các trang toàn màn hình khác (bản đồ, trình sửa lịch phát). Đổi lại, người dùng phải nhớ thêm class, và lint cùng tài liệu AI sẽ nhắc.
- **B. Tự nhận diện bằng `:has(> .at-chat)`:** không cần class, nhưng hành vi ngầm, hỏng khi chat nằm trong `div` bọc ngoài, và chỉ giải quyết riêng cho chat.
- **C. `calc(100vh - …)` cho chat:** dựa vào con số cố định, header xuống dòng là lại tràn. Đã loại.

## Kiểm thử

- Playwright, desktop 1024×768 trên `assistant.html`: cuộn trang không làm thay đổi gì (`scrollHeight` bằng chiều cao viewport), thanh bên có `top = 0`, ô nhập nằm trọn trong viewport, `.at-chat__log` có thể cuộn.
- Playwright trên điện thoại: ô nhập nằm trong viewport.
- Test React: `<AppShell fit>` render ra class `at-shell--fit`.

## Để người làm tự quyết

- Tên chính xác của các selector phụ trong `main` khi ở chế độ fit, và cách xử lý padding.
- Có cần cập nhật `assistant-panel.html` hay không (chat dạng panel, không nằm trong shell fit). Chỉ sửa nếu bị ảnh hưởng bởi việc bỏ `height: 100%`.
