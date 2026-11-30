import { Radio, RadioGroup } from "@adtrue/react";

export default function Example() {
  return (
    <RadioGroup legend="Chọn">
      <Radio label={<span data-at-longtext="">Một</span>} name="o3" />
    </RadioGroup>
  );
}
