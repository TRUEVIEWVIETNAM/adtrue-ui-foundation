import { MonthPicker } from "@adtrue/react";

export default function Example() {
  return (
    <form>
      <div className="at-field">
        <label className="at-field__label" htmlFor="mp-1">Kỳ báo cáo</label>
        <MonthPicker id="mp-1" name="month" defaultValue="2026-12" />
      </div>
    </form>
  );
}
