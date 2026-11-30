import { DatePicker } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="dp-3" data-at-longtext="">Ngày bắt đầu</label>
      <DatePicker id="dp-3" name="start" defaultValue="2026-11-30" />
    </div>
  );
}
