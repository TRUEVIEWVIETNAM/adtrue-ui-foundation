import { DatePicker } from "@adtrue/react";

export default function Example() {
  return (
    <>
    <div className="at-field">
      <label className="at-field__label" htmlFor="dp-2">Ngày bắt đầu</label>
      <DatePicker id="dp-2" name="start" />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="dp-ro">Chỉ đọc</label>
      <DatePicker id="dp-ro" name="start-ro" defaultValue="2026-12-24" readOnly />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="dp-inv">Ngày lỗi</label>
      <DatePicker id="dp-inv" defaultValue="2026-12-01" aria-invalid="true" aria-describedby="dp-inv-e" />
      <p className="at-field__error" id="dp-inv-e">Ngày bắt đầu phải sau hôm nay.</p>
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="dp-dis">Đã khoá</label>
      <DatePicker id="dp-dis" defaultValue="2026-12-24" disabled />
    </div>
    </>
  );
}
