---
"@adtrue/css": patch
"@adtrue/js": patch
"@adtrue/tokens": patch
"@adtrue/icons": patch
"@adtrue/react": patch
"@adtrue/lint": patch
---

Sửa hai lỗi của 1.10.0: `AT-ACTIONS-01` chỉ đếm các nút trong hàng thao tác (con trực tiếp của `at-page-header__actions` / `at-card__actions`, hoặc của `at-stack` / `at-button-group` đặt thẳng trong đó), nên không còn cảnh báo nhầm khi có nút mở menu "Thao tác" (`summary.at-btn`), hộp xác nhận hay popover; `InputProps` của React trở lại là `interface`, nên các dự án dùng `interface X extends InputProps` lại biên dịch được (`actions` và `suffix` không dùng chung, chỉ ghi trong chú thích), và bảng props của Input trong docs có lại `suffix` và có thêm `actions`. Ngoài ra, gỡ behavior `data-at-reveal` thì ô trở về `type` ban đầu và nút trở về trạng thái `disabled` ban đầu; docs tiếng Anh của Input, Password input và Stat strip có lại các dòng "dùng khi" / "không dùng khi" còn thiếu. Recipe, trang Getting started / Download, màn demo HTML và hướng dẫn cho AI giờ nạp `adtrue.min.css` thay cho `adtrue.css` (cùng nội dung, nhỏ hơn khoảng 25% sau nén); `adtrue.css` giữ lại để đọc và debug.
