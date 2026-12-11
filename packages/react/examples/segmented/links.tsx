import { SegmentedControl } from "@adtrue/react";

export default function Example() {
  return (
    <SegmentedControl
      label="Khoảng thời gian"
      options={[
        { label: "Ngày", href: "?range=day" },
        { label: "Tuần", href: "?range=week" },
        { label: "Tháng", href: "?range=month" },
      ]}
    />
  );
}
