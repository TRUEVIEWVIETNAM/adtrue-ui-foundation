import { MonthPicker } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <div className="at-field">
        <label className="at-field__label" htmlFor="mp-2">Chưa chọn</label>
        <MonthPicker id="mp-2" />
      </div>
      <div className="at-field">
        <label className="at-field__label" htmlFor="mp-3">Đã khoá</label>
        <MonthPicker id="mp-3" defaultValue="2026-11" disabled />
      </div>
    </>
  );
}
