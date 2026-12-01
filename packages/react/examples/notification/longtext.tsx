import { Notification } from "@adtrue/react";

export default function Example() {
  return (
    <Notification color="primary" icon="calendar-time" title={<span data-at-longtext="">Lịch phát cho toàn bộ màn hình ngoài trời khu vực miền Bắc đã được cập nhật</span>} withCloseButton>
      Các thay đổi sẽ áp dụng từ ngày mai cho tất cả chiến dịch đang chạy và chiến dịch đã lên lịch.
    </Notification>
  );
}
