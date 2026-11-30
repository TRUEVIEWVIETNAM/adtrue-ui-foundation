import { Radio, RadioGroup } from "@adtrue/react";

export default function Example() {
  return (
    <RadioGroup legend="Hướng màn hình">
      <Radio label="Ngang" name="o1" defaultChecked />
      <Radio label="Dọc" name="o1" />
    </RadioGroup>
  );
}
