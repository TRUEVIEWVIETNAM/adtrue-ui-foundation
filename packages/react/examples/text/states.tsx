import { Card, CardBody, CardHeader, CardTitle, Text } from "@adtrue/react";

const Tones = () => (
  <p><Text tone="dimmed">Cập nhật lúc 14:30</Text> · <Text tone="danger">Lỗi phát</Text> · <Text tone="success">Đã duyệt</Text> · <Text tone="warning">Chờ duyệt</Text></p>
);

export default function Example() {
  return (
    <>
      <Tones />
      <Card aria-labelledby="tx-card"><CardHeader><CardTitle id="tx-card">Trong card</CardTitle></CardHeader><CardBody>
        <Tones />
      </CardBody></Card>
    </>
  );
}
