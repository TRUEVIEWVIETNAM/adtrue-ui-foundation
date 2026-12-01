import { DateTimePicker } from "@adtrue/react";

export default function Example() {
  return (
    <form>
      <div className="at-field">
        <label className="at-field__label" htmlFor="dt-1">Bắt đầu phát</label>
        <DateTimePicker id="dt-1" name="start" defaultValue="2026-12-01T09:30" />
      </div>
    </form>
  );
}
