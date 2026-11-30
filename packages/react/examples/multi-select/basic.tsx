import { MultiSelect } from "@adtrue/react";

const options = ["Hà Nội", "TP.HCM", "Đà Nẵng", "Cần Thơ", "Hải Phòng"].map((label) => ({ label }));

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="ms-1">Khu vực</label>
      <MultiSelect id="ms-1" label="Khu vực" name="regions" options={options} />
    </div>
  );
}
