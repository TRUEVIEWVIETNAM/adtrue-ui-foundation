import { Chip, ChipGroup, FormField, FormFieldError, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <ChipGroup legend="Biến thể khi chọn">
        <Chip name="v1" value="a" defaultChecked>Filled</Chip>
        <Chip name="v2" value="a" variant="light" defaultChecked>Light</Chip>
        <Chip name="v3" value="a" variant="outline" defaultChecked>Outline</Chip>
        <Chip name="v4" value="a" color="success" defaultChecked>Thành công</Chip>
        <Chip name="v5" value="a" disabled>Đã khoá</Chip>
      </ChipGroup>
      <ChipGroup legend="Chọn một">
        <Chip type="radio" size="sm" name="one" value="day" defaultChecked>Ngày</Chip>
        <Chip type="radio" size="sm" name="one" value="week">Tuần</Chip>
        <Chip type="radio" size="sm" name="one" value="month">Tháng</Chip>
      </ChipGroup>
      <ChipGroup legend="Nền tảng (chỉ đọc)">
        <Chip name="pf-ro" value="web" readOnly defaultChecked>Web</Chip>
        <Chip name="pf-ro" value="ios" readOnly>iOS</Chip>
      </ChipGroup>
      <FormField>
        <ChipGroup legend="Nền tảng mục tiêu" aria-describedby="chip-err">
          <Chip name="pf-inv" value="web" invalid aria-describedby="chip-err">Web</Chip>
          <Chip name="pf-inv" value="ios" invalid aria-describedby="chip-err">iOS</Chip>
        </ChipGroup>
        <FormFieldError id="chip-err">Chọn ít nhất một nền tảng.</FormFieldError>
      </FormField>
    </Stack>
  );
}
