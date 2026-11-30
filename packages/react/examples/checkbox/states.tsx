import { Checkbox, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={2}>
      <Checkbox label="Chưa chọn" />
      <Checkbox label="Đã chọn" defaultChecked />
      <Checkbox label="Không khả dụng" disabled />
    </Stack>
  );
}
