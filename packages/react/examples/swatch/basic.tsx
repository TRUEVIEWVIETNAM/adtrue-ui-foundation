import { SwatchPicker } from "@adtrue/react";

const COLOURS = [{ value: "1", label: "Tím", color: "var(--at-color-category-1)" }, { value: "2", label: "Xanh dương", color: "var(--at-color-category-2)" }, { value: "3", label: "Xanh ngọc", color: "var(--at-color-category-3)" }, { value: "4", label: "Xanh lá", color: "var(--at-color-category-4)" }, { value: "5", label: "Cam", color: "var(--at-color-category-5)" }, { value: "6", label: "Đỏ", color: "var(--at-color-category-6)" }, { value: "7", label: "Hồng", color: "var(--at-color-category-7)" }, { value: "8", label: "Xám", color: "var(--at-color-category-8)" }];

export default function Example() {
  return <SwatchPicker legend="Màu nhóm" name="sw-color" defaultValue="1" options={COLOURS} />;
}
