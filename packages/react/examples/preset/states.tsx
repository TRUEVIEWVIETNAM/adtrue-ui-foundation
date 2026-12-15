import { DatePicker, Input, Preset, PresetItem } from "@adtrue/react";

export default function Example() {
  return (
    <form className="at-stack at-stack--gap-4" action="#">
      <Preset label="Thời hạn hợp đồng" labelId="pr-2-label">
        <PresetItem values={{ contract_end: "2027-06-30" }} hint="đến 30/06/2027">6 tháng</PresetItem>
        <PresetItem values={{ contract_end: "2027-12-31" }} hint="đến 31/12/2027">1 năm</PresetItem>
        <PresetItem values={{ contract_end: "2028-12-31" }} hint="Vượt hạn mức của gói hiện tại" disabled>2 năm</PresetItem>
      </Preset>
      <div className="at-field"><label className="at-field__label" htmlFor="pr-2-end">Ngày hết hạn</label><DatePicker id="pr-2-end" name="contract_end" defaultValue="2027-06-30" /></div>
      <Preset label="Mức âm lượng" labelId="pr-3-label" size="sm">
        <PresetItem values={{ volume: "0" }}>Tắt tiếng</PresetItem>
        <PresetItem values={{ volume: "50" }}>Vừa</PresetItem>
        <PresetItem values={{ volume: "100" }}>Tối đa</PresetItem>
      </Preset>
      <div className="at-field"><label className="at-field__label" htmlFor="pr-3-volume">Âm lượng (%)</label><Input id="pr-3-volume" type="number" name="volume" min={0} max={100} defaultValue={50} /></div>
    </form>
  );
}
