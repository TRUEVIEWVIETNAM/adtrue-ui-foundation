import { AILabel, Card, CardBody, CardHeader, CardTitle, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Card>
      <CardHeader>
        <Stack direction="row" gap={2}>
          <CardTitle>Tóm tắt 7 ngày</CardTitle>
          <AILabel><p>Trợ lý AI tóm tắt từ số liệu lượt phát 11/01–17/01/2027, lúc 08:00 hôm nay.</p><p>Hãy kiểm tra lại trước khi dùng.</p></AILabel>
        </Stack>
      </CardHeader>
      <CardBody><p>Lượt phát tăng 12% so với tuần trước, chủ yếu ở 4 màn hình Vincom Bà Triệu. Màn hình LED 07 mất kết nối 3 lần vào giờ cao điểm.</p></CardBody>
    </Card>
  );
}
