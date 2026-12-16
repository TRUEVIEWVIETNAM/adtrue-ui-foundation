import { TimePicker } from "@adtrue/react";

export default function Example() {
  return (
    <>
    <div className="at-field">
      <label className="at-field__label" htmlFor="tp-2">Giờ phát</label>
      <TimePicker id="tp-2" name="time" defaultValue="08:00" />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="tp-ro">Chỉ đọc</label>
      <TimePicker id="tp-ro" name="time-ro" defaultValue="08:00" readOnly />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="tp-inv">Giờ lỗi</label>
      <TimePicker id="tp-inv" defaultValue="23:50" aria-invalid="true" aria-describedby="tp-inv-e" />
      <p className="at-field__error" id="tp-inv-e">Giờ phát phải trước 22:00.</p>
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="tp-dis">Đã khoá</label>
      <TimePicker id="tp-dis" defaultValue="08:00" disabled />
    </div>
    </>
  );
}
