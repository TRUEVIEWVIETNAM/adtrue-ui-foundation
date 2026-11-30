import { Stack, StatusDot } from "@adtrue/react";

export default function Example() {
  return (
    <Stack as="ul" gap={1} aria-label="Trạng thái">
      <StatusDot as="li" status="success">Online</StatusDot>
      <StatusDot as="li" status="danger">Offline 3 giờ</StatusDot>
      <StatusDot as="li" status="warning">Lỗi file</StatusDot>
      <StatusDot as="li" status="info">Đang cập nhật</StatusDot>
      <StatusDot as="li" status="neutral">Chưa kích hoạt</StatusDot>
    </Stack>
  );
}
