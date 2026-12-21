import { PinInput } from "@adtrue/react";

export default function Example() {
  return (
    <>
    <div className="at-field">
      <label className="at-field__label" htmlFor="pin-2">Mã PIN</label>
      <PinInput id="pin-2" name="pin" length={4} defaultValue="2026" />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="pin-ro">Chỉ đọc</label>
      <PinInput id="pin-ro" name="pin-ro" length={4} defaultValue="2026" readOnly autoComplete={undefined} />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="pin-inv">Mã PIN sai</label>
      <PinInput id="pin-inv" name="pin-inv" length={4} defaultValue="1234" aria-invalid="true" aria-describedby="pin-inv-e" autoComplete={undefined} />
      <p className="at-field__error" id="pin-inv-e">Mã PIN không đúng.</p>
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="pin-dis">Đã khoá</label>
      <PinInput id="pin-dis" name="pin-dis" length={4} defaultValue="2026" disabled autoComplete={undefined} />
    </div>
    </>
  );
}
