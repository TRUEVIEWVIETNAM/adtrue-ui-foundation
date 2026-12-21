import type { TreeSelectItem } from "@adtrue/react";

export const screenTree = (royal = "Royal City · LCD 04"): TreeSelectItem[] => [
  { value: "hn", label: "Hà Nội", children: [{ value: "vincom-bt", label: "Vincom Bà Triệu · LED 01" }, { value: "royal", label: royal }, { value: "times-city", label: "Times City · LED 07" }] },
  { value: "hcm", label: "TP.HCM", children: [{ value: "landmark", label: "Landmark 81 · LED 02" }, { value: "aeon-tp", label: "Aeon Tân Phú · Kiosk 03" }, { value: "dong-khoi", label: "Vincom Đồng Khởi · LCD 09" }] },
  { value: "dn", label: "Đà Nẵng", children: [{ value: "vincom-dn", label: "Vincom Đà Nẵng · LED 01" }, { value: "lotte-dn", label: "Lotte Đà Nẵng · LCD 02" }] },
  { value: "hp", label: "Hải Phòng", children: [{ value: "aeon-hp", label: "Aeon Hải Phòng · LED 01" }] },
];
