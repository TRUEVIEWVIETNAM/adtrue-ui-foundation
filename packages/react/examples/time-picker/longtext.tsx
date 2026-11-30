import { TimePicker } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="tp-3" data-at-longtext="">Giờ phát</label>
      <TimePicker id="tp-3" name="time" defaultValue="08:00" />
    </div>
  );
}
