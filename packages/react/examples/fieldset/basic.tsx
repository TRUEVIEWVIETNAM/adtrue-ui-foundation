import { Fieldset } from "@adtrue/react";

export default function Example() {
  return (
    <Fieldset legend="Thông tin chiến dịch">
      <div className="at-field">
        <label className="at-field__label" htmlFor="fs-1">Tên chiến dịch</label>
        <input className="at-input" id="fs-1" defaultValue="Khuyến mãi Tết" />
      </div>
    </Fieldset>
  );
}
