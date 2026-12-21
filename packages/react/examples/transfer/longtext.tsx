import { Transfer } from "@adtrue/react";

const items = [
  { value: "led-hn-001", label: "Vincom Mega Mall Times City · Sảnh chính tầng 1, cạnh thang cuốn phía cổng Minh Khai · LED 01 (ngoài trời)" },
  { value: "lcd-hn-004", label: "Royal City · LCD 04" },
];

export default function Example() {
  return (
    <Transfer
      name="screens[]"
      label="Màn hình của chiến dịch Tết Nguyên Đán 2027"
      noun="màn hình"
      items={items}
      defaultValue={["lcd-hn-004"]}
      labelProps={(it) => (it.value === "led-hn-001" ? { "data-at-longtext": "" } : undefined)}
    />
  );
}
