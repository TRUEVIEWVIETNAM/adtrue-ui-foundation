import { Proposal, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={3}>
      <Proposal titleId="pr-2-t" title="Khởi động lại LED 01" reason="Màn hình offline 3 giờ." scope="Ảnh hưởng: 1 màn hình" state="approved" result="Đã duyệt lúc 09:20 · Lịch phát đã tạo." />
      <Proposal titleId="pr-3-t" title="Xoá playlist cũ" reason="Playlist không phát trong 90 ngày." scope="Ảnh hưởng: 1 playlist" state="rejected" result="Đã bỏ qua." />
    </Stack>
  );
}
