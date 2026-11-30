import { Button, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack direction="row" wrap gap={2}>
      <Button variant="primary" size="sm">Nhỏ</Button>
      <Button variant="primary">Vừa</Button>
      <Button variant="primary" size="lg">Lớn</Button>
      <Button variant="primary" disabled>Không khả dụng</Button>
      <Button variant="primary" loading>Đang lưu</Button>
    </Stack>
  );
}
