import { QuickFilter, QuickFilterItem } from "@adtrue/react";

export default function Example() {
  return (
    <QuickFilter label="Nhóm màn hình">
      <QuickFilterItem href="?group=" current count="1.284">Tất cả</QuickFilterItem>
      <QuickFilterItem href="?group=1" count={36}><span data-at-longtext="">Vincom Bà Triệu</span></QuickFilterItem>
      <QuickFilterItem href="?group=2" count={128}>Aeon Mall Long Biên</QuickFilterItem>
    </QuickFilter>
  );
}
