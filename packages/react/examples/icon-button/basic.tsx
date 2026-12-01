import { IconButton, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack direction="row" gap={1}>
      <IconButton label="Sửa" icon="pencil" />
      <IconButton label="Thêm thao tác" icon="dots-vertical" />
    </Stack>
  );
}
