import { Composer } from "@adtrue/react";

const commands = [
  { label: "/baocao", value: "/baocao ", hint: "Xuất báo cáo lượt phát" },
  { label: "/lichphat", value: "/lichphat ", hint: "Tạo lịch phát" },
  { label: "/manhinh", value: "/manhinh ", hint: "Tìm màn hình" },
];

export default function Example() {
  return (
    <Composer id="cp-1" label="Câu hỏi cho trợ lý" commands={commands} />
  );
}
