import { Checkbox, CheckboxGroup, Preset, PresetItem } from "@adtrue/react";

const DAYS = ["Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy", "Chủ nhật"];

export default function Example() {
  return (
    <form className="at-stack at-stack--gap-3" action="#">
      <CheckboxGroup legend="Ngày mở cửa">
        {DAYS.map((d, i) => <Checkbox key={d} label={d} name="days" value={String(i + 1)} defaultChecked={i < 5} />)}
      </CheckboxGroup>
      <Preset label="Chọn nhanh:" labelId="pr-5-label" size="sm" inline>
        <PresetItem values={{ days: ["1", "2", "3", "4", "5", "6", "7"] }}>Mọi ngày</PresetItem>
        <PresetItem values={{ days: ["1", "2", "3", "4", "5"] }}>T2–T6</PresetItem>
        <PresetItem values={{ days: ["6", "7"] }}>T7, CN</PresetItem>
      </Preset>
    </form>
  );
}
