import { SegmentedControl } from "@adtrue/react";

export default function Example() {
  return (
    <SegmentedControl
      label="Khoảng thời gian"
      name="s1"
      defaultIndex={0}
      options={[{ label: "Ngày" }, { label: "Tuần" }, { label: "Tháng" }]}
    />
  );
}
