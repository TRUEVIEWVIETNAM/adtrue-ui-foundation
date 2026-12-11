import { Combobox } from "@adtrue/react";

const options = [
  { value: "hn-1", label: "Vincom Bà Triệu · LED 01", group: "Hà Nội" },
  { value: "hn-2", label: "Royal City · LCD 04", group: "Hà Nội" },
  { value: "hcm-1", label: "Aeon Tân Phú · Kiosk 03", group: "TP.HCM" },
  { value: "dn-1", label: "Big C Đà Nẵng · LCD 12", group: "Đà Nẵng" },
];

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="cb-sel">Vị trí phát</label>
      <Combobox id="cb-sel" name="location" options={options} placeholder="Gõ để tìm vị trí…" />
    </div>
  );
}
