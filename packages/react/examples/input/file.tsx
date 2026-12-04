import { Input, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={2}>
      <Input type="file" aria-label="File video" accept="video/mp4" />
      <Input type="file" aria-label="File khoá" disabled />
    </Stack>
  );
}
