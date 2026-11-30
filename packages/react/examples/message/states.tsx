import { Message, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <Message role="system">Hội thoại mới · 30/11/2026</Message>
      <Message role="assistant" author="Trợ lý" time="09:14" dateTime="2026-11-30T09:14" streaming><p>Đang tổng hợp lượt phát 7 ngày qua</p></Message>
      <Message role="assistant" error meta={<><span className="at-message__author">Trợ lý</span> · Lỗi · <time dateTime="2026-11-30T09:15">09:15</time></>}><p>Không lấy được dữ liệu báo cáo. Thử lại sau ít phút.</p></Message>
    </Stack>
  );
}
