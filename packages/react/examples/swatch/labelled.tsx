import { SwatchPicker } from "@adtrue/react";

const COLOURS = [{ value: "1", label: "Tím", color: "var(--at-color-category-1)" }, { value: "2", label: "Xanh dương", color: "var(--at-color-category-2)" }, { value: "3", label: "Xanh ngọc", color: "var(--at-color-category-3)" }, { value: "4", label: "Xanh lá", color: "var(--at-color-category-4)" }];

export default function Example() {
  return <SwatchPicker legend="Màu lịch" name="sw-cal" defaultValue="4" labelled options={COLOURS} />;
}
