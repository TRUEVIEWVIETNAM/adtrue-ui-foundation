import { MonthPicker } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="mp-4" data-at-longtext="">Kỳ đối soát doanh thu với đối tác cung cấp màn hình khu vực miền Nam</label>
      <MonthPicker id="mp-4" defaultValue="2026-01" />
    </div>
  );
}
