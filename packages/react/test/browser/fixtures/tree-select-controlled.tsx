import { TreeSelect } from "@adtrue/react";

declare global {
  interface Window { __values: string[][] }
}

const items = [
  { value: "hn", label: "Hà Nội", children: [{ value: "vincom-bt", label: "Vincom Bà Triệu · LED 01" }, { value: "royal", label: "Royal City · LCD 04" }] },
  { value: "hcm", label: "TP.HCM", children: [{ value: "landmark", label: "Landmark 81 · LED 02" }] },
];

export default function Fixture() {
  window.__values ??= [];
  return <TreeSelect id="tsc" name="screens[]" label="Màn hình" items={items} value={["royal"]} onValueChange={(v) => window.__values.push(v)} />;
}
