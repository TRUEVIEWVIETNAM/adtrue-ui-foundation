import { Button, InlineLoading, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack direction="row" gap={3}>
      <Button variant="filled">Lưu lịch phát</Button>
      <InlineLoading status="loading">Đang lưu…</InlineLoading>
    </Stack>
  );
}
