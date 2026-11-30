import { Combobox } from "@adtrue/react";

const options = ["Vincôm Bà Triệu · LED 01", "Aeon Tân Phú · Kiosk 03", "Big C Đà Nẵng · LCD 12", "Royal City · LCD 04"];

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="cb-3" data-at-longtext="">Màn hình</label>
      <Combobox id="cb-3" options={options} placeholder="Gõ để tìm…" />
    </div>
  );
}
