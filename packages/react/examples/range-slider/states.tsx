import { RangeSlider } from "@adtrue/react";

export default function Example() {
  return (
    <RangeSlider legend="Đã khoá" min={0} max={100} defaultValue={[20, 80]} disabled />
  );
}
