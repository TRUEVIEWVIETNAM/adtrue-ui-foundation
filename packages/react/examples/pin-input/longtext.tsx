import { PinInput } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="pin-3" data-at-longtext="">Mã xác thực gồm 6 số đã được gửi tới địa chỉ email quản trị viên của tài khoản</label>
      <PinInput id="pin-3" length={6} />
    </div>
  );
}
