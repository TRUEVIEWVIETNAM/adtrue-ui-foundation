import { Transfer } from "@adtrue/react";

declare global {
  interface Window { __values: string[][] }
}

const items = [
  { value: "led-hn-001", label: "Vincom Bà Triệu · LED 01" },
  { value: "lcd-hn-004", label: "Royal City · LCD 04" },
  { value: "kiosk-hcm-003", label: "Aeon Tân Phú · Kiosk 03" },
];

export default function Fixture() {
  window.__values ??= [];
  // The parent keeps value fixed: a move is reported but not accepted.
  return <Transfer name="screens[]" label="Màn hình của chiến dịch" items={items} value={["led-hn-001"]} onValueChange={(v) => window.__values.push(v)} />;
}
