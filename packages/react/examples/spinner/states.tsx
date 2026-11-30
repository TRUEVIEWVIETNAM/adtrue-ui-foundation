import { Spinner, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack as="p" direction="row" gap={3}>
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" />
    </Stack>
  );
}
