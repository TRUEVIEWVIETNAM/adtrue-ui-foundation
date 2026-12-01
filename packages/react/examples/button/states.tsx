import { Button, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack direction="row" wrap gap={2}>
      <Button variant="filled" size="sm">Nhỏ</Button>
      <Button variant="filled">Vừa</Button>
      <Button variant="filled" size="lg">Lớn</Button>
      <Button variant="filled" disabled>Không khả dụng</Button>
      <Button variant="filled" loading>Đang lưu</Button>
    </Stack>
  );
}
