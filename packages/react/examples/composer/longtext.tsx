import { Composer } from "@adtrue/react";

const commands = [
  { label: "/baocao", value: "/baocao ", hint: "Xuất báo cáo lượt phát" },
  { label: "/lichphat", value: "/lichphat ", hint: "Tạo lịch phát" },
  { label: "/manhinh", value: "/manhinh ", hint: "Tìm màn hình" },
];

export default function Example() {
  return (
    <Composer id="cp-4" label="Câu hỏi cho trợ lý" commands={commands} textareaProps={{ "data-at-longtext": "" } as object} defaultValue="Liệt kê giúp tôi tất cả màn hình ở Trung tâm thương mại Vincom Bà Triệu tầng hầm khu B đang phát playlist Khuyến mãi cuối năm 2026 và số lượt phát hôm qua của từng màn hình" />
  );
}
