import { TreeSelect } from "@adtrue/react";

const items = [
  {
    value: "toa-a",
    label: "Toà A",
    children: [
      { value: "tang-1", label: "Tầng 1", children: [{ value: "sanh", label: "Sảnh" }, { value: "thang-may", label: "Thang máy" }] },
      { value: "tang-2", label: "Tầng 2", children: [{ value: "hanh-lang", label: "Hành lang" }, { value: "phong-hop", label: "Phòng họp (đang bảo trì)" }] },
    ],
  },
];

export default function Example() {
  return (
    <form>
      <div className="at-field">
        <label className="at-field__label" htmlFor="ts-n">Vị trí phát</label>
        <TreeSelect id="ts-n" name="targets[]" label="Vị trí phát" checkMode="node" items={items} placeholder="Chọn vị trí" />
      </div>
    </form>
  );
}
