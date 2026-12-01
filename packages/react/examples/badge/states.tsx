import { Badge, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack as="p" direction="row" wrap gap={2}>
      <Badge>Nháp</Badge>
      <Badge color="success">Đang phát</Badge>
      <Badge color="warning">Sắp hết hạn</Badge>
      <Badge color="danger">Lỗi file</Badge>
      <Badge color="info">Mới</Badge>
    </Stack>
  );
}
