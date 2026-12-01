import { PinInput } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="pin-2">Mã PIN</label>
      <PinInput id="pin-2" name="pin" length={4} defaultValue="2026" />
    </div>
  );
}
