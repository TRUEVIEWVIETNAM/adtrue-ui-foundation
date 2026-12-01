import { DateTimePicker } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <div className="at-field">
        <label className="at-field__label" htmlFor="dt-2">Chưa chọn</label>
        <DateTimePicker id="dt-2" />
      </div>
      <div className="at-field">
        <label className="at-field__label" htmlFor="dt-3">Đã khoá</label>
        <DateTimePicker id="dt-3" defaultValue="2026-12-24T20:00" disabled />
      </div>
    </>
  );
}
