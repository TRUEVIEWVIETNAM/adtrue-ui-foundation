import { TreeSelect } from "@adtrue/react";
import { screenTree } from "../_shared/screen-tree";

const label = "Màn hình phát chiến dịch Tết Nguyên Đán 2027 tại các trung tâm thương mại";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="ts-l" data-at-longtext="">{label}</label>
      <TreeSelect id="ts-l" name="screens[]" label={label} items={screenTree("Royal City · Sảnh chính tầng B1, cạnh lối vào siêu thị Vinmart · LCD 04")} defaultValue={["royal"]} placeholder="Chọn màn hình" searchPlaceholder="Tìm màn hình" />
    </div>
  );
}
