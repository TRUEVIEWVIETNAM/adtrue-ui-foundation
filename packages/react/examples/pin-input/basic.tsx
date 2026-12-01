import { PinInput } from "@adtrue/react";

export default function Example() {
  return (
    <form>
    <div className="at-field">
      <label className="at-field__label" htmlFor="pin-1">Mã xác thực</label>
      <PinInput id="pin-1" aria-describedby="pin-1-h" name="otp" length={6} pattern="[0-9]*" />
      <p className="at-field__hint" id="pin-1-h">Mã gồm 6 số, gửi tới số điện thoại của bạn.</p>
    </div>
    </form>
  );
}
