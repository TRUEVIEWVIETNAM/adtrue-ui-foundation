import { DateTimePicker } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="dt-4" data-at-longtext="">Thời điểm kết thúc phát cho toàn bộ màn hình trong chiến dịch khuyến mãi cuối năm</label>
      <DateTimePicker id="dt-4" defaultValue="2026-12-31T23:59" />
    </div>
  );
}
