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
      <div className="at-field">
        <label className="at-field__label" htmlFor="dt-ro">Chỉ đọc</label>
        <DateTimePicker id="dt-ro" defaultValue="2026-12-24T20:00" readOnly />
      </div>
      <div className="at-field">
        <label className="at-field__label" htmlFor="dt-inv">Thời điểm lỗi</label>
        <DateTimePicker id="dt-inv" defaultValue="2026-01-01T08:00" aria-invalid="true" aria-describedby="dt-inv-e" />
        <p className="at-field__error" id="dt-inv-e">Thời điểm đã qua.</p>
      </div>
    </>
  );
}
