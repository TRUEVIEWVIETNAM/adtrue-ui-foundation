import { TreeSelect } from "@adtrue/react";

const items = [
  { value: "", label: "Mọi thư mục" },
  {
    value: "media",
    label: "Media",
    children: [
      { value: "2026", label: "2026", children: [{ value: "tet", label: "Tết" }, { value: "he", label: "Hè" }] },
      { value: "logo", label: "Logo" },
    ],
  },
  { value: "bao-cao", label: "Báo cáo", children: [{ value: "tuan", label: "Tuần" }] },
];

export default function Example() {
  return (
    <form>
      <div className="at-field">
        <label className="at-field__label" htmlFor="ts-s">Thư mục</label>
        <TreeSelect single id="ts-s" name="folder" label="Thư mục" items={items} defaultValue="" placeholder="Chọn thư mục" />
      </div>
    </form>
  );
}
