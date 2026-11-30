import { Attachment, AttachmentList, Composer, Stack } from "@adtrue/react";

const commands = [
  { label: "/baocao", value: "/baocao ", hint: "Xuất báo cáo lượt phát" },
  { label: "/lichphat", value: "/lichphat ", hint: "Tạo lịch phát" },
  { label: "/manhinh", value: "/manhinh ", hint: "Tìm màn hình" },
];

export default function Example() {
  return (
    <Stack gap={4}>
      <Composer id="cp-2" label="Câu hỏi cho trợ lý" commands={commands} running />
      <Composer
        id="cp-3"
        label="Câu hỏi cho trợ lý"
        commands={commands}
        defaultValue="Gửi báo cáo này cho chị Lan"
        onAttach={() => {}}
        attachments={
          <AttachmentList aria-label="File đính kèm">
            <Attachment name="lich-phat-thang-12.xlsx" size="24 KB" kind="table_chart" />
          </AttachmentList>
        }
      />
    </Stack>
  );
}
