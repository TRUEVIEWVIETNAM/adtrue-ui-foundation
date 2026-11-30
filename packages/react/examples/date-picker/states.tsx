import { DatePicker } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="dp-2">Ngày bắt đầu</label>
      <DatePicker id="dp-2" name="start" />
    </div>
  );
}
