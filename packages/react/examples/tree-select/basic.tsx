import { TreeSelect } from "@adtrue/react";
import { screenTree } from "../_shared/screen-tree";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="ts-1">Màn hình</label>
      <TreeSelect id="ts-1" name="screens[]" label="Màn hình" items={screenTree()} placeholder="Chọn màn hình" searchPlaceholder="Tìm màn hình" />
    </div>
  );
}
