import { Chip, ChipGroup } from "@adtrue/react";

export default function Example() {
  return (
    <>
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
    </>
  );
}
