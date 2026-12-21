import { Stack, Text } from "@adtrue/react";

export default function Example() {
  return (
    <Stack>
      <p><Text size="lg">Chiến dịch Tết 2027</Text></p>
      <p><Text>Đang phát trên 120 màn hình</Text> · <Text tone="dimmed">cập nhật lúc 14:30</Text></p>
      <p><Text size="sm" mono>LED-HN-001</Text></p>
      <p><Text tone="success">Đạt 98% kế hoạch phát</Text> · <Text tone="danger">3 màn hình mất kết nối</Text> · <Text tone="warning">Sắp hết dung lượng</Text></p>
      <p><Text size="xs" tone="dimmed">Số liệu tính đến 00:00 hôm nay</Text></p>
    </Stack>
  );
}
