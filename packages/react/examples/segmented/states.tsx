import { FormField, FormFieldError, SegmentedControl, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <SegmentedControl
        label="Khoảng thời gian"
        name="s2"
        defaultIndex={1}
        options={[{ label: "Bật" }, { label: "Tắt" }, { label: "Khoá", disabled: true }]}
      />
      <SegmentedControl label="Đơn vị (chỉ đọc)" name="s-ro" readOnly options={[{ label: "Ngày" }, { label: "Tuần" }]} />
      <FormField>
        <SegmentedControl label="Kênh" name="s-inv" defaultIndex={-1} invalid aria-describedby="seg-err" options={[{ label: "Web" }, { label: "App" }]} />
        <FormFieldError id="seg-err">Chọn một kênh.</FormFieldError>
      </FormField>
    </Stack>
  );
}
