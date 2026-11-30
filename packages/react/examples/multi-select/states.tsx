import { MultiSelect } from "@adtrue/react";

const options = ["Hà Nội", "TP.HCM", "Đà Nẵng", "Cần Thơ", "Hải Phòng"].map((label) => ({ label }));

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="ms-2">Khu vực</label>
      <MultiSelect id="ms-2" label="Khu vực" name="regions" options={options} defaultValue={["Hà Nội", "Đà Nẵng"]} />
    </div>
  );
}
