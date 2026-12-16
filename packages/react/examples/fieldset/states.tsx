import { Fieldset } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <Fieldset legend="Nền nhạt" variant="filled">
        <div className="at-field">
          <label className="at-field__label" htmlFor="fs-2">Ghi chú</label>
          <input className="at-input" id="fs-2" />
        </div>
      </Fieldset>
      <Fieldset legend="Không khung" variant="unstyled">
        <div className="at-field">
          <label className="at-field__label" htmlFor="fs-3">Mã</label>
          <input className="at-input" id="fs-3" />
        </div>
      </Fieldset>
      <Fieldset legend="Đã khoá" disabled>
        <div className="at-field">
          <label className="at-field__label" htmlFor="fs-4">Tên</label>
          <input className="at-input" id="fs-4" defaultValue="LED 01" />
        </div>
      </Fieldset>
      <Fieldset legend="Khung giờ phát" aria-invalid="true" aria-describedby="fs-5-e">
        <div className="at-field">
          <label className="at-field__label" htmlFor="fs-5">Giờ bắt đầu</label>
          <input className="at-input" id="fs-5" aria-invalid="true" aria-describedby="fs-5-e" defaultValue="25:00" />
          <p className="at-field__error" id="fs-5-e">Chọn giờ từ 00:00 đến 23:59.</p>
        </div>
      </Fieldset>
    </>
  );
}
