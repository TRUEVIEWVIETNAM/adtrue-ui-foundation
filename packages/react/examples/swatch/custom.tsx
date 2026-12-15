import { SwatchPicker } from "@adtrue/react";

const COLOURS = [
  { value: "#6b3ff2", label: "Tím", color: "#6b3ff2" },
  { value: "#f5c518", label: "Vàng", color: "#f5c518", on: "#000" },
  { value: "#0e7c66", label: "Xanh ngọc", color: "#0e7c66" },
];

export default function Example() {
  return <SwatchPicker legend="Màu nhóm màn hình" name="sw-legacy" defaultValue="#6b3ff2" labelled options={COLOURS} />;
}
