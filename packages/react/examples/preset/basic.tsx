import { DatePicker, Preset, PresetItem } from "@adtrue/react";

export default function Example() {
  return (
    <form className="at-stack at-stack--gap-4" action="#">
      <Preset label="Chọn nhanh" labelId="pr-1-label">
        <PresetItem values={{ start: "2026-12-15", end: "2026-12-21" }} hint="15/12 – 21/12">7 ngày tới</PresetItem>
        <PresetItem values={{ start: "2026-12-15", end: "2026-12-31" }} hint="15/12 – 31/12">Hết tháng này</PresetItem>
        <PresetItem values={{ start: "2027-01-01", end: "2027-01-31" }} hint="01/01 – 31/01">Tháng sau</PresetItem>
        <PresetItem values={{ start: "2026-12-15", end: "2027-01-13" }} hint="15/12 – 13/01">30 ngày tới</PresetItem>
      </Preset>
      <div className="at-stack at-stack--row at-stack--wrap">
        <div className="at-field"><label className="at-field__label" htmlFor="pr-1-start">Từ ngày</label><DatePicker id="pr-1-start" name="start" defaultValue="2026-12-15" /></div>
        <div className="at-field"><label className="at-field__label" htmlFor="pr-1-end">Đến hết ngày</label><DatePicker id="pr-1-end" name="end" defaultValue="2026-12-21" /></div>
      </div>
    </form>
  );
}
