import { Slider } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <label htmlFor="sl-1">Âm lượng</label>
      <Slider id="sl-1" min={0} max={100} defaultValue={60} />
    </>
  );
}
