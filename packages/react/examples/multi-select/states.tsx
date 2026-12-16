import { MultiSelect } from "@adtrue/react";

const options = ["Hà Nội", "TP.HCM", "Đà Nẵng", "Cần Thơ", "Hải Phòng"].map((label) => ({ label }));

export default function Example() {
  return (
    <>
    <div className="at-field">
      <label className="at-field__label" htmlFor="ms-2">Khu vực</label>
      <MultiSelect id="ms-2" label="Khu vực" name="regions" options={options} defaultValue={["Hà Nội", "Đà Nẵng"]} />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="ms-3">Khu vực phát</label>
      <MultiSelect id="ms-3" label="Khu vực phát" name="regions-required" options={[{ label: "Hà Nội" }, { label: "TP.HCM" }, { label: "Đà Nẵng" }]} invalid aria-describedby="ms-3-error" />
      <p className="at-field__error" id="ms-3-error">Chọn ít nhất một khu vực.</p>
    </div>
    </>
  );
}
