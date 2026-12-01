import { RangeSlider } from "@adtrue/react";

export default function Example() {
  return (
    <form>
      <RangeSlider legend="Khung giờ phát" min={0} max={24} step={1} defaultValue={[8, 22]} nameFrom="from" nameTo="to" unit=" h" />
    </form>
  );
}
