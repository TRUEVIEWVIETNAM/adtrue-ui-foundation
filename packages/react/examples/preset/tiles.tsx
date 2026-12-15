import { Preset, PresetItem, TimePicker } from "@adtrue/react";

export default function Example() {
  return (
    <form className="at-stack at-stack--gap-4" action="#">
      <Preset label="Giờ phát" labelId="pr-4-label" tiles>
        <PresetItem values={{ from_time: "00:00", to_time: "23:59" }} hint="00:00 – 23:59">Cả ngày</PresetItem>
        <PresetItem values={{ from_time: "06:00", to_time: "12:00" }} hint="06:00 – 12:00">Sáng</PresetItem>
        <PresetItem values={{ from_time: "12:00", to_time: "18:00" }} hint="12:00 – 18:00">Chiều</PresetItem>
        <PresetItem values={{ from_time: "18:00", to_time: "23:59" }} hint="18:00 – 23:59">Tối</PresetItem>
      </Preset>
      <div className="at-stack at-stack--row at-stack--wrap">
        <div className="at-field"><label className="at-field__label" htmlFor="pr-4-from_time">Từ giờ</label><TimePicker id="pr-4-from_time" name="from_time" step={30} defaultValue="00:00" /></div>
        <div className="at-field"><label className="at-field__label" htmlFor="pr-4-to_time">Đến giờ</label><TimePicker id="pr-4-to_time" name="to_time" step={30} defaultValue="23:59" /></div>
      </div>
    </form>
  );
}
