import { SegmentedControl } from "@adtrue/react";

export default function Example() {
  return (
    <SegmentedControl
      label="Khoảng thời gian"
      name="s2"
      defaultIndex={1}
      options={[{ label: "Bật" }, { label: "Tắt" }, { label: "Khoá", disabled: true }]}
    />
  );
}
