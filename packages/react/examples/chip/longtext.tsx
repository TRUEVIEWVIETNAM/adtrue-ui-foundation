import { Chip, ChipGroup } from "@adtrue/react";

export default function Example() {
  return (
    <ChipGroup legend="Khu vực">
      <Chip name="regions" value="north" defaultChecked><span data-at-longtext="">Các tỉnh miền Bắc và trung du, miền núi phía Bắc</span></Chip>
      <Chip name="regions" value="south">Miền Nam</Chip>
    </ChipGroup>
  );
}
