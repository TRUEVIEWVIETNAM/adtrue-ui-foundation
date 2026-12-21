import type { CascaderItem } from "@adtrue/react";

export const industryLevels = ["Ngành", "Nhóm", "Loại"];

export const industries = (long: Record<string, string> = {}): CascaderItem[] => {
  const n = (value: string, label: string, children?: CascaderItem[]): CascaderItem => ({ value, label: long[value] ?? label, children });
  return [
    n("retail", "Bán lẻ", [n("fashion", "Thời trang", [n("shoes", "Giày dép"), n("clothes", "Quần áo")]), n("supermarket", "Siêu thị", [n("convenience", "Tiện lợi"), n("hyper", "Đại siêu thị")]), n("electronics", "Điện máy", [n("phones", "Điện thoại")])]),
    n("fnb", "Ăn uống", [n("coffee", "Cà phê", [n("coffee-chain", "Chuỗi cà phê"), n("coffee-indie", "Quán độc lập")]), n("restaurant", "Nhà hàng", [n("hotpot", "Lẩu")])]),
    n("finance", "Tài chính", [n("bank", "Ngân hàng"), n("insurance", "Bảo hiểm", [n("life", "Nhân thọ"), n("non-life", "Phi nhân thọ")])]),
    n("other", "Khác"),
  ];
};
