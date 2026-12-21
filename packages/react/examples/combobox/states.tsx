import { Combobox } from "@adtrue/react";

const options = ["Vincôm Bà Triệu · LED 01", "Aeon Tân Phú · Kiosk 03", "Big C Đà Nẵng · LCD 12", "Royal City · LCD 04"];

export default function Example() {
  return (
    <>
    <div className="at-field">
      <label className="at-field__label" htmlFor="cb-2">Màn hình</label>
      <Combobox id="cb-2" options={options} placeholder="Gõ để tìm…" defaultValue="Aeon Tân Phú · Kiosk 03" />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="cb-ro">Chỉ đọc</label>
      <Combobox id="cb-ro" options={["Aeon Tân Phú · Kiosk 03", "Royal City · LCD 04"]} defaultValue="Aeon Tân Phú · Kiosk 03" readOnly />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="cb-inv">Màn hình lỗi</label>
      <Combobox id="cb-inv" options={["Aeon Tân Phú · Kiosk 03"]} defaultValue="Không có" aria-invalid="true" aria-describedby="cb-inv-e" />
      <p className="at-field__error" id="cb-inv-e">Chọn một màn hình trong danh sách.</p>
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="cb-dis">Đã khoá</label>
      <Combobox id="cb-dis" options={["Royal City · LCD 04"]} defaultValue="Royal City · LCD 04" disabled />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="cb-busy">Đang tải gợi ý</label>
      <Combobox id="cb-busy" options={["Vincom Bà Triệu · LED 01"]} defaultValue="Vinc" loading />
    </div>
    </>
  );
}
