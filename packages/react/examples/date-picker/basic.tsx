import { DatePicker } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="dp-1">Ngày bắt đầu</label>
      <DatePicker id="dp-1" name="start" defaultValue="2026-11-30" />
    </div>
  );
}
