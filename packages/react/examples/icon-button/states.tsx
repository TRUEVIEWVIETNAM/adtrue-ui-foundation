import { IconButton, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack direction="row" gap={1}>
      <IconButton label="Đóng" icon="close" size="sm" />
      <IconButton label="Tải xuống" icon="download" variant="secondary" />
      <IconButton label="Xoá" icon="delete" size="lg" disabled />
    </Stack>
  );
}
