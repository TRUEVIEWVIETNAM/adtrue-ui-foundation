import { Progress, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={3}>
      <Progress value={100} aria-label="Xong" />
      <Progress value={5} aria-label="Mới bắt đầu" />
    </Stack>
  );
}
