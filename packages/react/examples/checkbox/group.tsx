import { Checkbox, CheckboxGroup } from "@adtrue/react";

export default function Example() {
  return (
    <CheckboxGroup legend="Màn hình phát">
      <Checkbox label="Vincom Bà Triệu · LED 01" name="screens" value="led-01" defaultChecked />
      <Checkbox label="Royal City · LCD 04" name="screens" value="lcd-04" />
      <Checkbox label="Times City · LED 02" name="screens" value="led-02" />
    </CheckboxGroup>
  );
}
