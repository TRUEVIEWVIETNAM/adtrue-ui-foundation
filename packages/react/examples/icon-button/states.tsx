import { IconButton, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack direction="row" gap={1}>
      <IconButton label="Đóng" icon="x" size="sm" />
      <IconButton label="Tải xuống" variant="default" icon="download" />
      <IconButton label="Xoá" icon="trash" size="lg" disabled />
      <IconButton label="Đang tải xuống" variant="default" icon="download" loading />
    </Stack>
  );
}
