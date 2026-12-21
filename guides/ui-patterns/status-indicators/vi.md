## Mục đích

Một màn hình ở trung tâm thương mại mất kết nối, một chiến dịch chờ duyệt, một lần đồng bộ chạy nền. Người dùng hành động dựa trên các trạng thái này, nên mỗi trạng thái phải trông giống nhau ở mọi màn và đọc được mà không cần màu. Trang này nói component nào hiện loại trạng thái nào, và chốt bộ trạng thái chuẩn của AdTRUE cùng màu và icon.

## Cấu tạo

| Trạng thái của… | Component | Ví dụ |
|---|---|---|
| Hệ thống, luôn thay đổi (màn hình online hay offline) | [Status dot](/components/status-dot/) `at-status` | "Đang phát", "Mất kết nối 3 giờ" |
| Một bản ghi, do người đổi (chiến dịch, lịch phát) | [Badge](/components/badge/) `at-badge` | "Chờ duyệt", "Đã lên lịch" |
| Cả trang hoặc một nhóm bản ghi | [Alert](/components/alert/) `at-alert` | "3 màn hình đang mất kết nối" |
| Một thao tác người dùng vừa bắt đầu | [Inline loading](/components/inline-loading/) `at-inline-loading` | "Đang đồng bộ…", "Đã lưu lúc 14:30" |

### Bộ trạng thái chuẩn của AdTRUE

| Trạng thái | Màu | Icon Tabler | Component |
|---|---|---|---|
| Đang phát | success | `player-play` | status dot (màn hình), badge (chiến dịch) |
| Tạm dừng | gray (status dot: neutral) | `player-pause` | status dot, badge |
| Lỗi phát | danger | `alert-circle` | status dot, badge |
| Mất kết nối | danger | `wifi-off` | status dot |
| Nháp | gray | `pencil` | badge |
| Chờ duyệt | warning | `clock` | badge |
| Đã duyệt | info | `circle-check` | badge |
| Từ chối | danger | `x` | badge |
| Đã lên lịch | info | `calendar-time` | badge |
| Kết thúc | gray | `player-stop` | badge |

Chữ hiện ra đúng là tên trạng thái ở trên; thêm chi tiết phía sau khi có ích ("Mất kết nối 3 giờ"). Icon trên badge là tuỳ chọn, dùng khi trạng thái đứng riêng (đầu trang chi tiết).

## Quy tắc

- **Không bao giờ chỉ dựa vào màu: trạng thái nào cũng có chữ, icon là phần thêm.** Khoảng 1 trên 12 nam giới không phân biệt được chấm xanh với chấm đỏ.
- **Dùng bảng chuẩn ở trên; cùng một trạng thái thì cùng màu và cùng tên ở mọi màn.** Người dùng học "vàng = đang chờ ai đó" một lần và đọc được ở mọi nơi.
- **Tối đa 5 màu trạng thái trên một màn** (success, warning, danger, info, gray). Nhiều màu hơn thì màu hết mang nghĩa; primary dành cho hành động và mục đang chọn, không bao giờ cho trạng thái.
- **Chọn component theo thứ mà trạng thái thuộc về.** Badge cho một màn hình vài phút lại mất kết nối là coi trạng thái hệ thống như trạng thái bản ghi; status dot cho "Chờ duyệt" che mất việc có người phải hành động.
- **Trạng thái cần xử lý thì nói phải làm gì hoặc dẫn tới chỗ làm.** "Mất kết nối" trong alert có link tới các màn hình.
- **Trạng thái đổi trong lúc trang đang mở thì báo nhẹ nhàng.** Inline loading có `role="status"`; status dot cập nhật trực tiếp nằm trong vùng `aria-live="polite"`.

## Nên và không nên

<!-- example: screen-status -->

<!-- example: record-badges -->

<!-- example: page-alert -->

<!-- example: inline-progress -->

<!-- example: color-only -->

<!-- example: off-standard -->

## Trợ năng

- Chữ trạng thái là chữ thật, không chỉ là màu hay icon; chấm và icon có `aria-hidden`.
- Cặp màu đạt WCAG AA: chữ của badge nền nhạt và của status 4.5:1, chấm 3:1 so với nền.
- Thay đổi trực tiếp dùng `role="status"` hoặc vùng `aria-live="polite"`; đừng báo từng nhịp tín hiệu của màn hình, chỉ báo thay đổi mà người dùng cần xử lý.

## Mở rộng

- **Trạng thái mới:** trước hết kiểm xem mười trạng thái ở trên có cái nào khớp không. Nếu thật sự mới, chọn một trong năm màu theo nghĩa (success xong hoặc đang chạy, warning đang chờ, danger thất bại, info đã lên kế hoạch, gray không hoạt động), một icon Tabler, và thêm vào bảng này trước khi phát hành.
- **Trạng thái có tiến độ** (đang tải lên 40%): dùng [Progress](/components/progress/) cạnh badge, không thêm màu mới.
- **Trạng thái trong biểu đồ:** dùng đúng màu của trạng thái như ở đây, để cột đỏ và badge đỏ cùng một nghĩa.
