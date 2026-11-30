import { CommandPalette } from "@adtrue/react";

const items = [
  { group: "Trang", label: "Tổng quan", href: "#tong-quan" },
  { group: "Trang", label: "Thư viện media", href: "#media" },
  { group: "Màn hình", label: "Vincom Bà Triệu · LED 01", href: "#led-01" },
  { group: "Thao tác", label: "Tạo playlist", href: "#playlist-moi" },
];

export default function Example() {
  return (
    <CommandPalette id="cmd-2" items={items} searchHref="search" triggerLabel={<span data-at-longtext="">Tìm nhanh</span>} />
  );
}
