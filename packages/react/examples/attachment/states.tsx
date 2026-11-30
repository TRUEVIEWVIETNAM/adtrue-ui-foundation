import { Attachment, AttachmentList } from "@adtrue/react";

export default function Example() {
  return (
    <AttachmentList aria-label="File đính kèm">
      <Attachment name="video-khuyen-mai.mp4" size="18 MB" kind="draft" progress={45} />
      <Attachment name="bao-cao.pdf" size="1,2 MB" kind="picture_as_pdf" removable={false} />
    </AttachmentList>
  );
}
