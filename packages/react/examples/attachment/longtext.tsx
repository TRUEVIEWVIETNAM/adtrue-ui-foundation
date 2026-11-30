import { Attachment, AttachmentList } from "@adtrue/react";

export default function Example() {
  return (
    <AttachmentList aria-label="File đính kèm">
      <Attachment name="lich-phat-vincom-ba-trieu-led-01-tang-ham-khu-b-khuyen-mai-cuoi-nam-2026.xlsx" size="24 KB" kind="table_chart" nameProps={{ "data-at-longtext": "" } as object} />
    </AttachmentList>
  );
}
