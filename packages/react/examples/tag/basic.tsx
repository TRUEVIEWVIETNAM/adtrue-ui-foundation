import { Stack, Tag } from "@adtrue/react";

export default function Example() {
  return (
    <Stack as="p" direction="row" wrap gap={2}>
      <Tag removeLabel="Bỏ Hà Nội">Hà Nội</Tag>
      <Tag removeLabel="Bỏ LED">LED</Tag>
    </Stack>
  );
}
