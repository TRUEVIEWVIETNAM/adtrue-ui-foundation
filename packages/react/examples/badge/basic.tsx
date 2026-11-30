import { Badge, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack as="p" direction="row" wrap gap={2}>
      <Badge>Nháp</Badge>
      <Badge status="success">Đang phát</Badge>
      <Badge status="warning">Sắp hết hạn</Badge>
      <Badge status="danger">Lỗi file</Badge>
      <Badge status="info">Mới</Badge>
    </Stack>
  );
}
