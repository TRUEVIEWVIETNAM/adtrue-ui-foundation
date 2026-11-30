import { Radio, RadioGroup } from "@adtrue/react";

export default function Example() {
  return (
    <RadioGroup legend="Trạng thái">
      <Radio label="Khả dụng" name="o2" />
      <Radio label="Không khả dụng" name="o2" disabled />
    </RadioGroup>
  );
}
