import { TimePicker } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="tp-2">Giờ phát</label>
      <TimePicker id="tp-2" name="time" defaultValue="08:00" />
    </div>
  );
}
