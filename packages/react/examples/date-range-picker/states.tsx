import { DateRangePicker } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <DateRangePicker id="dr-2" legend="Khoảng ngày" />
      <DateRangePicker id="dr-ro" legend="Khoảng ngày (chỉ đọc)" nameFrom="from-ro" nameTo="to-ro" defaultValue={{ from: "2026-12-01", to: "2026-12-31" }} fieldProps={{ readOnly: true }} />
      <div className="at-field">
        <DateRangePicker id="dr-inv" legend="Khoảng ngày lỗi" nameFrom="from-inv" nameTo="to-inv" defaultValue={{ from: "2026-12-31", to: "2026-12-01" }} fieldProps={{ "aria-invalid": true, "aria-describedby": "dr-inv-e" }} />
        <p className="at-field__error" id="dr-inv-e">Ngày kết thúc phải sau ngày bắt đầu.</p>
      </div>
      <DateRangePicker id="dr-dis" legend="Đã khoá" nameFrom="from-dis" nameTo="to-dis" defaultValue={{ from: "2026-12-01", to: "2026-12-31" }} fieldProps={{ disabled: true }} />
    </>
  );
}
