import { Notification } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <Notification loading title="Đang tải nội dung">Video sẽ sẵn sàng trong vài phút.</Notification>
      <Notification color="danger" icon="alert-triangle" title="Lỗi đồng bộ" withCloseButton>Không kết nối được LED 07.</Notification>
      <Notification color="warning" title="Sắp hết dung lượng" withCloseButton>Còn 2 GB trên máy chủ nội dung.</Notification>
      <Notification color="info" title="Bảo trì">Hệ thống bảo trì lúc 23:00.</Notification>
    </>
  );
}
