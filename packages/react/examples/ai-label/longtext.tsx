import { AILabel, Card, CardBody, CardHeader, CardTitle, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Card>
      <CardHeader>
        <Stack direction="row" gap={2}>
          <CardTitle data-at-longtext="">Tóm tắt lượt phát của Màn hình Vincom Bà Triệu · LED 01 tầng hầm khu B (đang phát)</CardTitle>
          <AILabel><p>Trợ lý AI tóm tắt từ số liệu lượt phát của Màn hình Vincom Bà Triệu · LED 01 tầng hầm khu B trong 30 ngày, gồm cả những ngày màn hình mất kết nối và phát bù vào khung giờ khác.</p><p>Hãy kiểm tra lại trước khi dùng.</p></AILabel>
        </Stack>
      </CardHeader>
      <CardBody><p>Lượt phát ổn định, trừ ngày 14/01 mất kết nối 2 giờ.</p></CardBody>
    </Card>
  );
}
