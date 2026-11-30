import { IconButton, Message, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <Message role="user" author="Bạn" time="09:12" dateTime="2026-11-30T09:12"><p>Màn hình nào ở Hà Nội đang offline?</p></Message>
      <Message role="assistant" author="Trợ lý" time="09:13" dateTime="2026-11-30T09:13" actions={<IconButton size="sm" label="Chép câu trả lời" icon="content_copy" />}><p>Có 2 màn hình offline ở Hà Nội: <strong>Vincom Bà Triệu · LED 01</strong> (3 giờ) và <strong>Royal City · LCD 04</strong> (25 phút).</p></Message>
    </Stack>
  );
}
