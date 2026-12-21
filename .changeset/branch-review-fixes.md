---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/react": minor
---

Sửa các lỗi tìm thấy khi rà cả nhánh trước khi phát hành.

- **Bảng có dòng mở rộng:** dòng thêm vào sau khi gắn behavior (dữ liệu tải sau, phân trang, `DataTable` React) có nút mở rộng chạy được và dòng chi tiết đóng sẵn.
- **Tree select:** trình đọc màn hình đọc tên ô kèm các mục đã chọn; danh sách đóng khi Tab ra khỏi ô.
- **Cascader:** Space trên mục có mục con mở cột con như Enter, không còn chọn nửa chừng.
- **`<select>` chỉ xem:** chặn Alt+↓ và F4 (mở danh sách gốc trên Windows); nếu giá trị vẫn đổi thì trả lại như cũ.
- **Mentions, Combobox:** danh sách đóng khi Tab ra khỏi ô.
- **Popconfirm:** phần tử mới `at-popconfirm__error` (`role="alert"`). React `Popconfirm` giữ popover mở và hiện lời lỗi khi `onConfirm` bị từ chối, nhận prop `error`, và gọi `onOpenChange(false)` khi tự đóng sau khi xác nhận.
- Mốc "không còn khuyên dùng" của `error-page` và `at-media--processing` / `--error` là 1.19.0 (bản phát hành tới), có test giữ mốc này khớp với phiên bản sắp ra.
