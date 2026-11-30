import { Attachment, AttachmentList } from "@adtrue/react";
import { ADTRUE_UI_BASE } from "@adtrue/icons";

export default function Example() {
  return (
    <AttachmentList aria-label="File đính kèm">
      <Attachment name="lich-phat-thang-12.xlsx" size="24 KB" kind="table_chart" />
      <Attachment name="anh-man-hinh.png" size="310 KB" thumb={`${ADTRUE_UI_BASE}/brand/logo.png`} />
    </AttachmentList>
  );
}
