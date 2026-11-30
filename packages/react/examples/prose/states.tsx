import { Prose } from "@adtrue/react";

export default function Example() {
  return (
    <Prose>
      <p>Các bước tạo lịch phát:</p>
      <ol><li>Chọn playlist</li><li>Chọn màn hình hoặc nhóm màn hình</li><li>Đặt khung giờ và ngày</li></ol>
      <p>Xem thêm ở <a href="#">hướng dẫn lịch phát</a>.</p>
      <hr />
      <p><em>Lưu ý:</em> lịch trùng giờ sẽ bị từ chối.</p>
    </Prose>
  );
}
