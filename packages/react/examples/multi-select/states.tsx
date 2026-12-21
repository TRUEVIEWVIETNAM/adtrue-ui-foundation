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
    <div className="at-field">
      <label className="at-field__label" htmlFor="ms-ro">Khu vực đã duyệt (chỉ đọc)</label>
      <MultiSelect id="ms-ro" label="Khu vực đã duyệt (chỉ đọc)" name="regions-ro" options={[{ label: "Hà Nội" }, { label: "TP.HCM" }, { label: "Đà Nẵng" }]} defaultValue={["Hà Nội", "Đà Nẵng"]} readOnly />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="ms-off">Khu vực (đang khoá)</label>
      <MultiSelect id="ms-off" label="Khu vực (đang khoá)" name="regions-off" options={[{ label: "Hà Nội" }, { label: "TP.HCM" }, { label: "Đà Nẵng" }]} defaultValue={["Hà Nội"]} disabled />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="ms-busy">Đang tải khu vực</label>
      <MultiSelect id="ms-busy" label="Đang tải khu vực" name="regions-busy" options={[{ label: "Hà Nội" }, { label: "TP.HCM" }]} defaultValue={["Hà Nội"]} loading />
    </div>
    </>
  );
}
