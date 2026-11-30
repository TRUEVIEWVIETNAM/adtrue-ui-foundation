import { Combobox } from "@adtrue/react";

const options = ["Vincôm Bà Triệu · LED 01", "Aeon Tân Phú · Kiosk 03", "Big C Đà Nẵng · LCD 12", "Royal City · LCD 04"];

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="cb-2">Màn hình</label>
      <Combobox id="cb-2" options={options} placeholder="Gõ để tìm…" defaultValue="Aeon Tân Phú · Kiosk 03" />
    </div>
  );
}
