import { Spinner, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack as="p" direction="row" gap={2}>
      <Spinner />
      <span data-at-longtext="">Đang tải</span>
    </Stack>
  );
}
