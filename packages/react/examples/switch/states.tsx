import { Stack, Switch } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={2}>
      <Switch label="Tắt" />
      <Switch label="Bật" defaultChecked />
      <Switch label="Không khả dụng" disabled />
    </Stack>
  );
}
