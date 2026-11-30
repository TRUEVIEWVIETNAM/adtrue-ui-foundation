import { IconButton, Message, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <Message role="user" author="Bạn" time="09:12" dateTime="2026-11-30T09:12"><p data-at-longtext="">Liệt kê giúp tôi tất cả màn hình ở Trung tâm thương mại Vincom Bà Triệu tầng hầm khu B đang phát playlist Khuyến mãi cuối năm 2026</p></Message>
      <Message role="assistant" author="Trợ lý" time="09:16" dateTime="2026-11-30T09:16" actions={<IconButton size="sm" label="Chép câu trả lời" icon="content_copy" />}><p data-at-longtext="">Màn hình Vincom Bà Triệu · LED 01 tầng hầm khu B đang phát playlist Khuyến mãi cuối năm 2026 từ 08:00, 1.240 lượt hôm nay.</p></Message>
    </Stack>
  );
}
