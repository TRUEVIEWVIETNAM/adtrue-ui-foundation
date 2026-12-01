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
    </>
  );
}
