import { Feedback, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={2}>
      <Feedback defaultValue="up" />
      <Feedback defaultValue="down" />
    </Stack>
  );
}
