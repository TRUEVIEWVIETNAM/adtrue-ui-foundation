import { Fieldset } from "@adtrue/react";

export default function Example() {
  return (
    <Fieldset legend={<span data-at-longtext="">Cấu hình phát cho toàn bộ hệ thống màn hình ngoài trời khu vực miền Bắc trong dịp Tết</span>}>
      <div className="at-field">
        <label className="at-field__label" htmlFor="fs-5">Tên</label>
        <input className="at-input" id="fs-5" />
      </div>
    </Fieldset>
  );
}
