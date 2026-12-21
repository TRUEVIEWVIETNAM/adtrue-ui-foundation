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
      <div className="at-field">
        <label className="at-field__label" htmlFor="mp-ro">Chỉ đọc</label>
        <MonthPicker id="mp-ro" defaultValue="2026-11" readOnly />
      </div>
      <div className="at-field">
        <label className="at-field__label" htmlFor="mp-inv">Tháng lỗi</label>
        <MonthPicker id="mp-inv" defaultValue="2020-01" aria-invalid="true" aria-describedby="mp-inv-e" />
        <p className="at-field__error" id="mp-inv-e">Chỉ chọn được từ tháng này.</p>
      </div>
    </>
  );
}
