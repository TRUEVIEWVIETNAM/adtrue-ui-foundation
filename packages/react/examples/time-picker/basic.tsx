import { TimePicker } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="tp-1">Giờ phát</label>
      <TimePicker id="tp-1" name="time" defaultValue="08:00" />
    </div>
  );
}
