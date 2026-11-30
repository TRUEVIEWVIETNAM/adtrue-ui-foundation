import { SegmentedControl } from "@adtrue/react";

export default function Example() {
  return (
    <SegmentedControl
      label="Khoảng thời gian"
      name="s3"
      defaultIndex={0}
      options={[{ label: <span data-at-longtext="">Hôm nay</span> }, { label: "Bảy ngày qua" }]}
    />
  );
}
