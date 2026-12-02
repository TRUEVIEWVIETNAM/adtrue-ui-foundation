import { FormField, FormFieldHint, FormFieldLabel, Search, Select, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <Stack direction="row" wrap justify="between" gap={2}>
        <span>Trái</span>
        <span>Phải</span>
      </Stack>
      <Stack direction="row" wrap align="end" gap={3}>
        <Search label="Tìm màn hình" inputProps={{ placeholder: "Tìm màn hình…" }} />
        <FormField>
          <FormFieldLabel htmlFor="stack-status">Trạng thái</FormFieldLabel>
          <Select id="stack-status" name="status" aria-describedby="stack-status-h"><option>Tất cả</option><option>Online</option><option>Offline</option></Select>
          <FormFieldHint id="stack-status-h">Lọc theo trạng thái</FormFieldHint>
        </FormField>
      </Stack>
    </>
  );
}
