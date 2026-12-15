import { SwatchPicker } from "@adtrue/react";

export default function Example() {
  return (
    <SwatchPicker
      legend="Màu nhóm"
      name="sw-long"
      defaultValue="1"
      labelled
      options={[
        { value: "1", label: <span data-at-longtext="">Tím</span>, color: "var(--at-color-category-1)" },
        { value: "2", label: "Xanh dương", color: "var(--at-color-category-2)" },
        { value: "3", label: "Xanh ngọc", color: "var(--at-color-category-3)" },
      ]}
    />
  );
}
